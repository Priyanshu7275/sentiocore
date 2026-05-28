export default function BatchResultsTable({ results }) {
  if (!results?.length) {
    return <p className="muted">No batch results yet.</p>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Sentiment</th>
            <th>Score</th>
            <th>Entities</th>
          </tr>
        </thead>
        <tbody>
          {results.map((item, index) => (
            <tr key={index}>
              <td>{index + 1}</td>
              <td>{item.sentiment || "-"}</td>
              <td>{typeof item.score === "number" ? item.score.toFixed(3) : "-"}</td>
              <td>
                {(item.entities || [])
                  .map((entity) => `${entity.label}:${entity.text}`)
                  .join(", ") || "-"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
