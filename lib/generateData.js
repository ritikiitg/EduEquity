// Script to generate synthetic district data
// Run: node lib/generateData.js > data/districts.json

const states = [
    { code: 'AL', name: 'Alabama', lat: 32.8, lng: -86.8 },
    { code: 'AK', name: 'Alaska', lat: 64.2, lng: -152.5 },
    { code: 'AZ', name: 'Arizona', lat: 34.0, lng: -111.1 },
    { code: 'AR', name: 'Arkansas', lat: 35.2, lng: -91.8 },
    { code: 'CA', name: 'California', lat: 36.8, lng: -119.4 },
    { code: 'CO', name: 'Colorado', lat: 39.1, lng: -105.4 },
    { code: 'CT', name: 'Connecticut', lat: 41.6, lng: -72.7 },
    { code: 'DE', name: 'Delaware', lat: 38.9, lng: -75.5 },
    { code: 'FL', name: 'Florida', lat: 27.8, lng: -81.8 },
    { code: 'GA', name: 'Georgia', lat: 33.0, lng: -83.5 },
    { code: 'HI', name: 'Hawaii', lat: 19.9, lng: -155.5 },
    { code: 'ID', name: 'Idaho', lat: 44.1, lng: -114.7 },
    { code: 'IL', name: 'Illinois', lat: 40.6, lng: -89.4 },
    { code: 'IN', name: 'Indiana', lat: 40.3, lng: -86.1 },
    { code: 'IA', name: 'Iowa', lat: 42.0, lng: -93.2 },
    { code: 'KS', name: 'Kansas', lat: 38.5, lng: -96.7 },
    { code: 'KY', name: 'Kentucky', lat: 37.7, lng: -84.7 },
    { code: 'LA', name: 'Louisiana', lat: 30.5, lng: -91.2 },
    { code: 'ME', name: 'Maine', lat: 45.4, lng: -69.4 },
    { code: 'MD', name: 'Maryland', lat: 39.0, lng: -76.6 },
    { code: 'MA', name: 'Massachusetts', lat: 42.4, lng: -71.4 },
    { code: 'MI', name: 'Michigan', lat: 44.3, lng: -85.6 },
    { code: 'MN', name: 'Minnesota', lat: 46.4, lng: -94.6 },
    { code: 'MS', name: 'Mississippi', lat: 32.4, lng: -89.4 },
    { code: 'MO', name: 'Missouri', lat: 38.6, lng: -91.8 },
    { code: 'MT', name: 'Montana', lat: 46.8, lng: -110.4 },
    { code: 'NE', name: 'Nebraska', lat: 41.1, lng: -98.3 },
    { code: 'NV', name: 'Nevada', lat: 38.8, lng: -116.4 },
    { code: 'NH', name: 'New Hampshire', lat: 43.5, lng: -71.6 },
    { code: 'NJ', name: 'New Jersey', lat: 40.1, lng: -74.5 },
    { code: 'NM', name: 'New Mexico', lat: 34.8, lng: -106.2 },
    { code: 'NY', name: 'New York', lat: 43.0, lng: -75.0 },
    { code: 'NC', name: 'North Carolina', lat: 35.8, lng: -80.8 },
    { code: 'ND', name: 'North Dakota', lat: 47.5, lng: -100.5 },
    { code: 'OH', name: 'Ohio', lat: 40.4, lng: -82.9 },
    { code: 'OK', name: 'Oklahoma', lat: 35.0, lng: -97.1 },
    { code: 'OR', name: 'Oregon', lat: 43.8, lng: -120.6 },
    { code: 'PA', name: 'Pennsylvania', lat: 41.2, lng: -77.2 },
    { code: 'RI', name: 'Rhode Island', lat: 41.6, lng: -71.5 },
    { code: 'SC', name: 'South Carolina', lat: 33.8, lng: -81.2 },
    { code: 'SD', name: 'South Dakota', lat: 43.9, lng: -99.9 },
    { code: 'TN', name: 'Tennessee', lat: 35.5, lng: -86.0 },
    { code: 'TX', name: 'Texas', lat: 31.0, lng: -97.6 },
    { code: 'UT', name: 'Utah', lat: 39.3, lng: -111.1 },
    { code: 'VT', name: 'Vermont', lat: 44.0, lng: -72.7 },
    { code: 'VA', name: 'Virginia', lat: 37.8, lng: -78.2 },
    { code: 'WA', name: 'Washington', lat: 47.4, lng: -120.7 },
    { code: 'WV', name: 'West Virginia', lat: 38.6, lng: -80.6 },
    { code: 'WI', name: 'Wisconsin', lat: 43.8, lng: -88.8 },
    { code: 'WY', name: 'Wyoming', lat: 43.1, lng: -107.6 }
];

