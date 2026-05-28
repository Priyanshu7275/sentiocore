import { isDatabaseConnected } from "../config/db.js";
import { env } from "../config/env.js";
import { Analysis } from "../models/Analysis.js";
import {
  analyzeWithModel,
  batchAnalyzeWithModel,
  fetchModelHealth
} from "../services/fastapiClient.js";

function sanitizeText(text) {
  return typeof text === "string" ? text.trim() : "";
}

async function saveSingleIfPossible(text, result, mode) {
  if (!isDatabaseConnected()) return null;
  return Analysis.create({
    inputText: text,
    sentiment: result.sentiment,
    score: result.score,
    entities: result.entities,
    tokens: result.tokens,
    mode
  });
}

function mapModelError(error) {
  if (error.name === "AbortError") {
    return { status: 504, detail: "Model service timeout" };
  }
  if (error.status) {
    return { status: error.status, detail: error.message };
  }
  return {
    status: 502,
    detail: `Cannot reach model service at ${env.fastapiBaseUrl}`
  };
}

export async function healthController(_req, res) {
  let modelApi = "disconnected";
  try {
    const response = await fetchModelHealth();
    if (response?.status === "ok") modelApi = "connected";
  } catch {
    modelApi = "disconnected";
  }

  const database = isDatabaseConnected() ? "connected" : "disconnected";
  const status = modelApi === "connected" ? "ok" : "degraded";

  res.json({
    status,
    database,
    modelApi,
    modelBaseUrl: env.fastapiBaseUrl
  });
}

export async function analyzeController(req, res, next) {
  try {
    const text = sanitizeText(req.body?.text);
    if (!text) {
      return res.status(400).json({ detail: "Field 'text' must be a non-empty string" });
    }

    let result;
    try {
      result = await analyzeWithModel(text);
    } catch (error) {
      const mapped = mapModelError(error);
      return res.status(mapped.status).json({ detail: mapped.detail });
    }

    const saved = await saveSingleIfPossible(text, result, "single");

    return res.json({
      ...result,
      id: saved?._id || null
    });
  } catch (error) {
    return next(error);
  }
}

export async function batchAnalyzeController(req, res, next) {
  try {
    const texts = Array.isArray(req.body?.texts) ? req.body.texts.map(sanitizeText).filter(Boolean) : null;
    if (!texts || texts.length === 0) {
      return res.status(400).json({ detail: "Field 'texts' must be a non-empty array of strings" });
    }
    if (texts.length > 512) {
      return res.status(400).json({ detail: "Maximum 512 texts per batch" });
    }

    let modelResponse;
    try {
      modelResponse = await batchAnalyzeWithModel(texts);
    } catch (error) {
      const mapped = mapModelError(error);
      return res.status(mapped.status).json({ detail: mapped.detail });
    }

    const results = Array.isArray(modelResponse?.results) ? modelResponse.results : [];

    if (isDatabaseConnected()) {
      const docs = results.map((result, index) => ({
        inputText: texts[index],
        sentiment: result.sentiment,
        score: result.score,
        entities: result.entities,
        tokens: result.tokens,
        mode: "batch"
      }));
      await Analysis.insertMany(docs, { ordered: false });
    }

    return res.json({ results, count: results.length });
  } catch (error) {
    return next(error);
  }
}

export async function historyController(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      return res.json({ results: [], count: 0 });
    }

    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 200);
    const records = await Analysis.find({})
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return res.json({ results: records, count: records.length });
  } catch (error) {
    return next(error);
  }
}
