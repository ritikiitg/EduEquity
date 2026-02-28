'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, PieChart, Pie, Cell, ScatterChart, Scatter,
    Legend
} from 'recharts';

const MapView = dynamic(() => import('@/components/MapView'), { ssr: false });

const RISK_COLORS = {
    Critical: '#ef4444',
    High: '#f59e0b',
    Medium: '#3b82f6',
    Low: '#10b981',
};

const STATES = [
    'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA',
    'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
    'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT',
    'VA', 'WA', 'WV', 'WI', 'WY'
];

export default function Dashboard() {
    const [districts, setDistricts] = useState([]);
    const [mapDistricts, setMapDistricts] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        state: '',
        riskTier: '',
        locale: '',
        search: '',
    });
    const [searchInput, setSearchInput] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);

    // Fetch analytics once
    useEffect(() => {
        fetch('/api/analytics').then((r) => r.json()).then(setAnalytics);
    }, []);

    // Fetch ALL districts for map (once, unfiltered, large limit)
    useEffect(() => {
        fetch('/api/districts?limit=600')
            .then((r) => r.json())
            .then((data) => setMapDistricts(data.items || []));
    }, []);

    // Debounce search input
    useEffect(() => {
        const timer = setTimeout(() => {
            setFilters((prev) => ({ ...prev, search: searchInput }));
            setPage(1);
        }, 350);
        return () => clearTimeout(timer);
    }, [searchInput]);

    // Fetch districts with filters
    useEffect(() => {
        setLoading(true);
        const params = new URLSearchParams({ page, limit: 24 });
        if (filters.state) params.set('state', filters.state);
        if (filters.riskTier) params.set('riskTier', filters.riskTier);
        if (filters.locale) params.set('locale', filters.locale);
        if (filters.search) params.set('search', filters.search);

        fetch(`/api/districts?${params}`)
            .then((r) => r.json())
            .then((data) => {
                setDistricts(data.items || []);
                setTotalPages(data.totalPages || 1);
                setTotal(data.total || 0);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, [filters, page]);

    const pieData = analytics
        ? Object.entries(analytics.riskDistribution).map(([name, value]) => ({ name, value }))
        : [];

    const localeData = analytics
        ? Object.entries(analytics.byLocale).map(([name, data]) => ({ name, ...data }))
        : [];

    const handleFilterChange = (key, value) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
        setPage(1);
    };
    // coded by ritik raj
    return (
        <div className="page-container">
            <div className="page-header">
                <h1>📊 District Risk Dashboard</h1>
                <p>Explore {total} school districts with AI-powered risk analysis and interactive visualizations</p>
            </div>

            {/* Summary Stats */}
            {analytics && (
                <div className="stats-grid">
                    <div className="glass-card stat-card teal">
                        <div className="stat-label">Total Districts</div>
                        <div className="stat-value teal">{analytics.totalDistricts}</div>
                    </div>
                    <div className="glass-card stat-card red">
                        <div className="stat-label">Critical Risk</div>
                        <div className="stat-value red">{analytics.riskDistribution.Critical}</div>
                    </div>
                    <div className="glass-card stat-card amber">
                        <div className="stat-label">Avg Funding</div>
                        <div className="stat-value amber">${analytics.avgFunding.toLocaleString()}</div>
                    </div>
                    <div className="glass-card stat-card blue">
                        <div className="stat-label">Avg Graduation</div>
                        <div className="stat-value blue">{analytics.avgGraduation}%</div>
                    </div>
                </div>
            )}

            {/* Map */}
            <div className="section">
                <div className="section-title">
                    <span className="icon">🗺️</span> Geographic View
                </div>
                <div className="map-wrapper">
                    <MapView districts={mapDistricts} />
                </div>
            </div>

            {/* Charts Row */}
            {analytics && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
                    {/* Risk Distribution Pie */}
                    <div className="glass-card chart-container">
                        <div className="chart-title">Risk Tier Distribution</div>
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={95}
                                    paddingAngle={3}
                                    label={({ name, value }) => `${name}: ${value}`}
                                >
                                    {pieData.map((entry) => (
                                        <Cell key={entry.name} fill={RISK_COLORS[entry.name]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ background: '#1e293b', border: '1px solid rgba(148,163,184,0.2)', borderRadius: '8px' }}
                                    labelStyle={{ color: '#f1f5f9' }}
                                    itemStyle={{ color: '#94a3b8' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    {/* By Locale Bar */}
                    <div className="glass-card chart-container">
                        <div className="chart-title">Average Risk by Locale</div>
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={localeData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                                <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                                <YAxis stroke="#64748b" fontSize={12} />
                                <Tooltip
                                    contentStyle={{ background: '#1e293b', border: '1px solid rgba(148,163,184,0.2)', borderRadius: '8px' }}
                                    labelStyle={{ color: '#f1f5f9' }}
                                    itemStyle={{ color: '#94a3b8' }}
                                />
                                <Bar dataKey="avgRisk" fill="#06d6a0" radius={[4, 4, 0, 0]} name="Avg Risk Score" />
                                <Legend />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Funding vs Risk Scatter */}
                    <div className="glass-card chart-container" style={{ gridColumn: 'span 2' }}>
                        <div className="chart-title">Funding Per Pupil vs Risk Score</div>
                        <ResponsiveContainer width="100%" height={280}>
                            <ScatterChart margin={{ top: 10, right: 30, bottom: 10, left: 10 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                                <XAxis dataKey="x" name="Funding" stroke="#64748b" fontSize={12} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                                <YAxis dataKey="y" name="Risk" stroke="#64748b" fontSize={12} />
                                <Tooltip
                                    contentStyle={{ background: '#1e293b', border: '1px solid rgba(148,163,184,0.2)', borderRadius: '8px' }}
                                    labelStyle={{ color: '#f1f5f9' }}
                                    itemStyle={{ color: '#94a3b8' }}
                                    formatter={(val, name) => name === 'Funding' ? `$${val.toLocaleString()}` : val}
                                />
                                <Scatter
                                    data={(analytics.scatterData || []).slice(0, 200)}
                                    fill="#06d6a0"
                                    fillOpacity={0.6}
                                    shape="circle"
                                    r={4}
                                />
                            </ScatterChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}

            {/* Filters */}
            <div className="glass-card filter-panel">
                <div className="filter-row">
                    <div className="filter-group">
                        <label>Search</label>
                        <input
                            type="text"
                            placeholder="District or state name..."
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                        />
                    </div>
                    <div className="filter-group">
                        <label>State</label>
                        <select value={filters.state} onChange={(e) => handleFilterChange('state', e.target.value)}>
                            <option value="">All States</option>
                            {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                    <div className="filter-group">
                        <label>Risk Tier</label>
                        <select value={filters.riskTier} onChange={(e) => handleFilterChange('riskTier', e.target.value)}>
                            <option value="">All Tiers</option>
                            <option value="Critical">Critical</option>
                            <option value="High">High</option>
                            <option value="Medium">Medium</option>
                            <option value="Low">Low</option>
                        </select>
                    </div>
                    <div className="filter-group">
                        <label>Locale</label>
                        <select value={filters.locale} onChange={(e) => handleFilterChange('locale', e.target.value)}>
                            <option value="">All</option>
                            <option value="Urban">Urban</option>
                            <option value="Suburban">Suburban</option>
                            <option value="Rural">Rural</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Results */}
            <div className="section">
                <div className="section-title">
                    <span className="icon">📋</span> Districts ({total} results)
                </div>

                {loading ? (
                    <div className="loading">
                        <div className="spinner" />
                        <p style={{ color: 'var(--text-muted)' }}>Loading districts...</p>
                    </div>
                ) : (
                    <>
                        <div className="district-grid">
                            {districts.map((d) => (
                                <Link key={d.id} href={`/district/${d.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                                    <div className="glass-card district-card">
                                        <div className="district-card-header">
                                            <h3>{d.name}</h3>
                                            <span className="state-badge">{d.state}</span>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span className={`risk-badge ${d.riskTier}`}>
                                                {d.riskTier} Risk
                                            </span>
                                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{d.locale}</span>
                                        </div>
                                        <div className="risk-bar-container">
                                            <div className="risk-score-label">
                                                <span>Risk Score</span>
                                                <span className="score">{d.riskScore}/100</span>
                                            </div>
                                            <div className="risk-bar-bg">
                                                <div
                                                    className="risk-bar-fill"
                                                    style={{
                                                        width: `${d.riskScore}%`,
                                                        background: RISK_COLORS[d.riskTier],
                                                    }}
                                                />
                                            </div>
                                        </div>
                                        <div className="district-metrics">
                                            <div className="metric-item">
                                                <span className="metric-label">Funding/Pupil</span>
                                                <span className="metric-value">${d.fundingPerPupil.toLocaleString()}</span>
                                            </div>
                                            <div className="metric-item">
                                                <span className="metric-label">Student:Teacher</span>
                                                <span className="metric-value">{d.teacherStudentRatio}:1</span>
                                            </div>
                                            <div className="metric-item">
                                                <span className="metric-label">Attendance</span>
                                                <span className="metric-value">{d.attendanceRate}%</span>
                                            </div>
                                            <div className="metric-item">
                                                <span className="metric-label">Graduation</span>
                                                <span className="metric-value">{d.graduationRate}%</span>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>

                        {/* Pagination */}
                        <div className="pagination">
                            <button disabled={page <= 1} onClick={() => setPage(page - 1)}>← Prev</button>
                            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                                const p = totalPages <= 7 ? i + 1 : Math.max(1, Math.min(page - 3, totalPages - 6)) + i;
                                return (
                                    <button
                                        key={p}
                                        className={p === page ? 'active' : ''}
                                        onClick={() => setPage(p)}
                                    >
                                        {p}
                                    </button>
                                );
                            })}
                            <button disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next →</button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
