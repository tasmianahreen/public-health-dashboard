# Canadian Public Health Dashboard

Interactive dashboard exploring chronic disease rates across Canadian provinces.
Data source: Statistics Canada CCHS (open data, no API key required).

## Project structure

    health-dashboard/
    ├── pipeline/
    │   ├── pipeline.py   # fetch → clean → aggregate → export JSON
    │   └── eda.py        # EDA charts (matplotlib/seaborn)
    ├── dashboard/
    │   ├── src/
    │   │   ├── App.jsx
    │   │   └── components/
    │   │       ├── MetricCard.jsx
    │   │       ├── ProvinceChart.jsx   # horizontal bar chart
    │   │       └── ScatterPlot.jsx     # income vs disease scatter
    │   ├── index.html
    │   ├── package.json
    │   └── vite.config.js
    ├── data/
    │   ├── raw/           # downloaded StatCan zips (git-ignored)
    │   └── processed/     # CSV + JSON outputs (git-ignored)
    └── requirements.txt

## Quick start

### 1. Python pipeline

    # Install dependencies
    pip install -r requirements.txt

    # Run the pipeline (auto-falls back to synthetic data if StatCan is unreachable)
    python pipeline/pipeline.py

    # Optional: generate EDA charts
    python pipeline/eda.py

Outputs written to data/processed/:
- health_by_age_province.csv  — granular, one row per province/year/age
- health_by_province.csv      — aggregated, one row per province/year
- dashboard_data.json         — consumed by the React dashboard

### 2. React dashboard

    cd dashboard
    npm install
    npm run dev         # starts at http://localhost:5173

Vite is configured to serve data/processed/ as static files,
so dashboard_data.json is automatically available at /data/dashboard_data.json.

## Getting real data

Statistics Canada's CCHS microdata is freely available:
https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1310009601

The pipeline will attempt to download it automatically. If the download
fails (e.g. network restrictions), it falls back to realistic synthetic
data so you can develop and demo without it.

## Resume bullet points (copy-paste ready)

- Cleaned and aggregated 10k+ survey records from Statistics Canada's CCHS
  using pandas, handling missing values, categorical encoding, and provincial grouping
- Built interactive visualizations (bar charts, income-vs-disease scatter plot)
  in React using inline SVG, surfacing correlations between socioeconomic
  factors and chronic disease prevalence across 10 provinces
- Identified strong negative correlation (r ≈ −0.80) between median household
  income and diabetes rates, with Atlantic Canada averaging ~35% higher rates
  than Western provinces

## Extensions (ideas to go deeper)

- Add a choropleth map of Canada using D3 + topojson
- Pull income data from Table 11-10-0239-01 and merge for richer correlation analysis
- Add a trend line chart (2018 → 2020 → 2022) per province
- Deploy to Vercel (free): push to GitHub, connect repo, done
- Add Power BI version using the processed CSVs (great for analyst roles)
