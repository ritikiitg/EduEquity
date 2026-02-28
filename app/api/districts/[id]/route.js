import { NextResponse } from 'next/server';
import districts from '@/data/districts.json';
import { computeRiskScore, getExplanation, getRecommendations } from '@/lib/scoring';

export async function GET(request, { params }) {
    const { id } = params;
    const district = districts.find((d) => d.id === id);

    if (!district) {
        return NextResponse.json({ error: 'District not found' }, { status: 404 });
    }

    const scored = computeRiskScore(district);
    const explanation = getExplanation(district);
    const recommendations = getRecommendations(district);

    // State averages
    const stateDistricts = districts.filter((d) => d.state === district.state);
    const stateAvg = {
        fundingPerPupil: Math.round(stateDistricts.reduce((s, d) => s + d.fundingPerPupil, 0) / stateDistricts.length),
        teacherStudentRatio: Math.round(stateDistricts.reduce((s, d) => s + d.teacherStudentRatio, 0) / stateDistricts.length * 10) / 10,
        attendanceRate: Math.round(stateDistricts.reduce((s, d) => s + d.attendanceRate, 0) / stateDistricts.length * 10) / 10,
        graduationRate: Math.round(stateDistricts.reduce((s, d) => s + d.graduationRate, 0) / stateDistricts.length * 10) / 10,
        freeLunchPct: Math.round(stateDistricts.reduce((s, d) => s + d.freeLunchPct, 0) / stateDistricts.length * 10) / 10,
    };

    // National averages
    const natAvg = {
        fundingPerPupil: Math.round(districts.reduce((s, d) => s + d.fundingPerPupil, 0) / districts.length),
        teacherStudentRatio: Math.round(districts.reduce((s, d) => s + d.teacherStudentRatio, 0) / districts.length * 10) / 10,
        attendanceRate: Math.round(districts.reduce((s, d) => s + d.attendanceRate, 0) / districts.length * 10) / 10,
        graduationRate: Math.round(districts.reduce((s, d) => s + d.graduationRate, 0) / districts.length * 10) / 10,
        freeLunchPct: Math.round(districts.reduce((s, d) => s + d.freeLunchPct, 0) / districts.length * 10) / 10,
    };

    return NextResponse.json({
        ...district,
        ...scored,
        explanation,
        recommendations,
        comparisons: { state: stateAvg, national: natAvg },
    });
}
