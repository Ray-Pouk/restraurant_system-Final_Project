import db from "../config/db.js";
import { getAIResponse } from "../services/aiResponses.js";

// Load the menu, with the number of each item sold
async function loadMenu() {
    const [rows] = await db.query(
        `SELECT
            mi.item_id, mi.name, mi.category, mi.price, mi.dietary_info,
            mi.is_available, mi.is_special, mi.is_popular,
            COALESCE(SUM(CASE WHEN o.status <> 'Cancelled'
                              THEN oi.quantity END), 0) AS sold
         FROM menu_items mi
         LEFT JOIN order_items oi ON oi.item_id = mi.item_id
         LEFT JOIN orders o ON o.order_id = oi.order_id
         WHERE mi.is_deleted = 0
         GROUP BY mi.item_id
         ORDER BY mi.item_id`
    );

    const menu = rows.map((row) => ({
        name: row.name,
        category: row.category,
        price: Number(row.price),
        dietary: row.dietary_info
            ? row.dietary_info.split(",").map((value) => value.trim())
            : [],
        available: Boolean(row.is_available),
        isSpecial: Boolean(row.is_special),
        flaggedPopular: Boolean(row.is_popular),
        sold: Number(row.sold),
    }));

    return markPopular(menu);
}

// In each category the best seller is popular. A category with no sales
// yet uses the admin's "Popular" checkbox instead.
function markPopular(menu) {
    const best = {};

    for (const item of menu) {
        if (item.available && item.sold > (best[item.category] ?? 0)) {
            best[item.category] = item.sold;
        }
    }

    return menu.map((item) => ({
        ...item,
        popular: best[item.category]
            ? item.sold === best[item.category]
            : item.flaggedPopular,
    }));
}

// Load the customer's most recent order (none for guests)
async function loadLastOrder(userId) {
    if (!userId) return [];

    const [rows] = await db.query(
        `SELECT mi.name
         FROM order_items oi
         JOIN menu_items mi ON mi.item_id = oi.item_id
         WHERE oi.order_id = (
             SELECT order_id FROM orders
             WHERE user_id = ? AND status <> 'Cancelled'
             ORDER BY created_at DESC, order_id DESC
             LIMIT 1
         )
         ORDER BY oi.order_item_id`,
        [userId]
    );

    return rows.length ? [{ items: rows }] : [];
}

// Load the customer's dietary preference
async function loadDietary(userId) {
    if (!userId) return "None";

    const [users] = await db.query(
        "SELECT preferences FROM users WHERE user_id = ?",
        [userId]
    );

    const saved = users[0]?.preferences;
    const preferences = typeof saved === "string" ? JSON.parse(saved) : saved;

    return preferences?.dietary ?? "None";
}

// Answer a customer question
export async function askAssistant(req, res) {
    try {
        const { question } = req.body ?? {};

        if (typeof question !== "string" || !question.trim()) {
            return res.status(400).json({
                message: "Please enter a question.",
            });
        }

        if (question.length > 300) {
            return res.status(400).json({
                message: "Please keep your question under 300 characters.",
            });
        }

        // Guests can chat too, so the session is optional
        const userId = req.session.userId;

        const [menu, orders, dietary] = await Promise.all([
            loadMenu(),
            loadLastOrder(userId),
            loadDietary(userId),
        ]);

        res.json({
            reply: getAIResponse(question.trim(), {
                menu,
                orders,
                dietary,
                isLoggedIn: Boolean(userId),
            }),
        });
    } catch (error) {
        console.error("Assistant error:", error.message);

        res.status(500).json({
            message: "The assistant is unavailable right now.",
        });
    }
}
