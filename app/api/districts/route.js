import { NextResponse } from 'next/server';
import districts from '@/data/districts.json';
import { scoreAllDistricts } from '@/lib/scoring';

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const state = searchParams.get('state');
    const riskTier = searchParams.get('riskTier');
    const locale = searchParams.get('locale');
    const search = searchParams.get('search');
    const sort = searchParams.get('sort') || 'riskScore';
    const order = searchParams.get('order') || 'desc';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');

    let scored = scoreAllDistricts(districts);

    // Filters
    if (state) {
        scored = scored.filter((d) => d.state === state);
    }
    if (riskTier) {
        scored = scored.filter((d) => d.riskTier === riskTier);
    }
    if (locale) {
        scored = scored.filter((d) => d.locale === locale);
    }
    if (search) {
        const q = search.toLowerCase();
        scored = scored.filter(
            (d) => d.name.toLowerCase().includes(q) || d.stateName.toLowerCase().includes(q)
        );
    }

    // Sort
    scored.sort((a, b) => {
        const aVal = a[sort] ?? 0;
        const bVal = b[sort] ?? 0;
        return order === 'asc' ? aVal - bVal : bVal - aVal;
    });

    const total = scored.length;
    const start = (page - 1) * limit;
    const paginated = scored.slice(start, start + limit);

    // Strip contributions from list view for performance
    const items = paginated.map(({ contributions, ...rest }) => rest);

    return NextResponse.json({
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        items,
    });
}