const locales = ['Urban', 'Suburban', 'Rural'];
const prefixes = ['Central', 'North', 'South', 'East', 'West', 'Valley', 'Mountain', 'Lake', 'River', 'Prairie', 'Sunrise', 'Oakwood', 'Pine', 'Cedar', 'Maple', 'Willow', 'Eagle', 'Harbor', 'Heritage', 'Gateway', 'Summit', 'Crestview', 'Fairfield', 'Lincoln', 'Washington', 'Jefferson', 'Franklin', 'Madison', 'Monroe', 'Jackson', 'Grant', 'Union', 'Liberty', 'Independence'];
const suffixes = ['Unified School District', 'Public Schools', 'School District', 'Independent School District', 'County Schools', 'Area Schools', 'Community Schools', 'Regional School District'];

function seededRandom(seed) {
    let s = seed;
    return function () {
        s = (s * 1103515245 + 12345) & 0x7fffffff;
        return s / 0x7fffffff;
    };
}

function randBetween(rng, min, max) {
    return min + rng() * (max - min);
}

function roundTo(val, decimals) {
    return Math.round(val * Math.pow(10, decimals)) / Math.pow(10, decimals);
}

function generateDistricts(count) {
    const rng = seededRandom(42);
    const districts = [];

    for (let i = 0; i < count; i++) {
        const state = states[Math.floor(rng() * states.length)];
        const locale = locales[Math.floor(rng() * locales.length)];
        const prefix = prefixes[Math.floor(rng() * prefixes.length)];
        const suffix = suffixes[Math.floor(rng() * suffixes.length)];
        const name = `${prefix} ${suffix}`;

        // Correlations: rural + low funding → worse outcomes
        const isRural = locale === 'Rural';
        const isUrban = locale === 'Urban';
        const fundingBase = isRural ? 7500 : isUrban ? 11000 : 13000;
        const fundingPerPupil = roundTo(randBetween(rng, fundingBase - 2000, fundingBase + 8000), 0);

        const tsBase = isRural ? 20 : isUrban ? 22 : 16;
        const teacherStudentRatio = roundTo(randBetween(rng, tsBase - 5, tsBase + 8), 1);

        const attendBase = fundingPerPupil > 12000 ? 94 : fundingPerPupil > 9000 ? 90 : 86;
        const attendanceRate = roundTo(Math.min(99, Math.max(75, randBetween(rng, attendBase - 6, attendBase + 4))), 1);

        const gradBase = attendanceRate > 92 ? 88 : attendanceRate > 88 ? 80 : 72;
        const graduationRate = roundTo(Math.min(99, Math.max(50, randBetween(rng, gradBase - 12, gradBase + 10))), 1);

        const freeLunchBase = isRural ? 55 : isUrban ? 65 : 35;
        const freeLunchPct = roundTo(Math.min(95, Math.max(5, randBetween(rng, freeLunchBase - 25, freeLunchBase + 25))), 1);

        // Demographics
        const white = roundTo(randBetween(rng, 15, 80), 1);
        const black = roundTo(randBetween(rng, 2, Math.min(50, 100 - white)), 1);
        const hispanic = roundTo(randBetween(rng, 3, Math.min(45, 100 - white - black)), 1);
        const asian = roundTo(randBetween(rng, 1, Math.min(20, 100 - white - black - hispanic)), 1);
        const other = roundTo(100 - white - black - hispanic - asian, 1);

        const enrollment = Math.round(randBetween(rng, 500, 45000));

        const lat = roundTo(state.lat + randBetween(rng, -2, 2), 4);
        const lng = roundTo(state.lng + randBetween(rng, -2, 2), 4);

        districts.push({
            id: `DIST-${String(i + 1).padStart(4, '0')}`,
            name,
            state: state.code,
            stateName: state.name,
            locale,
            lat,
            lng,
            enrollment,
            fundingPerPupil,
            teacherStudentRatio,
            attendanceRate,
            graduationRate,
            freeLunchPct,
            demographics: {
                white,
                black,
                hispanic,
                asian,
                other: Math.max(0, other)
            }
        });
    }

    return districts;
}

const data = generateDistricts(520);
console.log(JSON.stringify(data, null, 2));
