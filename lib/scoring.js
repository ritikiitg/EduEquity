/**
 * AI Risk Prioritization Scoring Engine
 * Computes a composite risk score (0-100) for each school district
 * with full explainability (feature contributions).
 */

// Weights for each indicator (higher weight = more influence on risk)
const WEIGHTS = {
    fundingPerPupil: 0.25,
    teacherStudentRatio: 0.20,
    attendanceRate: 0.20,
    graduationRate: 0.20,
    freeLunchPct: 0.15,
};

// National reference values (for normalization)
const REFERENCE = {
    fundingPerPupil: { mean: 12000, std: 3500 },
    teacherStudentRatio: { mean: 18, std: 4 },
    attendanceRate: { mean: 91, std: 4 },
    graduationRate: { mean: 84, std: 8 },
    freeLunchPct: { mean: 50, std: 18 },
};

// Direction: negative means higher value = lower risk
const DIRECTION = {
    fundingPerPupil: -1,     // More funding = less risk
    teacherStudentRatio: 1,  // Higher ratio = more risk
    attendanceRate: -1,      // Higher attendance = less risk
    graduationRate: -1,      // Higher graduation = less risk
    freeLunchPct: 1,         // Higher free lunch % = more risk (proxy for poverty)
};

/**
 * Compute z-score for a given value
 */
function zScore(value, mean, std) {
    return (value - mean) / std;
}

/**
 * Sigmoid function to map z-scores to 0-1 range
 */
function sigmoid(x) {
    return 1 / (1 + Math.exp(-x));
}

/**
 * Compute risk score and feature contributions for a single district
 */
export function computeRiskScore(district) {
    const contributions = {};
    let totalScore = 0;

    for (const [feature, weight] of Object.entries(WEIGHTS)) {
        const ref = REFERENCE[feature];
        const dir = DIRECTION[feature];
        const raw = district[feature];

        // Z-score normalized, direction-adjusted
        const z = zScore(raw, ref.mean, ref.std) * dir;

        // Map to 0-1 via sigmoid
        const featureScore = sigmoid(z);

        // Weighted contribution
        const contribution = featureScore * weight;
        totalScore += contribution;

        contributions[feature] = {
            rawValue: raw,
            zScore: Math.round(z * 100) / 100,
            featureScore: Math.round(featureScore * 1000) / 1000,
            weight,
            contribution: Math.round(contribution * 1000) / 1000,
            direction: dir === 1 ? 'higher_is_riskier' : 'lower_is_riskier',
        };
    }

    // Scale to 0-100
    const riskScore = Math.round((totalScore / Object.values(WEIGHTS).reduce((a, b) => a + b, 0)) * 100);

    return {
        riskScore: Math.max(0, Math.min(100, riskScore)),
        riskTier: getRiskTier(riskScore),
        contributions,
    };
}

/**
 * Classify risk tier
 */
export function getRiskTier(score) {
    if (score >= 75) return 'Critical';
    if (score >= 55) return 'High';
    if (score >= 35) return 'Medium';
    return 'Low';
}

/**
 * Get risk tier color
 */
export function getRiskColor(tier) {
    switch (tier) {
        case 'Critical': return '#ef4444';
        case 'High': return '#f59e0b';
        case 'Medium': return '#3b82f6';
        case 'Low': return '#10b981';
        default: return '#6b7280';
    }
}

/**
 * Score all districts and return enriched data
 */
export function scoreAllDistricts(districts) {
    return districts.map((d) => {
        const { riskScore, riskTier, contributions } = computeRiskScore(d);
        return {
            ...d,
            riskScore,
            riskTier,
            contributions,
        };
    });
}

/**
 * Get explanation text for a district's risk score
 */
export function getExplanation(district) {
    const scored = computeRiskScore(district);
    const sorted = Object.entries(scored.contributions)
        .sort((a, b) => b[1].contribution - a[1].contribution);

    const topFactors = sorted.slice(0, 3).map(([feature, data]) => {
        const labels = {
            fundingPerPupil: 'Per-pupil funding',
            teacherStudentRatio: 'Teacher-student ratio',
            attendanceRate: 'Attendance rate',
            graduationRate: 'Graduation rate',
            freeLunchPct: 'Free/reduced lunch rate',
        };
        return {
            label: labels[feature],
            value: data.rawValue,
            impact: data.contribution > 0.1 ? 'high' : data.contribution > 0.05 ? 'moderate' : 'low',
            direction: data.zScore > 0 ? 'above_risk_threshold' : 'below_risk_threshold',
        };
    });

    return {
        score: scored.riskScore,
        tier: scored.riskTier,
        topFactors,
        summary: `This district has a risk score of ${scored.riskScore}/100 (${scored.riskTier}). ` +
            `The primary risk factors are: ${topFactors.map(f => f.label.toLowerCase()).join(', ')}.`,
    };
}

/**
 * Generate recommendations based on risk factors
 */
export function getRecommendations(district) {
    const scored = computeRiskScore(district);
    const recs = [];

    if (scored.contributions.fundingPerPupil?.zScore > 0.5) {
        recs.push({
            category: 'Funding',
            priority: 'High',
            text: `Per-pupil funding ($${district.fundingPerPupil.toLocaleString()}) is significantly below the national average. Consider increasing state/federal aid allocation.`,
        });
    }

    if (scored.contributions.teacherStudentRatio?.zScore > 0.5) {
        recs.push({
            category: 'Staffing',
            priority: 'High',
            text: `Teacher-student ratio of ${district.teacherStudentRatio}:1 exceeds optimal levels. Hiring additional teachers would improve educational outcomes.`,
        });
    }

    if (scored.contributions.attendanceRate?.zScore > 0.3) {
        recs.push({
            category: 'Engagement',
            priority: 'Medium',
            text: `Attendance rate of ${district.attendanceRate}% suggests student engagement issues. Community outreach and support programs are recommended.`,
        });
    }

    if (scored.contributions.graduationRate?.zScore > 0.3) {
        recs.push({
            category: 'Outcomes',
            priority: 'High',
            text: `Graduation rate of ${district.graduationRate}% is below expectations. Targeted intervention programs and tutoring support can help.`,
        });
    }

    if (scored.contributions.freeLunchPct?.zScore > 0.5) {
        recs.push({
            category: 'Poverty',
            priority: 'Medium',
            text: `High free/reduced lunch rate (${district.freeLunchPct}%) indicates economic challenges. Expanded meal programs and family support services are advised.`,
        });
    }

    if (recs.length === 0) {
        recs.push({
            category: 'General',
            priority: 'Low',
            text: 'This district is performing well across key indicators. Continue monitoring and maintaining current programs.',
        });
    }

    return recs;
}
