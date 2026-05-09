import "./TrendChart.css";

export default function TrendChart({ trend, metric }) {
  const years = [2018, 2020, 2022];
  const provinces = ["ON", "BC", "QC", "AB", "NL"];
  const colors = ["#4f9cf9", "#22c55e", "#f97316", "#a78bfa", "#f43f5e"];

  const byProv = {};
  provinces.forEach((p) => {
    byProv[p] = years.map((y) => {
      const row = trend.find((r) => r.province === p && r.year === y);
      return row ? row[metric] : null;
    });
  });

  const allVals = Object.values(byProv).flat().filter(Boolean);
  const minV = Math.min(...allVals) * 0.9;
  const maxV = Math.max(...allVals) * 1.05;

  const W = 100, H = 80, PX = 10, PY = 8;
  const sx = (i) => PX + (i / (years.length - 1)) * (W - PX * 2);
  const sy = (v) => H - PY - ((v - minV) / (maxV - minV)) * (H - PY * 2);

  return (
    <div className="trend-wrap">
      <svg viewBox="0 0 100 90" width="100%" className="trend-svg">
        {[0.25, 0.5, 0.75, 1].map((t) => {
          const y = PY + (1 - t) * (H - PY * 2);
          const v = minV + t * (maxV - minV);
          return (
            <g key={t}>
              <line x1={PX} y1={y} x2={W-PX} y2={y} stroke="rgba(255,255,255,0.05)" strokeWidth="0.5"/>
              <text x={PX - 1} y={y + 1.5} fontSize="4" textAnchor="end" fill="rgba(255,255,255,0.2)">{v.toFixed(1)}</text>
            </g>
          );
        })}
        {years.map((yr, i) => (
          <text key={yr} x={sx(i)} y={H + 4} fontSize="4" textAnchor="middle" fill="rgba(255,255,255,0.25)">{yr}</text>
        ))}
        {provinces.map((prov, pi) => {
          const vals = byProv[prov];
          const points = vals.map((v, i) => v !== null ? `${sx(i)},${sy(v)}` : null).filter(Boolean);
          if (points.length < 2) return null;
          return (
            <g key={prov}>
              <polyline
                points={points.join(" ")}
                fill="none"
                stroke={colors[pi]}
                strokeWidth="1.2"
                opacity="0.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {vals.map((v, i) => v !== null ? (
                <circle key={i} cx={sx(i)} cy={sy(v)} r="1.8" fill={colors[pi]} opacity="0.9"/>
              ) : null)}
            </g>
          );
        })}
      </svg>
      <div className="trend-legend">
        {provinces.map((p, i) => (
          <span key={p} className="legend-item">
            <span className="legend-dot" style={{background: colors[i]}} />
            {p}
          </span>
        ))}
      </div>
    </div>
  );
}
