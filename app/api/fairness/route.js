import { NextResponse } from 'next/server';
import districts from '@/data/districts.json';
import { runFairnessAudit } from '@/lib/fairness';

export async function GET() {
    const results = runFairnessAudit(districts);
    return NextResponse.json(results);
}
