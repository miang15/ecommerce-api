import { Router } from "express";
import { askAI, getAIUsage } from "../controllers/ai.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import aiRateLimit from "../middlewares/aiRateLimit.middleware.js";
import aiQuotaMiddleware from "../middlewares/aiQuota.middleware.js";

const router = Router();

router.post("/ask", authMiddleware, aiRateLimit, aiQuotaMiddleware, askAI);
router.get("/usage", authMiddleware, getAIUsage);

export default router;
