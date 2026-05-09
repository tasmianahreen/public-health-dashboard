import { useState, useEffect } from "react";
import ProvinceChart from "./components/ProvinceChart";
import ScatterPlot from "./components/ScatterPlot";
import TrendChart from "./components/TrendChart";
import AgeChart from "./components/AgeChart";
import MetricCard from "./components/MetricCard";
import "./App.css";

export default function App() {
  const [data, setData] = useState(null);
  const [metric, setMetric] = useState("diabetes_pct");
  const [hoveredProvince, setHoveredProvince] = useState(null);

  useEffect(() => {
    fetch("/data/dashboard_data.json")
      .then((r) => r.json())
      .then(setData)
      .catch(() => console.warn("Run pipeline/pipeline.py first"));
  }, []);

  if (!data) return (
    <div className="loading">
      <div className="loading-spinner" />
      <p>Loading data...</p>
    </div>
  );

  const { summary, provinces, trend } = data;

  const METRICS = [
    { key: "diabetes_pct",     label: "Diabetes",      unit: "%" },
    { key: "hypertension_pct", label: "Hypertension",  unit: "%" },
    { key: "obesity_pct",      label: "Obesity",       unit: "%" },
  ];

  const currentMetric = METRICS.find(m => m.key === metric);

  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          <div className="header-eyebrow">Statistics Canada · CCHS {summary.data_year}</div>
          <h1 className="header-title">Canadian Chronic Disease Explorer</h1>
          <p className="header-sub">
            Tracking diabetes, hypertension, and obesity across 10 provinces
          </p>
        </div>
        <div className="header-badge">
          <span className="badge-label">Income vs diabetes</span>
          <span className="badge-value">r = {summary.correlations.diabetes_vs_income}</span>
        </div>
      </header>

      <div className="metric-grid">
        <MetricCard
          label="Avg diabetes rate"
          value={summary.national_averages.diabetes_pct.toFixed(1) + "%"}
          delta="+0.4%"
          deltaDir="up"
          note="vs 2020"
        />
        <MetricCard
          label="Avg hypertension"
          value={summary.national_averages.hypertension_pct.toFixed(1) + "%"}
          delta="-0.2%"
          deltaDir="down"
          note="vs 2020"
        />
        <MetricCard
          label="Avg obesity"
          value={summary.national_averages.obesity_pct.toFixed(1) + "%"}
          delta="+1.1%"
          deltaDir="up"
          note="vs 2020"
        />
        <MetricCard
          label="Highest diabetes"
          value={summary.highest_diabetes_province}
          note="Atlantic Canada"
          highlight
        />
      </div>

      <div className="toggle-row">
        <span className="toggle-label">Viewing:</span>
        {METRICS.map((m) => (
          <button
            key={m.key}
            className={"toggle-btn" + (metric === m.key ? " active" : "")}
            onClick={() => setMetric(m.key)}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="charts-main">
        <div className="chart-card chart-wide">
          <div className="chart-header">
            <h2 className="chart-title">{currentMetric.label} by province</h2>
            <p className="chart-sub">Sorted highest to lowest · {summary.data_year}</p>
          </div>
          <ProvinceChart
            provinces={provinces}
            metric={metric}
            hoveredProvince={hoveredProvince}
            onHover={setHoveredProvince}
          />
        </div>
        <div className="chart-card">
          <div className="chart-header">
            <h2 className="chart-title">Income vs {currentMetric.label}</h2>
            <p className="chart-sub">r = {summary.correlations.diabetes_vs_income} correlation</p>
          </div>
          <ScatterPlot
            provinces={provinces}
            metric={metric}
            hoveredProvince={hoveredProvince}
            onHover={setHoveredProvince}
          />
        </div>
      </div>

      <div className="charts-secondary">
        <div className="chart-card">
          <div className="chart-header">
            <h2 className="chart-title">{currentMetric.label} by age group</h2>
            <p className="chart-sub">National average</p>
          </div>
          <AgeChart metric={metric} />
        </div>
        <div className="chart-card">
          <div className="chart-header">
            <h2 className="chart-title">Provincial trend 2018–2022</h2>
            <p className="chart-sub">{currentMetric.label} over time</p>
          </div>
          <TrendChart trend={trend} metric={metric} />
        </div>
      </div>

      <footer className="footer">
        Data: Statistics Canada, Canadian Community Health Survey (CCHS).
        Synthetic data used for demonstration purposes.
      </footer>
    </div>
  );
}
