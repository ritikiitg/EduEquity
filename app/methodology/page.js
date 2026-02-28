export const metadata = {
    title: 'Methodology — EduEquity AI',
    description: 'Transparent documentation of our scoring methodology, fairness definitions, and data sources.',
};

export default function MethodologyPage() {
    return (
        <div className="page-container">
            <div className="page-header">
                <h1>📖 Methodology &amp; Transparency</h1>
                <p>Complete documentation of how we compute risk scores, ensure fairness, and what data we use.</p>
            </div>

            <div className="methodology-content">
                <div className="glass-card" style={{ padding: '2rem', marginBottom: '2rem' }}>
                    <h2 style={{ marginTop: 0 }}>Our Commitment to Transparency</h2>
                    <p>
                        EduEquity AI is built on the principle that AI systems impacting public policy must be fully transparent.
                        Every score, every ranking, and every recommendation can be traced back to specific data inputs and
                        well-documented algorithms. There are no black boxes in our system.
                    </p>
                </div>

                <h2>Data Sources</h2>
                <p>
                    Our synthetic dataset is modeled after real patterns found in the following public-interest data sources:
                </p>
                <ul>
                    <li><strong>NCES Common Core of Data (CCD)</strong> — Comprehensive database of all U.S. public schools and districts</li>
                    <li><strong>School District Finance Survey (F-33)</strong> — Annual district-level financial data</li>
                    <li><strong>School Finance Indicators Database (SFID)</strong> — K-12 spending adequacy data</li>
                    <li><strong>National Assessment of Educational Progress (NAEP)</strong> — Student achievement data</li>
                    <li><strong>U.S. Census Bureau</strong> — Demographic and economic data by school district boundaries</li>
                </ul>
                <p>
                    For this prototype, we use synthetic data that preserves realistic statistical distributions and
                    correlations found in these sources. A production deployment would integrate directly with live NCES APIs.
                </p>

                <h2>Risk Scoring Algorithm</h2>
                <p>
                    The composite risk score is a weighted aggregate of five key indicators, each individually normalized
                    and mapped to a 0–100 scale.
                </p>

                <h3>Step 1: Z-Score Normalization</h3>
                <p>
                    Each indicator is compared to its national reference distribution using z-scores:
                </p>
                <div className="formula-block">
                    z = (value - μ) / σ
                </div>
                <p>This measures how many standard deviations a district&apos;s value is from the national mean.</p>

                <h3>Step 2: Direction Adjustment</h3>
                <p>Indicators have different &quot;directions&quot; of risk:</p>
                <ul>
                    <li><strong>Higher is riskier:</strong> Teacher-student ratio, free lunch percentage</li>
                    <li><strong>Lower is riskier:</strong> Funding per pupil, attendance rate, graduation rate</li>
                </ul>

                <h3>Step 3: Sigmoid Mapping</h3>
                <p>Z-scores are mapped to a 0–1 probability via the sigmoid function:</p>
                <div className="formula-block">
                    p = 1 / (1 + e^(-z))
                </div>

                <h3>Step 4: Weighted Aggregation</h3>
                <p>Final score is a weighted sum of individual feature scores:</p>
                <div className="formula-block">
                    {`Risk Score = Σ (weight_i × sigmoid(z_i × direction_i)) × 100`}
                </div>

                <h3>Feature Weights</h3>
                <div className="glass-card" style={{ padding: '1.5rem', margin: '1rem 0' }}>
                    <table className="comparison-table">
                        <thead>
                            <tr>
                                <th>Feature</th>
                                <th>Weight</th>
                                <th>Rationale</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td style={{ fontFamily: 'var(--font-sans)' }}>Per-Pupil Funding</td>
                                <td>25%</td>
                                <td style={{ fontFamily: 'var(--font-sans)', color: 'var(--text-secondary)' }}>
                                    Primary resource indicator; strongest predictor of educational capacity
                                </td>
                            </tr>
                            <tr>
                                <td style={{ fontFamily: 'var(--font-sans)' }}>Teacher-Student Ratio</td>
                                <td>20%</td>
                                <td style={{ fontFamily: 'var(--font-sans)', color: 'var(--text-secondary)' }}>
                                    Directly impacts student attention and learning outcomes
                                </td>
                            </tr>
                            <tr>
                                <td style={{ fontFamily: 'var(--font-sans)' }}>Attendance Rate</td>
                                <td>20%</td>
                                <td style={{ fontFamily: 'var(--font-sans)', color: 'var(--text-secondary)' }}>
                                    Key engagement proxy; chronic absenteeism is a leading risk indicator
                                </td>
                            </tr>
                            <tr>
                                <td style={{ fontFamily: 'var(--font-sans)' }}>Graduation Rate</td>
                                <td>20%</td>
                                <td style={{ fontFamily: 'var(--font-sans)', color: 'var(--text-secondary)' }}>
                                    Critical outcome metric measuring educational attainment
                                </td>
                            </tr>
                            <tr>
                                <td style={{ fontFamily: 'var(--font-sans)' }}>Free/Reduced Lunch %</td>
                                <td>15%</td>
                                <td style={{ fontFamily: 'var(--font-sans)', color: 'var(--text-secondary)' }}>
                                    Poverty proxy; economic disadvantage compounds educational risk
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <h3>Risk Tiers</h3>
                <ul>
                    <li><strong style={{ color: '#ef4444' }}>Critical (75–100):</strong> Immediate intervention needed</li>
                    <li><strong style={{ color: '#f59e0b' }}>High (55–74):</strong> Significant support required</li>
                    <li><strong style={{ color: '#3b82f6' }}>Medium (35–54):</strong> Monitoring recommended</li>
                    <li><strong style={{ color: '#10b981' }}>Low (0–34):</strong> Performing adequately</li>
                </ul>

                <h2>Explainability</h2>
                <p>
                    For each district, we provide a SHAP-inspired feature contribution breakdown showing exactly which
                    factors drive the risk score. This allows policymakers to understand not just <em>that</em> a district
                    is at risk, but <em>why</em> — enabling targeted interventions.
                </p>
                <p>
                    Each feature&apos;s contribution is displayed as a percentage of the total score, along with the raw
                    value, z-score, and whether it pushes the score up or down.
                </p>

                <h2>Fairness Auditing</h2>
                <p>
                    We implement three industry-standard fairness metrics across three dimensions (race, locale, income):
                </p>

                <h3>Disparate Impact Ratio</h3>
                <p>
                    Compares the high-risk classification rate of the most-impacted group to the least-impacted group.
                    A ratio between 0.8 and 1.25 passes the &quot;80% rule&quot; from employment discrimination law,
                    adapted here for educational equity.
                </p>
                <div className="formula-block">
                    DI = Rate(unprivileged) / Rate(privileged)
                </div>

                <h3>Demographic Parity Difference</h3>
                <p>
                    Measures the maximum difference in high-risk classification rates across all groups within a dimension.
                    A difference ≤ 10% is considered acceptable.
                </p>
                <div className="formula-block">
                    DPD = max(rates) - min(rates)
                </div>

                <h3>Equal Opportunity Analysis</h3>
                <p>
                    Examines whether high-risk districts across different demographic groups have comparable educational
                    outcomes (graduation rates, funding levels). This ensures the scoring model isn&apos;t systematically
                    over- or under-scoring certain groups.
                </p>

                <h2>Limitations &amp; Ethics</h2>
                <div className="glass-card" style={{ padding: '1.5rem', margin: '1rem 0', borderLeft: '3px solid var(--accent-amber)' }}>
                    <p style={{ marginBottom: '0.5rem' }}>
                        <strong>⚠️ Important Considerations:</strong>
                    </p>
                    <ul>
                        <li>This prototype uses synthetic data — real-world deployment requires validated NCES data</li>
                        <li>Risk scores are indicators, not diagnoses — they should inform but not replace expert judgment</li>
                        <li>Fairness metrics have limitations — passing all tests doesn&apos;t guarantee absence of bias</li>
                        <li>Correlation ≠ causation — low funding correlates with poor outcomes, but many factors intervene</li>
                        <li>Feature weights reflect research consensus but should be validated with domain experts</li>
                    </ul>
                </div>

                <h2>Technical Architecture</h2>
                <ul>
                    <li><strong>Framework:</strong> Next.js 14 with App Router</li>
                    <li><strong>Scoring Engine:</strong> Custom z-score + sigmoid algorithm in JavaScript</li>
                    <li><strong>Fairness Module:</strong> Disparate impact, demographic parity, equal opportunity checks</li>
                    <li><strong>Visualization:</strong> Recharts for charts, Leaflet for maps</li>
                    <li><strong>Design:</strong> Custom CSS with glassmorphism, dark theme, Inter + JetBrains Mono fonts</li>
                </ul>
            </div>
        </div>
    );
}
