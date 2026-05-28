function EntityList({ entities }) {
  if (!entities?.length) {
    return <p className="muted">No entities found.</p>;
  }

  return (
    <ul className="pill-list">
      {entities.map((entity, index) => (
        <li key={`${entity.text}-${index}`} className="pill">
          {entity.label}: {entity.text}
        </li>
      ))}
    </ul>
  );
}

export default function ResultCard({ result }) {
  if (!result) {
    return (
      <div className="result-card">
        <p className="muted">Submit text to see a styled sentiment report.</p>
      </div>
    );
  }

  const score = typeof result.score === "number" ? result.score.toFixed(3) : "-";
  const sentiment = result.sentiment || "-";
  const sentimentClass =
    sentiment.toLowerCase() === "positive"
      ? "tone-positive"
      : sentiment.toLowerCase() === "negative"
        ? "tone-negative"
        : "tone-neutral";

  return (
    <div className="result-card">
      <div className="result-top">
        <span className={`sentiment-badge ${sentimentClass}`}>{sentiment}</span>
        <span className="score-chip">Confidence {score}</span>
      </div>

      <div className="result-grid">
        <div>
          <h4>Sentiment</h4>
          <p className={`value-text ${sentimentClass}`}>{sentiment}</p>
        </div>
        <div>
          <h4>Confidence</h4>
          <p className="value-text">{score}</p>
        </div>
      </div>

      <div>
        <h4>Entities</h4>
        <EntityList entities={result.entities} />
      </div>
    </div>
  );
}
