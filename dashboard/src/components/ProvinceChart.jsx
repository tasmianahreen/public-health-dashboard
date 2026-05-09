import { useEffect, useRef } from "react";
import "./ProvinceChart.css";

const LABEL = {
  diabetes_pct: "Diabetes (%)",
  hypertension_pct: "Hypertension (%)",
  obesity_pct: "Obesity (%)",
};

export default function ProvinceChart({ provinces, metric, hoveredProvince, onHover }) {
  const sorted = [...provinces].sort((a, b) => b[metric] - a[metric]);
  const max = Math.max(...sorted.map((p) => p[metric]));

  return (
    <div className="prov-chart">
      {sorted.map((p, i) => {
        const pct = (p[metric] / max) * 100;
        const isHovered = hoveredProvince === p.province;
        return (
          <div
            key={p.province}
            className={"prov-row" + (isHovered ? " prov-row-hovered" : "")}
            onMouseEnter={() => onHover(p.province)}
            onMouseLeave={() => onHover(null)}
            style={{ animationDelay: i * 40 + "ms" }}
          >
            <span className="prov-code">{p.province}</span>
            <div className="prov-track">
              <div
                className="prov-fill"
                style={{ width: pct + "%", animationDelay: i * 40 + "ms" }}
              />
            </div>
            <span className="prov-val">{p[metric].toFixed(1)}%</span>
            {isHovered && (
              <div className="prov-tooltip">
                <strong>{p.province_name}</strong>
                <span>{LABEL[metric]}: {p[metric].toFixed(1)}%</span>
                <span>Income: ${p.median_income.toLocaleString()}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
