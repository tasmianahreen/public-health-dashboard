import "./MetricCard.css";

export default function MetricCard({ label, value, delta, deltaDir, note, highlight }) {
  return (
    <div className={"mcard" + (highlight ? " mcard-highlight" : "")}>
      <div className="mcard-label">{label}</div>
      <div className="mcard-value">{value}</div>
      <div className="mcard-footer">
        {delta && (
          <span className={"mcard-delta " + (deltaDir === "up" ? "delta-up" : "delta-down")}>
            {deltaDir === "up" ? "▲" : "▼"} {delta}
          </span>
        )}
        {note && <span className="mcard-note">{note}</span>}
      </div>
    </div>
  );
}
