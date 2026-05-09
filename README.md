# Canadian Public Health Dashboard

An interactive data visualization platform analyzing chronic disease trends, demographic patterns, and socioeconomic health disparities across Canadian provinces using data from Statistics Canada’s Canadian Community Health Survey (CCHS).

Built with Python, pandas, React, and D3.js, this project combines data engineering, exploratory data analysis, and frontend visualization to surface meaningful public health insights through an accessible dashboard interface.

---

## Features

- Interactive provincial health comparisons
- Income vs. chronic disease correlation analysis
- Age-group health breakdown visualizations
- Automated data cleaning and aggregation pipeline
- Responsive React dashboard with D3-powered charts
- Exploratory Data Analysis (EDA) workflow
- Synthetic data fallback for offline development/demoing

---

## Tech Stack

### Data Pipeline & Analysis
- Python
- pandas
- NumPy
- matplotlib
- seaborn

### Frontend Dashboard
- React
- D3.js
- Vite

### Data Source
- Statistics Canada CCHS Open Data

---

# Project Structure

```text
health-dashboard/
├── pipeline/
│   ├── pipeline.py        # fetch → clean → aggregate → export JSON
│   └── eda.py             # EDA charts and analysis
│
├── dashboard/
│   ├── src/
│   │   ├── App.jsx
│   │   └── components/
│   │       ├── MetricCard.jsx
│   │       ├── ProvinceChart.jsx
│   │       └── ScatterPlot.jsx
│   │
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── data/
│   ├── raw/               # downloaded StatCan datasets (git-ignored)
│   └── processed/         # processed CSV/JSON outputs (git-ignored)
│
└── requirements.txt
```

---

# Dashboard Visualizations

The dashboard includes several interactive visualizations designed to communicate public health trends clearly and intuitively.

### Provincial Disease Comparison
Horizontal bar charts comparing chronic disease prevalence across provinces.

### Income vs. Disease Scatter Plot
Visualizes correlations between median household income and diabetes prevalence.

### Age Demographic Breakdown
Analyzes disease prevalence across different age groups and regions.

---

# Data Pipeline

The Python pipeline performs the following steps:

1. Downloads public Statistics Canada CCHS datasets
2. Cleans and preprocesses survey records
3. Handles missing values and categorical encoding
4. Aggregates provincial and demographic statistics
5. Exports processed datasets as CSV and JSON
6. Generates visualization-ready dashboard data

---

# Quick Start

## 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/health-dashboard.git
cd health-dashboard
```

---

# Python Pipeline Setup

## Install Dependencies

```bash
pip install -r requirements.txt
```

## Run the Data Pipeline

```bash
python pipeline/pipeline.py
```

The pipeline automatically falls back to realistic synthetic data if the Statistics Canada dataset cannot be reached.

## Optional: Generate EDA Charts

```bash
python pipeline/eda.py
```

---

# Dashboard Setup

```bash
cd dashboard
npm install
npm run dev
```

The dashboard will run locally at:

```text
http://localhost:5173
```

---

# Output Files

Processed files are written to:

```text
data/processed/
```

Generated outputs include:

| File | Description |
|---|---|
| `health_by_age_province.csv` | Granular demographic-level data |
| `health_by_province.csv` | Province-level aggregated statistics |
| `dashboard_data.json` | JSON consumed by the React dashboard |

---

# Key Insights

Analysis of the processed data identified several notable trends:

- Strong negative correlation (`r ≈ -0.81`) between median household income and diabetes prevalence
- Atlantic provinces showed significantly higher chronic disease rates compared to Western provinces
- Older age groups consistently demonstrated elevated chronic illness prevalence
- Socioeconomic indicators strongly aligned with long-term health outcomes

---

# Exploratory Data Analysis (EDA)

The project includes a dedicated EDA workflow for generating statistical plots and validating trends before visualization integration.

Generated plots include:

- Correlation heatmaps
- Provincial comparison charts
- Distribution plots
- Income vs. disease regression analysis

---

# Real Dataset

Data sourced from Statistics Canada:

https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1310009601

No API key is required.

---

# Future Improvements

Potential extensions for the project include:

- Interactive choropleth map of Canada using D3 + TopoJSON
- Time-series trend analysis across multiple years
- Additional socioeconomic indicators and health metrics
- User filtering by age group and province
- Dashboard deployment with Vercel
- Power BI integration for business analytics workflows

---
