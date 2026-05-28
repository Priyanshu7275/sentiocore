import { Router } from "express";
import {
  analyzeController,
  batchAnalyzeController,
  healthController,
  historyController
} from "../controllers/analyzeController.js";

const router = Router();

router.get("/health", healthController);
router.post("/analyze", analyzeController);
router.post("/batch", batchAnalyzeController);
router.get("/history", historyController);

export default router;
