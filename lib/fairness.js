/**
 * Fairness Auditing Module
 * Checks for bias in risk score distribution across demographic groups.
 * Implements disparate impact ratio, demographic parity, and income-based fairness.
 */

import { scoreAllDistricts, getRiskTier } from './scoring';

/**
 * Group districts by a demographic attribute
 */
function groupByDemographic(districts, demographic) {
    // Classify each district by majority demographic
    return districts.reduce((groups, d) => {
        let group;
        if (demographic === 'majority_race') {
            const { white, black, hispanic, asian, other } = d.demographics;
            const max = Math.max(white, black, hispanic, asian, other);
            if (max === white) group = 'Majority White';
            else if (max === black) group = 'Majority Black';
            else if (max === hispanic) group = 'Majority Hispanic';
            else if (max === asian) group = 'Majority Asian';
            else group = 'Other';
        } else if (demographic === 'locale') {
            group = d.locale;
        } else if (demographic === 'income_level') {
            if (d.freeLunchPct >= 70) group = 'High Poverty (70%+ FRL)';
            else if (d.freeLunchPct >= 45) group = 'Mid-High Poverty (45-70% FRL)';
            else if (d.freeLunchPct >= 25) group = 'Mid-Low Poverty (25-45% FRL)';
            else group = 'Low Poverty (<25% FRL)';
        }
        if (!groups[group]) groups[group] = [];
        groups[group].push(d);
        return groups;
    }, {});
}

/**
 * Compute Disparate Impact Ratio
 * Ratio of high-risk rate in unprivileged group to privileged group.
 * Should be >= 0.8 (80% rule) to pass fairness test.
 */
export function computeDisparateImpact(scoredDistricts, demographic = 'majority_race') {
    const groups = groupByDemographic(scoredDistricts, demographic);
    const groupStats = {};

    for (const [groupName, districts] of Object.entries(groups)) {
        const highRisk = districts.filter((d) => d.riskScore >= 55).length;
        const rate = districts.length > 0 ? highRisk / districts.length : 0;
        groupStats[groupName] = {
            total: districts.length,
            highRisk,
            highRiskRate: Math.round(rate * 1000) / 1000,
            avgRiskScore: Math.round(districts.reduce((s, d) => s + d.riskScore, 0) / districts.length * 10) / 10,
        };
    }

    // Find group with lowest high-risk rate (privileged) and highest (unprivileged)
    const rates = Object.entries(groupStats).map(([name, stats]) => ({ name, ...stats }));
    rates.sort((a, b) => a.highRiskRate - b.highRiskRate);

    const privileged = rates[0];
    const unprivileged = rates[rates.length - 1];

    const ratio = privileged.highRiskRate > 0
        ? Math.round((unprivileged.highRiskRate / privileged.highRiskRate) * 100) / 100
        : null;

    return {
        metric: 'Disparate Impact Ratio',
        demographic,
        groupStats,
        privilegedGroup: privileged.name,
        unprivilegedGroup: unprivileged.name,
        ratio,
        threshold: 0.8,
        passes: ratio !== null ? ratio <= 1.25 && ratio >= 0.8 : false,
        explanation: ratio !== null
            ? `The disparate impact ratio is ${ratio}. ${ratio >= 0.8 && ratio <= 1.25 ? 'This passes the 80% rule threshold, suggesting no significant disparate impact.' : 'This does NOT pass the 80% rule threshold, indicating potential bias in risk scoring.'}`
            : 'Unable to compute ratio (privileged group has zero high-risk rate).',
    };
}

/**
 * Compute Demographic Parity Difference
 * Max difference in high-risk rates across groups.
 * Lower is better (< 0.1 is generally considered fair).
 */
