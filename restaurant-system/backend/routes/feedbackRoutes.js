
import express from "express";

import {
    createFeedback,
    getOrderFeedback,
} from "../controllers/feedbackController.js";

import { authenticateUser } from "../middleware/authMiddleware.js";

const router = express.Router();

// Customer feedback routes
router.post("/", authenticateUser, createFeedback);
router.get("/:orderId", authenticateUser, getOrderFeedback);

export default router;
