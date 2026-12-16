import express from "express";

import {
    createOrder,
    getMyOrders,
    getAllOrders,
    updateOrderStatus,
} from "../controllers/orderController.js";

import {
    authenticateUser,
    adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Customer order routes
router.post("/", authenticateUser, createOrder);
router.get("/my-orders", authenticateUser, getMyOrders);

// Admin order routes
router.get("/admin", authenticateUser, adminOnly, getAllOrders);
router.patch("/:orderId/status", authenticateUser, adminOnly, updateOrderStatus);

export default router;