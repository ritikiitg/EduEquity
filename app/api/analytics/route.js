import { NextResponse } from 'next/server';
import districts from '@/data/districts.json';
import { scoreAllDistricts } from '@/lib/scoring';

export async function GET() {
    const scored = scoreAllDistricts(districts);

    const totalDistricts = scored.length;
    const avgFunding = Math.round(scored.reduce((s, d) => s + d.fundingPerPupil, 0) / totalDistricts);
    const avgRisk = Math.round(scored.reduce((s, d) => s + d.riskScore, 0) / totalDistricts);
    const avgGraduation = Math.round(scored.reduce((s, d) => s + d.graduationRate, 0) / totalDistricts * 10) / 10;
    const avgAttendance = Math.round(scored.reduce((s, d) => s + d.attendanceRate, 0) / totalDistricts * 10) / 10;

    // Risk distribution
    const riskDistribution = {
        Critical: scored.filter((d) => d.riskTier === 'Critical').length,
        High: scored.filter((d) => d.riskTier === 'High').length,
        Medium: scored.filter((d) => d.riskTier === 'Medium').length,
        Low: scored.filter((d) => d.riskTier === 'Low').length,
    };

    // By state
    const byState = {};
    scored.forEach((d) => {
        if (!byState[d.state]) {
            byState[d.state] = { state: d.state, stateName: d.stateName, districts: 0, avgRisk: 0, totalRisk: 0 };
        }
        byState[d.state].districts++;
        byState[d.state].totalRisk += d.riskScore;
    });
    Object.values(byState).forEach((s) => {
        s.avgRisk = Math.round(s.totalRisk / s.districts);
        delete s.totalRisk;
    });

    // Top at-risk districts
    const topAtRisk = scored
        .sort((a, b) => b.riskScore - a.riskScore)
        .slice(0, 10)
        .map(({ contributions, ...rest }) => rest);

    // By locale
    const byLocale = {};
    scored.forEach((d) => {
        if (!byLocale[d.locale]) byLocale[d.locale] = { count: 0, totalRisk: 0, totalFunding: 0 };
        byLocale[d.locale].count++;
        byLocale[d.locale].totalRisk += d.riskScore;
        byLocale[d.locale].totalFunding += d.fundingPerPupil;
    });
    Object.keys(byLocale).forEach((k) => {
        byLocale[k].avgRisk = Math.round(byLocale[k].totalRisk / byLocale[k].count);
        byLocale[k].avgFunding = Math.round(byLocale[k].totalFunding / byLocale[k].count);
        delete byLocale[k].totalRisk;
        delete byLocale[k].totalFunding;
    });

    // Funding vs risk scatter data
    const scatterData = scored.map((d) => ({
        id: d.id,
        name: d.name,
        state: d.state,
        x: d.fundingPerPupil,
        y: d.riskScore,
        tier: d.riskTier,
    }));

    return NextResponse.json({
        totalDistricts,
        avgFunding,
        avgRisk,
        avgGraduation,
        avgAttendance,
        riskDistribution,
        byState: Object.values(byState).sort((a, b) => b.avgRisk - a.avgRisk),
        topAtRisk,
        byLocale,
        scatterData,
    });
}
