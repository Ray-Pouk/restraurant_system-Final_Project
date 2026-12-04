
import db from "../config/db.js";

// Save a new customer order
export async function createOrder(req, res) {
    const connection = await db.getConnection();

    try {
        const userId = req.session.userId;
        const { orderType, items, deliveryAddress, totalAmount } = req.body;

        // Check order details
        if (!["pickup", "delivery"].includes(orderType)) {
            return res.status(400).json({
                message: "Invalid order type.",
            });
        }

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                message: "Your order must contain items.",
            });
        }

        if (
            orderType === "delivery" &&
            (!deliveryAddress || !deliveryAddress.trim())
        ) {
            return res.status(400).json({
                message: "Delivery address is required.",
            });
        }

        // Check item IDs and quantities
        for (const item of items) {
            if (
                !Number.isInteger(Number(item.id)) ||
                !Number.isInteger(Number(item.quantity)) ||
                Number(item.quantity) <= 0
            ) {
                return res.status(400).json({
                    message: "Invalid order item.",
                });
            }
        }

        await connection.beginTransaction();

        // Get current menu prices
        const itemIds = [...new Set(items.map((item) => Number(item.id)))];
        const placeholders = itemIds.map(() => "?").join(",");

        const [menuItems] = await connection.query(
            `SELECT item_id, price, is_available
             FROM menu_items
             WHERE item_id IN (${placeholders})`,
            itemIds
        );

        // Make sure every item exists and is available
        if (
            menuItems.length !== itemIds.length ||
            menuItems.some((item) => !item.is_available)
        ) {
            await connection.rollback();

            return res.status(400).json({
                message: "One or more menu items are unavailable.",
            });
        }

        const menuMap = new Map(
            menuItems.map((item) => [item.item_id, Number(item.price)])
        );

        // Calculate item subtotal using database prices
        const subtotal = items.reduce((total, item) => {
            return total + menuMap.get(Number(item.id)) * Number(item.quantity);
        }, 0);

        // Use the checkout total supplied by the frontend
        const finalTotal = Number(totalAmount);

        if (!Number.isFinite(finalTotal) || finalTotal < subtotal - 0.01) {
            await connection.rollback();

            return res.status(400).json({
                message: "Invalid order total.",
            });
        }

        // Save the main order
        const [orderResult] = await connection.query(
            `INSERT INTO orders
             (user_id, order_type, total_amount, delivery_address)
             VALUES (?, ?, ?, ?)`,
            [
                userId,
                orderType,
                finalTotal,
                orderType === "delivery" ? deliveryAddress.trim() : null,
            ]
        );

        const orderId = orderResult.insertId;

        // Prepare order item records
        const orderItemValues = items.map((item) => [
            orderId,
            Number(item.id),
            Number(item.quantity),
            menuMap.get(Number(item.id)),
        ]);

        // Save all items under the new order
        await connection.query(
            `INSERT INTO order_items
             (order_id, item_id, quantity, item_price)
             VALUES ?`,
            [orderItemValues]
        );

        await connection.commit();

        res.status(201).json({
            message: "Order saved successfully!",
            orderId,
            status: "Pending",
            totalAmount: finalTotal,
        });
    } catch (error) {
        await connection.rollback();

        console.error("Create order error:", error);

        res.status(500).json({
            message: "Failed to save order.",
        });
    } finally {
        connection.release();
    }
}

// Get orders belonging to the logged-in customer
export async function getMyOrders(req, res) {
    try {
        const userId = req.session.userId;

        const [orders] = await db.query(
            `SELECT
                order_id,
                user_id,
                order_type,
                status,
                total_amount,
                delivery_address,
                created_at
             FROM orders
             WHERE user_id = ?
             ORDER BY created_at DESC`,
            [userId]
        );

        // Get items for each order
        for (const order of orders) {
            const [items] = await db.query(
                `SELECT
                    oi.item_id,
                    mi.name,
                    oi.quantity,
                    oi.item_price
                 FROM order_items oi
                 JOIN menu_items mi ON oi.item_id = mi.item_id
                 WHERE oi.order_id = ?`,
                [order.order_id]
            );

            order.items = items;
        }

        res.json(orders);
    } catch (error) {
        console.error("Get orders error:", error);

        res.status(500).json({
            message: "Failed to retrieve orders.",
        });
    }
}

// Get every customer order (admin)
export async function getAllOrders(req, res) {
    try {
        const [orders] = await db.query(
            `SELECT
                o.order_id,
                o.user_id,
                o.order_type,
                o.status,
                o.total_amount,
                o.delivery_address,
                o.created_at,
                u.full_name AS customer_name,
                u.phone AS customer_phone
             FROM orders o
             LEFT JOIN users u ON o.user_id = u.user_id
             ORDER BY o.created_at DESC`
        );

        // Attach ordered items
        for (const order of orders) {
            const [items] = await db.query(
                `SELECT
                    oi.item_id,
                    mi.name,
                    oi.quantity,
                    oi.item_price
                 FROM order_items oi
                 JOIN menu_items mi ON oi.item_id = mi.item_id
                 WHERE oi.order_id = ?`,
                [order.order_id]
            );

            order.items = items;
        }

        res.json(orders);
    } catch (error) {
        console.error("Get all orders error:", error);

        res.status(500).json({
            message: "Failed to retrieve orders.",
        });
    }
}

// Update an order's status (admin)
export async function updateOrderStatus(req, res) {
    try {
        const { orderId } = req.params;
        const { status } = req.body;

        const allowedStatuses = [
            "Pending",
            "Preparing",
            "Ready",
            "Completed",
            "Cancelled",
        ];

        if (!Number.isInteger(Number(orderId)) || Number(orderId) <= 0) {
            return res.status(400).json({
                message: "Invalid order ID.",
            });
        }

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid order status.",
            });
        }

        const [result] = await db.query(
            `UPDATE orders
             SET status = ?
             WHERE order_id = ?`,
            [status, Number(orderId)]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Order not found.",
            });
        }

        res.json({
            message: "Order status updated successfully.",
            orderId: Number(orderId),
            status,
        });
    } catch (error) {
        console.error("Update order status error:", error);

        res.status(500).json({
            message: "Failed to update order status.",
        });
    }
}