export function computeDemographicParity(scoredDistricts, demographic = 'majority_race') {
    const groups = groupByDemographic(scoredDistricts, demographic);
    const rates = {};

    for (const [groupName, districts] of Object.entries(groups)) {
        const highRisk = districts.filter((d) => d.riskScore >= 55).length;
        rates[groupName] = districts.length > 0 ? highRisk / districts.length : 0;
    }

    const rateValues = Object.values(rates);
    const maxDiff = Math.max(...rateValues) - Math.min(...rateValues);

    return {
        metric: 'Demographic Parity Difference',
        demographic,
        rates: Object.fromEntries(
            Object.entries(rates).map(([k, v]) => [k, Math.round(v * 1000) / 1000])
        ),
        maxDifference: Math.round(maxDiff * 1000) / 1000,
        threshold: 0.10,
        passes: maxDiff <= 0.10,
        explanation: `Maximum difference in high-risk classification rates across ${demographic} groups is ${(maxDiff * 100).toFixed(1)}%. ${maxDiff <= 0.10 ? 'This is within acceptable bounds.' : 'This exceeds the 10% threshold, suggesting potential unfairness.'}`,
    };
}

/**
 * Compute Equal Opportunity Difference
 * Checks if high-risk districts within each group have similar outcome rates.
 */
export function computeEqualOpportunity(scoredDistricts, demographic = 'majority_race') {
    const groups = groupByDemographic(scoredDistricts, demographic);
    const stats = {};

    for (const [groupName, districts] of Object.entries(groups)) {
        const highRiskDistricts = districts.filter((d) => d.riskScore >= 55);
        if (highRiskDistricts.length > 0) {
            const avgGrad = highRiskDistricts.reduce((s, d) => s + d.graduationRate, 0) / highRiskDistricts.length;
            const avgFunding = highRiskDistricts.reduce((s, d) => s + d.fundingPerPupil, 0) / highRiskDistricts.length;
            stats[groupName] = {
                count: highRiskDistricts.length,
                avgGraduationRate: Math.round(avgGrad * 10) / 10,
                avgFunding: Math.round(avgFunding),
            };
        }
    }

    const gradRates = Object.values(stats).map((s) => s.avgGraduationRate);
    const maxGradDiff = gradRates.length > 1 ? Math.max(...gradRates) - Math.min(...gradRates) : 0;

    return {
        metric: 'Equal Opportunity (Outcome Analysis)',
        demographic,
        groupStats: stats,
        maxGraduationRateDiff: Math.round(maxGradDiff * 10) / 10,
        explanation: `Among high-risk districts, the maximum graduation rate difference across ${demographic} groups is ${maxGradDiff.toFixed(1)} percentage points.`,
    };
}

/**
 * Run full fairness audit
 */
export function runFairnessAudit(districts) {
    const scored = scoreAllDistricts(districts);

    const results = {
        totalDistricts: scored.length,
        riskDistribution: {
            Critical: scored.filter((d) => d.riskTier === 'Critical').length,
            High: scored.filter((d) => d.riskTier === 'High').length,
            Medium: scored.filter((d) => d.riskTier === 'Medium').length,
            Low: scored.filter((d) => d.riskTier === 'Low').length,
        },
        audits: {
            race: {
                disparateImpact: computeDisparateImpact(scored, 'majority_race'),
                demographicParity: computeDemographicParity(scored, 'majority_race'),
                equalOpportunity: computeEqualOpportunity(scored, 'majority_race'),
            },
            locale: {
                disparateImpact: computeDisparateImpact(scored, 'locale'),
                demographicParity: computeDemographicParity(scored, 'locale'),
                equalOpportunity: computeEqualOpportunity(scored, 'locale'),
            },
            income: {
                disparateImpact: computeDisparateImpact(scored, 'income_level'),
                demographicParity: computeDemographicParity(scored, 'income_level'),
                equalOpportunity: computeEqualOpportunity(scored, 'income_level'),
            },
        },
        overallFairness: null,
    };

    // Compute overall fairness summary
    const allTests = [
        results.audits.race.disparateImpact.passes,
        results.audits.race.demographicParity.passes,
        results.audits.locale.disparateImpact.passes,
        results.audits.locale.demographicParity.passes,
        results.audits.income.disparateImpact.passes,
        results.audits.income.demographicParity.passes,
    ];

    const passing = allTests.filter(Boolean).length;
    results.overallFairness = {
        totalTests: allTests.length,
        passing,
        failing: allTests.length - passing,
        score: Math.round((passing / allTests.length) * 100),
        grade: passing === allTests.length ? 'A' : passing >= 4 ? 'B' : passing >= 2 ? 'C' : 'D',
    };

    return results;
}
