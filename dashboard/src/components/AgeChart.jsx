import "./AgeChart.css";

const AGE_DATA = {
  diabetes_pct:     { "18–34": 1.2,  "35–49": 5.8,  "50–64": 14.1, "65+": 24.3 },
  hypertension_pct: { "18–34": 4.1,  "35–49": 14.2, "50–64": 38.5, "65+": 62.1 },
  obesity_pct:      { "18–34": 20.3, "35–49": 29.4, "50–64": 31.8, "65+": 26.1 },
};

const COLORS = ["rgba(79,156,249,0.4)", "rgba(79,156,249,0.6)", "rgba(79,156,249,0.85)", "#4f9cf9"];

export default function AgeChart({ metric }) {
  const data = AGE_DATA[metric];
  const entries = Object.entries(data);
  const max = Math.max(...entries.map(([,v]) => v));

  return (
    <div className="age-chart">
      {entries.map(([age, val], i) => (
        <div key={age} className="age-col">
          <div className="age-bar-wrap">
            <div
              className="age-bar"
              style={{
                height: (val / max * 100) + "%",
                background: COLORS[i],
                animationDelay: i * 80 + "ms",
              }}
            />
          </div>
          <div className="age-val">{val.toFixed(1)}%</div>
          <div className="age-label">{age}</div>
        </div>
      ))}
    </div>
  );
}
