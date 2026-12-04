
import db from "../config/db.js";

// Submit customer feedback
export async function createFeedback(req, res) {
    try {
        const userId = req.session.userId;
        const { orderId, rating, comment } = req.body;

        // Validate rating
        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            return res.status(400).json({
                message: "Rating must be between 1 and 5.",
            });
        }

        // Check order ownership
        const [orders] = await db.query(
            `SELECT order_id
             FROM orders
             WHERE order_id = ? AND user_id = ?`,
            [orderId, userId]
        );

        if (orders.length === 0) {
            return res.status(404).json({
                message: "Order not found.",
            });
        }

        // Save feedback
        await db.query(
            `INSERT INTO feedback (order_id, rating, comment)
             VALUES (?, ?, ?)`,
            [orderId, rating, comment?.trim() || null]
        );

        res.status(201).json({
            message: "Feedback submitted successfully!",
        });
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "Feedback has already been submitted for this order.",
            });
        }

        console.error("Create feedback error:", error);

        res.status(500).json({
            message: "Failed to submit feedback.",
        });
    }
}

// Get feedback for an order
export async function getOrderFeedback(req, res) {
    try {
        const userId = req.session.userId;
        const { orderId } = req.params;

        // Check order ownership
        const [orders] = await db.query(
            `SELECT order_id
             FROM orders
             WHERE order_id = ? AND user_id = ?`,
            [orderId, userId]
        );

        if (orders.length === 0) {
            return res.status(404).json({
                message: "Order not found.",
            });
        }

        // Find submitted feedback
        const [feedback] = await db.query(
            `SELECT feedback_id, order_id, rating, comment, created_at
             FROM feedback
             WHERE order_id = ?`,
            [orderId]
        );

        res.json(feedback[0] || null);
    } catch (error) {
        console.error("Get feedback error:", error);

        res.status(500).json({
            message: "Failed to retrieve feedback.",
        });
    }
}
