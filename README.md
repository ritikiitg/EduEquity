<div align="center">

# 🎓 EduEquity AI — Public School Resource Gap Mapper

**AI-powered tool analyzing district-level education data to identify under-supported schools with explainable risk scores and fairness auditing across demographics.**

[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-18-61dafb?logo=react)](https://react.dev/)
[![Recharts](https://img.shields.io/badge/Recharts-2.12-22b5bf)](https://recharts.org/)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9-199900?logo=leaflet)](https://leafletjs.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-06d6a0)](LICENSE)

*Built for the Devpost Hackathon 2026*

</div>

---

## 🧠 What It Does

EduEquity AI identifies **under-supported school districts** across the U.S. using a composite risk scoring engine, then audits its own AI for bias — because **trustworthy AI is transparent AI**.

| Feature | Description |
|---------|-------------|
| 🎯 **Risk Scoring** | Composite 0–100 score using z-score normalization, weighted aggregation & sigmoid mapping |
| 🔍 **Explainability** | Per-district breakdown showing exactly which factors drive each risk score |
| ⚖️ **Fairness Audit** | Disparate Impact, Demographic Parity & Equal Opportunity checks across race, locale & income |
| 🗺️ **Interactive Map** | 520 color-coded districts on a Leaflet map with clickable detail popups |
| 📊 **Rich Dashboard** | Pie / bar / scatter charts, filters, search with debounce, and paginated district cards |

---

## 📸 Screenshots

<details>
<summary><strong>Click to view</strong></summary>

### Landing Page
Premium dark UI with animated stat counters, feature grid, and CTA.

### Dashboard
Interactive Leaflet map with 520 color-coded risk markers, chart analytics, filterable district cards.

### District Detail
Risk gauge, radar chart, feature contribution explainability, comparison tables, AI recommendations.

### Fairness Audit
Clickable stat cards with explanation modals, bias analysis charts, tabbed demographic dimensions.

### Methodology
Transparent documentation of scoring algorithms, fairness metrics, data sources, and ethical considerations.

</details>

---

## 🚀 Quick Start

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/eduequity-ai.git
cd eduequity-ai

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev
```

Open **http://localhost:3000** in your browser.

# to stop the server
```
npx kill-port 3000
```

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 14 (App Router) |
| **UI** | React 18, Custom CSS (dark glassmorphism) |
| **Charts** | Recharts 2.12 |
| **Maps** | Leaflet + React-Leaflet |
| **Animations** | Framer Motion |
| **Data** | 520 synthetic districts modeled after [NCES CCD](https://nces.ed.gov/ccd/) patterns |

---

## 📁 Project Structure

```
├── app/
│   ├── page.js                  # Landing page
│   ├── layout.js                # Root layout + metadata
│   ├── globals.css              # Design system (1300+ lines)
│   ├── dashboard/page.js        # Map + charts + district cards
│   ├── district/[id]/page.js    # Per-district detail & explainability
│   ├── fairness/page.js         # Fairness audit with explanation modals
│   ├── methodology/page.js      # Transparent methodology docs
│   └── api/
│       ├── districts/route.js   # List/filter/paginate districts
│       ├── districts/[id]/route.js  # Single district + comparisons
│       ├── analytics/route.js   # Aggregate stats
│       └── fairness/route.js    # Full fairness audit
├── components/
│   ├── Navbar.js                # Client-side nav with active highlighting
│   └── MapView.js               # Dynamic Leaflet map with risk markers
├── lib/
│   ├── scoring.js               # Risk scoring engine (z-score + sigmoid)
│   ├── fairness.js              # Fairness auditing (DI, DP, EO)
│   └── generateData.js          # Synthetic data generator
├── data/
│   └── districts.json           # 520 generated school districts
└── explain.txt                  # Why the fairness score is intentionally low
```

---

## 🧮 How the AI Works

### Risk Score (0–100)
```
1. Z-Score Normalization per metric (funding, staffing, attendance, graduation, poverty)
2. Weighted Aggregation (funding 25%, staffing 20%, attendance 20%, graduation 20%, poverty 15%)
3. Sigmoid Mapping → smooth 0–100 scale
4. Risk Tier: Critical (75+), High (55–74), Medium (35–54), Low (0–34)
```

### Fairness Audit
- **Disparate Impact Ratio** — must be 0.80–1.25 (the "80% Rule")
- **Demographic Parity** — max group difference ≤ 10%
- **Equal Opportunity** — outcome parity among high-risk districts
- Audited across **3 dimensions**: Race, Locale, Income

### Why the Fairness Score is Low (17%, Grade D)
This is **intentional** and is the project's **strongest feature**. The AI correctly detects real structural inequality in education data — rural and high-poverty districts genuinely receive less funding and have worse outcomes. The low fairness score means the audit is **working properly**, not that the AI is broken. See [explain.txt](explain.txt) for the full explanation.

---

## 🔑 Key Design Decisions

- **Synthetic data over real data** — Modeled after NCES CCD patterns to demonstrate the system without PII concerns
- **Grade D by design** — Honest fairness reporting over inflated scores
- **Clickable explanation modals** — Every fairness metric is explained in plain language
- **Explainable AI** — No black-box scoring; every risk factor's contribution is visible
- **No external APIs required** — Fully self-contained, runs locally

---

## 🤝 Devpost Principles

This project embodies:

1. **Transparency** — Full methodology documentation, explainable scores, open fairness audit
2. **Fairness** — Industry-standard bias metrics (Disparate Impact, Demographic Parity)
3. **Accountability** — System openly reports its own fairness failures
4. **Human-Centered** — Designed for policymakers to take action, not replace human judgment
5. **Privacy** — Uses synthetic data; no real student or school data

---

## 📜 License

This project is licensed under the [MIT License](LICENSE).

---

<div align="center">

**Built with ❤️ for equitable education**

*EduEquity AI — Devpost Hackathon 2026*

</div>
