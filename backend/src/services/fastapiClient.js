import { env } from "../config/env.js";

function withTimeout(ms) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return { controller, timer };
}

async function requestFastApi(path, options = {}) {
  const { controller, timer } = withTimeout(env.fastapiTimeoutMs);
  try {
    const response = await fetch(`${env.fastapiBaseUrl}${path}`, {
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      ...options
    });
    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
      const message = payload?.detail || "FastAPI request failed";
      const error = new Error(message);
      error.status = response.status;
      throw error;
    }
    return payload;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchModelHealth() {
  return requestFastApi("/health");
}

export async function analyzeWithModel(text) {
  return requestFastApi("/analyze", {
    method: "POST",
    body: JSON.stringify({ text })
  });
}

export async function batchAnalyzeWithModel(texts) {
  return requestFastApi("/batch", {
    method: "POST",
    body: JSON.stringify({ texts })
  });
}
