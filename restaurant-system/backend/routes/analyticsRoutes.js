import express from "express";

import { getAnalytics } from "../controllers/analyticsController.js";
import { authenticateUser, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Dashboard figures (administrators only)
router.get("/", authenticateUser, adminOnly, getAnalytics);

export default router;
