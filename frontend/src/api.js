const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload?.detail || "Request failed";
    throw new Error(message);
  }
  return payload;
}

function normalizeEntity(entity) {
  if (!entity || typeof entity !== "object") return null;
  const label = entity.label || entity.type || entity.entity || "ENTITY";
  const text = entity.text || entity.value || entity.token || entity.word || "";
  if (!text) return null;
  return { label, text };
}

function normalizeSentiment(sentiment, score) {
  const text = String(sentiment || "").trim().toLowerCase();
  if (text === "positive") return "Positive";
  if (text === "negative") return "Negative";
  if (text === "neutral") return "Neutral";
  if (typeof score === "number") {
    if (score >= 0.67) return "Positive";
    if (score <= 0.45) return "Negative";
  }
  return "Neutral";
}

function normalizeResult(result) {
  const score = typeof result?.score === "number" ? result.score : Number(result?.score) || 0.5;
  return {
    ...result,
    sentiment: normalizeSentiment(result?.sentiment, score),
    score,
    entities: (Array.isArray(result?.entities) ? result.entities : [])
      .map(normalizeEntity)
      .filter(Boolean)
  };
}

export async function fetchHealth() {
  return request("/health");
}

export async function analyzeText(text) {
  const payload = await request("/analyze", {
    method: "POST",
    body: JSON.stringify({ text })
  });
  return normalizeResult(payload);
}

export async function analyzeBatch(texts) {
  const payload = await request("/batch", {
    method: "POST",
    body: JSON.stringify({ texts })
  });
  return {
    ...payload,
    results: (Array.isArray(payload?.results) ? payload.results : []).map(normalizeResult)
  };
}

export { API_BASE_URL };
