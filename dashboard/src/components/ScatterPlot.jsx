import { useState } from "react";
import "./ScatterPlot.css";

export default function ScatterPlot({ provinces, metric, hoveredProvince, onHover }) {
  const W = 100, H = 100;
  const PAD = 12;

  const incomes = provinces.map((p) => p.median_income);
  const rates   = provinces.map((p) => p[metric]);
  const minI = Math.min(...incomes), maxI = Math.max(...incomes);
  const minR = Math.min(...rates),   maxR = Math.max(...rates);

  const sx = (v) => PAD + ((v - minI) / (maxI - minI)) * (W - PAD * 2);
  const sy = (v) => H - PAD - ((v - minR) / (maxR - minR)) * (H - PAD * 2);

  const n = provinces.length;
  const sumX  = incomes.reduce((a, b) => a + b, 0);
  const sumY  = rates.reduce((a, b) => a + b, 0);
  const sumXY = provinces.reduce((a, p) => a + p.median_income * p[metric], 0);
  const sumX2 = incomes.reduce((a, b) => a + b * b, 0);
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  const r = (() => {
    const mx = sumX/n, my = sumY/n;
    const num = provinces.reduce((a,p) => a+(p.median_income-mx)*(p[metric]-my), 0);
    const den = Math.sqrt(
      provinces.reduce((a,p) => a+(p.median_income-mx)**2, 0) *
      provinces.reduce((a,p) => a+(p[metric]-my)**2, 0)
    );
    return (num/den).toFixed(2);
  })();

  return (
    <div className="scatter-wrap">
      <svg viewBox="-5 -5 110 115" width="100%" className="scatter-svg">
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#4f9cf9" stopOpacity="0.3"/>
            <stop offset="100%" stopColor="#f97316" stopOpacity="0.3"/>
          </linearGradient>
        </defs>
        <line x1={PAD} y1={PAD} x2={PAD} y2={H-PAD} stroke="rgba(255,255,255,0.06)" strokeWidth="0.5"/>
        <line x1={PAD} y1={H-PAD} x2={W-PAD} y2={H-PAD} stroke="rgba(255,255,255,0.06)" strokeWidth="0.5"/>
        <line
          x1={sx(minI)} y1={sy(slope*minI+intercept)}
          x2={sx(maxI)} y2={sy(slope*maxI+intercept)}
          stroke="url(#lineGrad)" strokeWidth="1.2" strokeDasharray="2,2"
        />
        {provinces.map((p) => {
          const isH = hoveredProvince === p.province;
          return (
            <g key={p.province}
              onMouseEnter={() => onHover(p.province)}
              onMouseLeave={() => onHover(null)}
              style={{cursor:"pointer"}}
            >
              <circle
                cx={sx(p.median_income)} cy={sy(p[metric])}
                r={isH ? 4.5 : 3.5}
                fill={isH ? "#f97316" : "#4f9cf9"}
                opacity={hoveredProvince && !isH ? 0.3 : 0.9}
                style={{transition:"all 0.15s"}}
              />
              <text
                x={sx(p.median_income)+5} y={sy(p[metric])+3}
                fontSize="5" fill={isH ? "#f97316" : "rgba(255,255,255,0.5)"}
                style={{transition:"fill 0.15s"}}
              >{p.province}</text>
            </g>
          );
        })}
        <text x={W/2} y={H+8} fontSize="5" textAnchor="middle" fill="rgba(255,255,255,0.25)">Median income →</text>
        <text x={-2} y={H/2} fontSize="5" textAnchor="middle" fill="rgba(255,255,255,0.25)" transform={`rotate(-90,-2,${H/2})`}>Rate % →</text>
      </svg>
      <div className="scatter-r">r = {r}</div>
    </div>
  );
}
