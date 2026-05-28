import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 5000),
  mongoUri: process.env.MONGODB_URI || "",
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:5173",
  fastapiBaseUrl: process.env.FASTAPI_BASE_URL || "http://127.0.0.1:8001",
  fastapiTimeoutMs: Number(process.env.FASTAPI_TIMEOUT_MS || 12000)
};
