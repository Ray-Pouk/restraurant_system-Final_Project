
import express from "express";

import {
    createOrder,
    getMyOrders,
} from "../controllers/orderController.js";

import { authenticateUser } from "../middleware/authMiddleware.js";

const router = express.Router();

// Save a customer order
router.post("/", authenticateUser, createOrder);

// Get customer order history
router.get("/my-orders", authenticateUser, getMyOrders);

export default router;
