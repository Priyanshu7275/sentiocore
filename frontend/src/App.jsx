import { useMemo, useState } from "react";
import { analyzeBatch, analyzeText } from "./api";
import BatchResultsTable from "./components/BatchResultsTable";
import ResultCard from "./components/ResultCard";

function Header() {
  return (
    <header className="hero">
      <p className="eyebrow">AI SENTIMENT WORKSPACE</p>
      <h1>SentioCore</h1>
      <p className="subtitle">
        This app analyzes your text and returns sentiment, confidence score, and extracted entities.
      </p>
    </header>
  );
}

function SingleAnalyzePanel({ onSubmit, loading }) {
  const [text, setText] = useState("This product is great and I want to buy two more.");

  const disabled = loading || !text.trim();
  return (
    <section className="panel">
      <h2>Single Text Analysis</h2>
      <textarea
        rows={6}
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Type one sentence to analyze sentiment and entities..."
      />
      <button className="primary-button" type="button" disabled={disabled} onClick={() => onSubmit(text)}>
        {loading ? "Analyzing..." : "Analyze Text"}
      </button>
    </section>
  );
}

function BatchPanel({ onSubmit, loading }) {
  const [bulkText, setBulkText] = useState(
    "I love this phone.\nThe packaging was damaged.\nPlease refund $10."
  );

  const texts = useMemo(
    () =>
      bulkText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    [bulkText]
  );

  return (
    <section className="panel">
      <h2>Batch Analysis</h2>
      <p className="muted">Enter one text per line (max 512 lines).</p>
      <textarea
        rows={8}
        value={bulkText}
        onChange={(event) => setBulkText(event.target.value)}
        placeholder="One review per line..."
      />
      <button
        className="primary-button"
        type="button"
        disabled={loading || texts.length === 0}
        onClick={() => onSubmit(texts)}
      >
        {loading ? "Running Batch..." : `Analyze ${texts.length} Texts`}
      </button>
    </section>
  );
}

export default function App() {
  const [singleResult, setSingleResult] = useState(null);
  const [batchResults, setBatchResults] = useState([]);
  const [singleLoading, setSingleLoading] = useState(false);
  const [batchLoading, setBatchLoading] = useState(false);
  const [error, setError] = useState("");

  async function runSingle(text) {
    setSingleLoading(true);
    setError("");
    try {
      const result = await analyzeText(text);
      setSingleResult(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setSingleLoading(false);
    }
  }

  async function runBatch(texts) {
    setBatchLoading(true);
    setError("");
    try {
      const result = await analyzeBatch(texts);
      setBatchResults(result?.results || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setBatchLoading(false);
    }
  }

  return (
    <main className="app-shell">
      <Header />

      {error ? <p className="error-box">{error}</p> : null}

      <section className="layout-grid">
        <SingleAnalyzePanel onSubmit={runSingle} loading={singleLoading} />
        <ResultCard result={singleResult} />
      </section>

      <section className="layout-grid one-column">
        <BatchPanel onSubmit={runBatch} loading={batchLoading} />
        <section className="panel">
          <h2>Batch Results</h2>
          <BatchResultsTable results={batchResults} />
        </section>
      </section>
    </main>
  );
}
