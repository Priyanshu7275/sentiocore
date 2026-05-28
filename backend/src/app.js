import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import analyzeRoutes from "./routes/analyzeRoutes.js";

const app = express();

app.use(
  cors({
    origin: env.corsOrigin
  })
);
app.use(express.json({ limit: "1mb" }));

app.use("/", analyzeRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
