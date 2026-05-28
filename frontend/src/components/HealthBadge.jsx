export default function HealthBadge({ health, loading, onRefresh }) {
  const toneClass = health?.status === "ok" ? "health-ok" : "health-down";
  const label = loading ? "Checking..." : health?.status || "Unknown";

  return (
    <div className={`health-badge ${toneClass}`}>
      <span>Gateway: {label}</span>
      <span>Model: {health?.modelApi || "unknown"}</span>
      <span>DB: {health?.database || "unknown"}</span>
      <button type="button" className="ghost-button" onClick={onRefresh}>
        Refresh
      </button>
    </div>
  );
}
