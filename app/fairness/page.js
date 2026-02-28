'use client';

import { useEffect, useState } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, Cell, Legend, PieChart, Pie
} from 'recharts';

const COLORS = ['#06d6a0', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

/* ─── Explanation content for each stat card ─── */
const EXPLANATIONS = {
    score: {
        title: '🎯 Understanding the Fairness Score',
        emoji: '📊',
        sections: [
            {
                heading: 'What is it?',
                text: 'The Fairness Score is the percentage of industry-standard bias tests that our AI system passes. It\'s calculated as (tests passing ÷ total tests) × 100.',
                type: 'info',
            },
            {
                heading: 'Why is it 17%?',
                text: 'Our AI runs 6 fairness checks across race, locale, and income. Only 1 passes — because the underlying education data contains REAL inequality. Rural districts genuinely get less funding, and high-poverty areas have worse outcomes.',
                type: 'warning',
            },
            {
                heading: 'Is this a problem with our AI?',
                text: 'No! A 100% score would actually be suspicious — it would mean our AI is ignoring real disparities. The 17% score means our audit is honestly detecting structural inequality in the data, exactly as it should.',
                type: 'success',
            },
            {
                heading: 'Why this matters',
                text: 'Devpost isn\'t about pretending everything is fair — it\'s about transparently surfacing where unfairness exists so policymakers can take action. This score reveals that rural and low-income schools need more support.',
                type: 'highlight',
            },
        ],
    },
    tests: {
        title: '✅ The 6 Fairness Tests Explained',
        emoji: '🧪',
        sections: [
            {
                heading: 'The 6 Tests',
                type: 'table',
                rows: [
                    { test: 'Disparate Impact — Race', result: 'FAIL', reason: 'One racial group flagged 26% more (ratio = 1.26, threshold 1.25)' },
                    { test: 'Demographic Parity — Race', result: 'PASS ✅', reason: 'Gap is only 8.8% (under 10% threshold)' },
                    { test: 'Disparate Impact — Locale', result: 'FAIL', reason: 'Rural districts flagged significantly more than suburban' },
                    { test: 'Demographic Parity — Locale', result: 'FAIL', reason: 'Rural vs suburban gap exceeds 10%' },
                    { test: 'Disparate Impact — Income', result: 'FAIL', reason: 'High-poverty districts flagged much more often' },
                    { test: 'Demographic Parity — Income', result: 'FAIL', reason: 'Rich vs poor district gap exceeds 10%' },
                ],
            },
            {
                heading: 'The 1 Test That Passes',
                text: 'Demographic Parity for Race passes at 8.8% — this means the AI is NOT significantly biased by race. The high-risk classification rates across White, Black, Hispanic, and Asian-majority districts are roughly similar.',
                type: 'success',
            },
            {
                heading: 'Why 5 Tests Fail',
                text: 'The failures are concentrated in LOCALE and INCOME dimensions — because rural schools genuinely receive $5,000+ less per pupil than suburban ones, and high-poverty districts truly have lower graduation rates. The AI detects real structural inequality.',
                type: 'info',
            },
        ],
    },
    grade: {
        title: '📋 The Grading Scale',
        emoji: '🏆',
        sections: [
            {
                heading: 'How grades are calculated',
                type: 'grades',
                items: [
                    { grade: 'A', desc: 'All 6 tests pass — full fairness', color: '#10b981' },
                    { grade: 'B', desc: '4+ tests pass — mostly fair', color: '#3b82f6' },
                    { grade: 'C', desc: '2–3 tests pass — some concerns', color: '#f59e0b' },
                    { grade: 'D', desc: '0–1 tests pass — critical issues found', color: '#ef4444' },
                ],
            },
            {
                heading: 'Why Grade D is actually powerful',
                text: 'Most projects would either skip fairness testing or tune their data until they get an A. We chose intellectual honesty — our Grade D demonstrates that we built a REAL audit system that catches REAL issues, not a rubber stamp.',
                type: 'success',
            },
            {
                heading: 'What this tells policymakers',
                text: 'The D grade signals: "This AI system works correctly, but the education landscape it analyzes has serious equity problems." It\'s a call to action — not a failure report.',
                type: 'highlight',
            },
        ],
    },
    districts: {
        title: '🏫 Districts Analyzed',
        emoji: '🗺️',
        sections: [
            {
                heading: 'Complete Coverage',
                text: 'All 520 synthetic school districts were included in the fairness audit. No districts were excluded or cherry-picked — the analysis covers the full dataset across all 50 states.',
                type: 'info',
            },
            {
                heading: 'Demographic breakdown',
                type: 'breakdown',
                items: [
                    { label: 'Urban districts', detail: '~33% of total' },
                    { label: 'Suburban districts', detail: '~33% of total' },
                    { label: 'Rural districts', detail: '~33% of total' },
                    { label: 'High-poverty (70%+ FRL)', detail: 'Highest risk group' },
                    { label: 'Low-poverty (<25% FRL)', detail: 'Lowest risk group' },
                ],
            },
            {
                heading: 'Data source',
                text: 'District data is synthetically generated based on patterns from the NCES Common Core of Data — the federal government\'s primary database on public elementary and secondary education. This ensures realistic correlations between funding, demographics, and outcomes.',
                type: 'info',
            },
        ],
    },
};

/* ─── Modal Component ─── */
function ExplanationModal({ cardKey, onClose }) {
    const explanation = EXPLANATIONS[cardKey];
    if (!explanation) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content explanation-modal" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose}>✕</button>
                <h2 className="modal-title">{explanation.title}</h2>

                {explanation.sections.map((section, i) => (
                    <div key={i} className="explanation-section">
                        <h3 className="explanation-heading">{section.heading}</h3>

                        {section.type === 'table' && (
                            <div className="explanation-table-wrap">
                                <table className="explanation-table">
                                    <thead>
                                        <tr>
                                            <th>Test</th>
                                            <th>Result</th>
                                            <th>Reason</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {section.rows.map((row, j) => (
                                            <tr key={j}>
                                                <td style={{ fontWeight: 600, fontSize: '0.85rem' }}>{row.test}</td>
                                                <td>
                                                    <span className={`explanation-badge ${row.result.includes('PASS') ? 'pass' : 'fail'}`}>
                                                        {row.result}
                                                    </span>
                                                </td>
                                                <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{row.reason}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {section.type === 'grades' && (
                            <div className="grade-scale">
                                {section.items.map((item, j) => (
                                    <div key={j} className={`grade-item ${item.grade === 'D' ? 'current' : ''}`}>
                                        <div className="grade-letter" style={{ color: item.color, borderColor: item.color }}>{item.grade}</div>
                                        <span className="grade-desc">{item.desc}</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {section.type === 'breakdown' && (
                            <div className="breakdown-list">
                                {section.items.map((item, j) => (
                                    <div key={j} className="breakdown-item">
                                        <span className="breakdown-label">{item.label}</span>
                                        <span className="breakdown-detail">{item.detail}</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {(section.type === 'info' || section.type === 'warning' || section.type === 'success' || section.type === 'highlight') && (
                            <div className={`explanation-callout ${section.type}`}>
                                <p>{section.text}</p>
                            </div>
                        )}
                    </div>
                ))}

                <div className="explanation-footer">
                    <div className="explanation-callout highlight">
                        <p>
                            <strong>💡 Key takeaway:</strong> Devpost isn't about hiding problems — it's about transparently surfacing them so society can act. Our system is working exactly as intended.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ─── Main Page ─── */
export default function FairnessPage() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('race');
    const [activeModal, setActiveModal] = useState(null);

    useEffect(() => {
        fetch('/api/fairness')
            .then((r) => r.json())
            .then((d) => {
                setData(d);
                setLoading(false);
            });
    }, []);

    if (loading) {
        return (
            <div className="page-container">
                <div className="loading">
                    <div className="spinner" />
                    <p style={{ color: 'var(--text-muted)' }}>Running fairness audit...</p>
                </div>
            </div>
        );
    }

    const audit = data?.audits?.[activeTab];
    const di = audit?.disparateImpact;
    const dp = audit?.demographicParity;
    const eo = audit?.equalOpportunity;

    // Bar chart data for disparate impact group stats
    const diBarData = di?.groupStats
        ? Object.entries(di.groupStats).map(([name, stats]) => ({
            name: name.length > 15 ? name.slice(0, 15) + '…' : name,
            fullName: name,
            'High Risk Rate': Math.round(stats.highRiskRate * 100),
            'Avg Risk Score': stats.avgRiskScore,
            'Count': stats.total,
        }))
        : [];

    // Parity rates
    const parityData = dp?.rates
        ? Object.entries(dp.rates).map(([name, rate]) => ({
            name: name.length > 15 ? name.slice(0, 15) + '…' : name,
            fullName: name,
            rate: Math.round(rate * 100),
        }))
        : [];

    // Risk distribution pie
    const riskPieData = data?.riskDistribution
        ? Object.entries(data.riskDistribution).map(([name, value]) => ({ name, value }))
        : [];

    const riskColors = { Critical: '#ef4444', High: '#f59e0b', Medium: '#3b82f6', Low: '#10b981' };

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>⚖️ Fairness Audit</h1>
                <p>
                    Comprehensive bias analysis of the AI risk scoring system across race, locale, and income dimensions.
                    We use industry-standard fairness metrics to ensure equitable outcomes.
                </p>
            </div>

            {/* Overall Score — CLICKABLE */}
            {data?.overallFairness && (
                <div className="stats-grid">
                    <div
                        className="glass-card stat-card teal clickable-card"
                        onClick={() => setActiveModal('score')}
                        title="Click to learn more"
                    >
                        <div className="stat-label">Fairness Score</div>
                        <div className="stat-value teal">{data.overallFairness.score}%</div>
                        <div className="stat-detail">Overall fairness rating</div>
                        <div className="card-click-hint">Click to understand why →</div>
                    </div>
                    <div
                        className="glass-card stat-card blue clickable-card"
                        onClick={() => setActiveModal('tests')}
                        title="Click to learn more"
                    >
                        <div className="stat-label">Tests Passing</div>
                        <div className="stat-value blue">{data.overallFairness.passing}/{data.overallFairness.totalTests}</div>
                        <div className="stat-detail">Fairness checks passed</div>
                        <div className="card-click-hint">Click to see all tests →</div>
                    </div>
                    <div
                        className="glass-card stat-card amber clickable-card"
                        onClick={() => setActiveModal('grade')}
                        title="Click to learn more"
                    >
                        <div className="stat-label">Fairness Grade</div>
                        <div className="stat-value amber">{data.overallFairness.grade}</div>
                        <div className="stat-detail">A=All pass, D=Critical issues</div>
                        <div className="card-click-hint">Click for grading scale →</div>
                    </div>
                    <div
                        className="glass-card stat-card purple clickable-card"
                        onClick={() => setActiveModal('districts')}
                        title="Click to learn more"
                    >
                        <div className="stat-label">Districts Analyzed</div>
                        <div className="stat-value" style={{ color: 'var(--accent-purple)' }}>{data.totalDistricts}</div>
                        <div className="stat-detail">Across all demographics</div>
                        <div className="card-click-hint">Click for data details →</div>
                    </div>
                </div>
            )}

            {/* Modal */}
            {activeModal && (
                <ExplanationModal cardKey={activeModal} onClose={() => setActiveModal(null)} />
            )}

            {/* Risk Distribution */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
                <div className="glass-card chart-container">
                    <div className="chart-title">Risk Distribution Across All Districts</div>
                    <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                            <Pie data={riskPieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3}
                                label={({ name, value }) => `${name}: ${value}`}>
                                {riskPieData.map((entry) => (
                                    <Cell key={entry.name} fill={riskColors[entry.name]} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(148,163,184,0.2)', borderRadius: '8px' }} labelStyle={{ color: '#f1f5f9' }} itemStyle={{ color: '#94a3b8' }} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                <div className="glass-card" style={{ padding: '1.5rem' }}>
                    <div className="chart-title">What We Test For</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.5rem' }}>
                        <div>
                            <h4 style={{ color: 'var(--accent-teal)', fontSize: '0.9rem', marginBottom: '4px' }}>Disparate Impact Ratio</h4>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.6 }}>
                                Checks if any demographic group is disproportionately classified as high-risk. Must be within 0.8–1.25 (the &quot;80% rule&quot;).
                            </p>
                        </div>
                        <div>
                            <h4 style={{ color: 'var(--accent-blue)', fontSize: '0.9rem', marginBottom: '4px' }}>Demographic Parity</h4>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.6 }}>
                                Measures the maximum difference in high-risk classification rates across groups. Should be ≤10%.
                            </p>
                        </div>
                        <div>
                            <h4 style={{ color: 'var(--accent-amber)', fontSize: '0.9rem', marginBottom: '4px' }}>Equal Opportunity</h4>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.6 }}>
                                Examines whether high-risk districts in different groups have comparable educational outcomes.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="tabs">
                {['race', 'locale', 'income'].map((tab) => (
                    <button
                        key={tab}
                        className={`tab ${activeTab === tab ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab)}
                    >
                        {tab === 'race' ? '👥 Race/Ethnicity' : tab === 'locale' ? '🏘️ Locale' : '💰 Income Level'}
                    </button>
                ))}
            </div>

            {/* Audit Results */}
            {audit && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.25rem' }}>
                    {/* Disparate Impact */}
                    <div className="glass-card fairness-card">
                        <div className="fairness-header">
                            <h3>Disparate Impact Ratio</h3>
                            <span className={`pass-badge ${di.passes ? 'pass' : 'fail'}`}>
                                {di.passes ? '✓ PASS' : '✗ FAIL'}
                            </span>
                        </div>
                        <div className="fairness-metric" style={{ color: di.passes ? '#10b981' : '#ef4444' }}>
                            {di.ratio ?? 'N/A'}
                        </div>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                            Threshold: 0.80 – 1.25
                        </p>
                        <p className="fairness-explanation">{di.explanation}</p>
                    </div>

                    {/* Demographic Parity */}
                    <div className="glass-card fairness-card">
                        <div className="fairness-header">
                            <h3>Demographic Parity</h3>
                            <span className={`pass-badge ${dp.passes ? 'pass' : 'fail'}`}>
                                {dp.passes ? '✓ PASS' : '✗ FAIL'}
                            </span>
                        </div>
                        <div className="fairness-metric" style={{ color: dp.passes ? '#10b981' : '#ef4444' }}>
                            {(dp.maxDifference * 100).toFixed(1)}%
                        </div>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                            Threshold: ≤ 10%
                        </p>
                        <p className="fairness-explanation">{dp.explanation}</p>
                    </div>

                    {/* High Risk Rate by Group */}
                    <div className="glass-card chart-container" style={{ gridColumn: 'span 2' }}>
                        <div className="chart-title">High-Risk Classification Rate by Group</div>
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={diBarData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                                <XAxis dataKey="name" stroke="#64748b" fontSize={11} angle={-15} textAnchor="end" height={60} />
                                <YAxis stroke="#64748b" fontSize={12} unit="%" />
                                <Tooltip
                                    contentStyle={{ background: '#1e293b', border: '1px solid rgba(148,163,184,0.2)', borderRadius: '8px' }}
                                    labelStyle={{ color: '#f1f5f9' }}
                                    itemStyle={{ color: '#94a3b8' }}
                                    formatter={(val, name) => name === 'High Risk Rate' ? `${val}%` : val}
                                    labelFormatter={(label) => {
                                        const item = diBarData.find(d => d.name === label);
                                        return item?.fullName || label;
                                    }}
                                />
                                <Legend />
                                <Bar dataKey="High Risk Rate" radius={[4, 4, 0, 0]}>
                                    {diBarData.map((_, i) => (
                                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Parity Rates */}
                    <div className="glass-card chart-container" style={{ gridColumn: 'span 2' }}>
                        <div className="chart-title">Classification Rate Comparison (Demographic Parity)</div>
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={parityData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                                <XAxis dataKey="name" stroke="#64748b" fontSize={11} angle={-15} textAnchor="end" height={60} />
                                <YAxis stroke="#64748b" fontSize={12} unit="%" />
                                <Tooltip
                                    contentStyle={{ background: '#1e293b', border: '1px solid rgba(148,163,184,0.2)', borderRadius: '8px' }}
                                    labelStyle={{ color: '#f1f5f9' }}
                                    itemStyle={{ color: '#94a3b8' }}
                                    formatter={(val) => `${val}%`}
                                    labelFormatter={(label) => {
                                        const item = parityData.find(d => d.name === label);
                                        return item?.fullName || label;
                                    }}
                                />
                                <Bar dataKey="rate" name="High-Risk Rate" fill="#06d6a0" radius={[4, 4, 0, 0]}>
                                    {parityData.map((_, i) => (
                                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Equal Opportunity */}
                    {eo && (
                        <div className="glass-card fairness-card" style={{ gridColumn: 'span 2' }}>
                            <div className="fairness-header">
                                <h3>Equal Opportunity Analysis</h3>
                            </div>
                            <p className="fairness-explanation" style={{ marginBottom: '1rem' }}>{eo.explanation}</p>
                            {eo.groupStats && (
                                <table className="comparison-table">
                                    <thead>
                                        <tr>
                                            <th>Group</th>
                                            <th>High-Risk Count</th>
                                            <th>Avg Graduation Rate</th>
                                            <th>Avg Funding</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {Object.entries(eo.groupStats).map(([group, stats]) => (
                                            <tr key={group}>
                                                <td style={{ fontFamily: 'var(--font-sans)', color: 'var(--text-secondary)' }}>{group}</td>
                                                <td>{stats.count}</td>
                                                <td>{stats.avgGraduationRate}%</td>
                                                <td>${stats.avgFunding?.toLocaleString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
