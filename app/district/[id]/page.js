'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
    RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, Cell, Legend
} from 'recharts';

const TIER_COLORS = {
    Critical: '#ef4444',
    High: '#f59e0b',
    Medium: '#3b82f6',
    Low: '#10b981',
};

export default function DistrictDetail() {
    const params = useParams();
    const [district, setDistrict] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`/api/districts/${params.id}`)
            .then((r) => {
                if (!r.ok) throw new Error('District not found');
                return r.json();
            })
            .then((data) => {
                if (data.error) throw new Error(data.error);
                setDistrict(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setLoading(false);
            });
    }, [params.id]);

    if (loading) {
        return (
            <div className="page-container">
                <div className="loading">
                    <div className="spinner" />
                    <p style={{ color: 'var(--text-muted)' }}>Loading district data...</p>
                </div>
            </div>
        );
    }

    if (!district) {
        return (
            <div className="page-container">
                <h1>District not found</h1>
                <Link href="/dashboard" className="btn btn-secondary" style={{ marginTop: '1rem' }}>
                    ← Back to Dashboard
                </Link>
            </div>
        );
    }

    const tierColor = TIER_COLORS[district.riskTier] || '#6b7280';

    // Radar data
    const radarData = [
        { subject: 'Funding', A: Math.min(100, (district.fundingPerPupil / 25000) * 100), fullMark: 100 },
        { subject: 'Staffing', A: Math.min(100, (1 - district.teacherStudentRatio / 35) * 100), fullMark: 100 },
        { subject: 'Attendance', A: district.attendanceRate, fullMark: 100 },
        { subject: 'Graduation', A: district.graduationRate, fullMark: 100 },
        { subject: 'Low Poverty', A: 100 - district.freeLunchPct, fullMark: 100 },
    ];

    // Comparison rates for the bar chart

    const comparisonRates = [
        { name: 'Attendance', District: district.attendanceRate, State: district.comparisons?.state?.attendanceRate || 0, National: district.comparisons?.national?.attendanceRate || 0 },
        { name: 'Graduation', District: district.graduationRate, State: district.comparisons?.state?.graduationRate || 0, National: district.comparisons?.national?.graduationRate || 0 },
    ];

    // Feature contribution data for waterfall
    const contributionData = district.contributions
        ? Object.entries(district.contributions).map(([key, val]) => ({
            name: key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase()),
            value: Math.round(val.contribution * 100),
            fill: val.contribution > 0.12 ? '#ef4444' : val.contribution > 0.08 ? '#f59e0b' : '#3b82f6',
        }))
        : [];

    return (
        <div className="page-container">
            <Link href="/dashboard" style={{ color: 'var(--accent-teal)', textDecoration: 'none', fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '1.5rem' }}>
                ← Back to Dashboard
            </Link>

            <div className="page-header">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        <h1>{district.name}</h1>
                        <p>{district.stateName} • {district.locale} • {district.enrollment?.toLocaleString()} students</p>
                    </div>
                    <span className={`risk-badge ${district.riskTier}`} style={{ fontSize: '0.9rem', padding: '8px 18px' }}>
                        {district.riskTier} Risk — {district.riskScore}/100
                    </span>
                </div>
            </div>

            <div className="detail-grid">
                {/* Risk Gauge */}
                <div className="glass-card gauge-container">
                    <div className="gauge-label">COMPOSITE RISK SCORE</div>
                    <div className="gauge-score" style={{ color: tierColor }}>{district.riskScore}</div>
                    <div style={{ fontSize: '1.1rem', color: tierColor, fontWeight: 700 }}>{district.riskTier} Risk</div>
                    <div className="risk-bar-container" style={{ width: '80%', marginTop: '1.5rem' }}>
                        <div className="risk-bar-bg" style={{ height: '10px' }}>
                            <div className="risk-bar-fill" style={{ width: `${district.riskScore}%`, background: tierColor, height: '10px' }} />
                        </div>
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '1rem', textAlign: 'center', lineHeight: 1.6 }}>
                        {district.explanation?.summary}
                    </p>
                </div>

                {/* Radar Chart */}
                <div className="glass-card chart-container">
                    <div className="chart-title">District Performance Radar</div>
                    <ResponsiveContainer width="100%" height={280}>
                        <RadarChart data={radarData}>
                            <PolarGrid stroke="rgba(148,163,184,0.15)" />
                            <PolarAngleAxis dataKey="subject" stroke="#94a3b8" fontSize={12} />
                            <PolarRadiusAxis angle={90} domain={[0, 100]} stroke="rgba(148,163,184,0.1)" fontSize={10} />
                            <Radar name="District" dataKey="A" stroke="#06d6a0" fill="#06d6a0" fillOpacity={0.2} strokeWidth={2} />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>

                {/* Feature Contributions */}
                <div className="glass-card chart-container detail-full">
                    <div className="chart-title">🔍 Risk Factor Contributions (Explainability)</div>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={contributionData} layout="vertical" margin={{ left: 120 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                            <XAxis type="number" stroke="#64748b" fontSize={12} />
                            <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={12} width={110} />
                            <Tooltip
                                contentStyle={{ background: '#1e293b', border: '1px solid rgba(148,163,184,0.2)', borderRadius: '8px' }}
                                labelStyle={{ color: '#f1f5f9' }}
                                itemStyle={{ color: '#94a3b8' }}
                                formatter={(val) => `${val}%`}
                            />
                            <Bar dataKey="value" radius={[0, 4, 4, 0]} name="Contribution %">
                                {contributionData.map((entry, i) => (
                                    <Cell key={i} fill={entry.fill} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Key Metrics */}
                <div className="glass-card" style={{ padding: '1.5rem' }}>
                    <div className="chart-title">📊 Key Indicators</div>
                    <table className="comparison-table">
                        <thead>
                            <tr>
                                <th>Metric</th>
                                <th>District</th>
                                <th>State Avg</th>
                                <th>National Avg</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td style={{ fontFamily: 'var(--font-sans)', color: 'var(--text-secondary)' }}>Funding/Pupil</td>
                                <td>${district.fundingPerPupil?.toLocaleString()}</td>
                                <td>${district.comparisons?.state?.fundingPerPupil?.toLocaleString()}</td>
                                <td>${district.comparisons?.national?.fundingPerPupil?.toLocaleString()}</td>
                            </tr>
                            <tr>
                                <td style={{ fontFamily: 'var(--font-sans)', color: 'var(--text-secondary)' }}>Teacher:Student</td>
                                <td>{district.teacherStudentRatio}:1</td>
                                <td>{district.comparisons?.state?.teacherStudentRatio}:1</td>
                                <td>{district.comparisons?.national?.teacherStudentRatio}:1</td>
                            </tr>
                            <tr>
                                <td style={{ fontFamily: 'var(--font-sans)', color: 'var(--text-secondary)' }}>Attendance</td>
                                <td>{district.attendanceRate}%</td>
                                <td>{district.comparisons?.state?.attendanceRate}%</td>
                                <td>{district.comparisons?.national?.attendanceRate}%</td>
                            </tr>
                            <tr>
                                <td style={{ fontFamily: 'var(--font-sans)', color: 'var(--text-secondary)' }}>Graduation</td>
                                <td>{district.graduationRate}%</td>
                                <td>{district.comparisons?.state?.graduationRate}%</td>
                                <td>{district.comparisons?.national?.graduationRate}%</td>
                            </tr>
                            <tr>
                                <td style={{ fontFamily: 'var(--font-sans)', color: 'var(--text-secondary)' }}>Free Lunch %</td>
                                <td>{district.freeLunchPct}%</td>
                                <td>{district.comparisons?.state?.freeLunchPct}%</td>
                                <td>{district.comparisons?.national?.freeLunchPct}%</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                {/* Demographics */}
                <div className="glass-card" style={{ padding: '1.5rem' }}>
                    <div className="chart-title">👥 Demographics</div>
                    {district.demographics && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
                            {Object.entries(district.demographics).map(([key, val]) => (
                                <div key={key}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '4px' }}>
                                        <span style={{ color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{key}</span>
                                        <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{val}%</span>
                                    </div>
                                    <div className="risk-bar-bg">
                                        <div className="risk-bar-fill" style={{ width: `${val}%`, background: 'var(--accent-teal)' }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Comparison Chart */}
                <div className="glass-card chart-container detail-full">
                    <div className="chart-title">📈 Rate Comparison: District vs State vs National</div>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={comparisonRates}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                            <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                            <YAxis stroke="#64748b" fontSize={12} domain={[50, 100]} />
                            <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(148,163,184,0.2)', borderRadius: '8px' }} labelStyle={{ color: '#f1f5f9' }} itemStyle={{ color: '#94a3b8' }} />
                            <Legend />
                            <Bar dataKey="District" fill="#06d6a0" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="State" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="National" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Recommendations */}
                <div className="detail-full">
                    <div className="section-title">
                        <span className="icon">💡</span> AI-Generated Recommendations
                    </div>
                    {district.recommendations?.map((rec, i) => (
                        <div key={i} className={`glass-card recommendation-card ${rec.priority}`}>
                            <div className="rec-header">
                                <span className="rec-category">{rec.category}</span>
                                <span className="rec-priority" style={{
                                    background: rec.priority === 'High' ? 'rgba(239,68,68,0.15)' : 'rgba(245,158,11,0.15)',
                                    color: rec.priority === 'High' ? '#ef4444' : '#f59e0b',
                                }}>
                                    {rec.priority} Priority
                                </span>
                            </div>
                            <p className="rec-text">{rec.text}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
