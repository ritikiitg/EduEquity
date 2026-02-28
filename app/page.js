'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

function AnimatedNumber({ target, duration = 2000, prefix = '', suffix = '' }) {
    const [value, setValue] = useState(0);
    useEffect(() => {
        let start = 0;
        const step = target / (duration / 16);
        const timer = setInterval(() => {
            start += step;
            if (start >= target) {
                setValue(target);
                clearInterval(timer);
            } else {
                setValue(Math.round(start));
            }
        }, 16);
        return () => clearInterval(timer);
    }, [target, duration]);
    return <span>{prefix}{typeof target === 'number' && target % 1 !== 0 ? value.toFixed(1) : value.toLocaleString()}{suffix}</span>;
}

export default function Home() {
    const [analytics, setAnalytics] = useState(null);

    useEffect(() => {
        fetch('/api/analytics')
            .then((r) => r.json())
            .then(setAnalytics)
            .catch(console.error);
    }, []);

    return (
        <>
            {/* Hero */}
            <section className="hero">
                <div className="hero-content">
                    <div className="hero-badge">
                        🎓 Devpost for Public Interest
                    </div>
                    <h1>
                        Mapping the <span className="highlight">Resource Gap</span> in
                        America&apos;s Public Schools
                    </h1>
                    <p>
                        AI-powered analysis of district-level education data — identifying
                        the most under-supported schools with explainable risk scores and
                        built-in fairness checks across income and demographics.
                    </p>
                    <div className="hero-actions">
                        <Link href="/dashboard" className="btn btn-primary">
                            🔍 Explore Dashboard
                        </Link>
                        <Link href="/methodology" className="btn btn-secondary">
                            📖 Our Methodology
                        </Link>
                    </div>
                </div>
            </section>

            {/* Stats */}
            <section className="page-container">
                {analytics && (
                    <div className="stats-grid" style={{ marginTop: '-3rem', position: 'relative', zIndex: 2 }}>
                        <div className="glass-card stat-card teal animate-in">
                            <div className="stat-label">Districts Analyzed</div>
                            <div className="stat-value teal">
                                <AnimatedNumber target={analytics.totalDistricts} />
                            </div>
                            <div className="stat-detail">Across all 50 states</div>
                        </div>
                        <div className="glass-card stat-card red animate-in" style={{ animationDelay: '0.1s' }}>
                            <div className="stat-label">Critical Risk</div>
                            <div className="stat-value red">
                                <AnimatedNumber target={analytics.riskDistribution.Critical} />
                            </div>
                            <div className="stat-detail">Districts needing immediate attention</div>
                        </div>
                        <div className="glass-card stat-card amber animate-in" style={{ animationDelay: '0.2s' }}>
                            <div className="stat-label">Avg Funding</div>
                            <div className="stat-value amber">
                                <AnimatedNumber target={analytics.avgFunding} prefix="$" />
                            </div>
                            <div className="stat-detail">Per pupil, per year</div>
                        </div>
                        <div className="glass-card stat-card blue animate-in" style={{ animationDelay: '0.3s' }}>
                            <div className="stat-label">Avg Risk Score</div>
                            <div className="stat-value blue">
                                <AnimatedNumber target={analytics.avgRisk} suffix="/100" />
                            </div>
                            <div className="stat-detail">National average composite score</div>
                        </div>
                    </div>
                )}

                {/* Features */}
                <div className="feature-grid">
                    <div className="glass-card feature-card">
                        <div className="feature-icon">🤖</div>
                        <h3>AI Risk Scoring</h3>
                        <p>
                            Composite risk scores computed from funding, staffing,
                            attendance, and outcomes using z-score normalization and
                            weighted aggregation.
                        </p>
                    </div>
                    <div className="glass-card feature-card">
                        <div className="feature-icon">🔍</div>
                        <h3>Explainable AI</h3>
                        <p>
                            Every score comes with a transparent breakdown of which
                            factors contributed most — no black boxes. Policymakers
                            can see exactly why a district is flagged.
                        </p>
                    </div>
                    <div className="glass-card feature-card">
                        <div className="feature-icon">⚖️</div>
                        <h3>Fairness Auditing</h3>
                        <p>
                            Built-in bias detection using disparate impact analysis,
                            demographic parity checks, and income-based fairness
                            evaluations across every dimension.
                        </p>
                    </div>
                    <div className="glass-card feature-card">
                        <div className="feature-icon">🗺️</div>
                        <h3>Interactive Map</h3>
                        <p>
                            Visualize at-risk districts geographically with color-coded
                            markers, filterable by state, locale, and risk tier for
                            targeted intervention planning.
                        </p>
                    </div>
                    <div className="glass-card feature-card">
                        <div className="feature-icon">📊</div>
                        <h3>Rich Analytics</h3>
                        <p>
                            Charts and visualizations for risk distributions, funding
                            correlations, state comparisons, and demographic breakdowns
                            that tell the story behind the data.
                        </p>
                    </div>
                    <div className="glass-card feature-card">
                        <div className="feature-icon">💡</div>
                        <h3>Actionable Insights</h3>
                        <p>
                            Auto-generated recommendations for each district based on
                            their specific risk profile — prioritized actions that
                            policymakers and NGOs can act on immediately.
                        </p>
                    </div>
                </div>

                {/* CTA */}
                <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', marginTop: '2rem' }}>
                    <h2 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '1rem' }}>
                        Ready to explore the data?
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', maxWidth: '500px', margin: '0 auto 1.5rem' }}>
                        Dive into the interactive dashboard to discover which districts need the most support — and why.
                    </p>
                    <Link href="/dashboard" className="btn btn-primary" style={{ fontSize: '1.05rem' }}>
                        🚀 Launch Dashboard
                    </Link>
                </div>
            </section>
        </>
    );
}
