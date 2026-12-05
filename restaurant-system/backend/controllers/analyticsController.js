import db from "../config/db.js";
import { GST_RATE } from "../../src/data/pricing.js";

const DAYS = 7;

// Cancelled orders are left out of every sales figure
const NOT_CANCELLED = "o.status <> 'Cancelled'";

// Summarize orders, popular items and feedback (administrators only)
export async function getAnalytics(req, res) {
    try {
        const [[totals], [days], [popularItems], [ratings], [recent]] =
            await Promise.all([
                // All-time order count and revenue, with GST rounded per order
                db.query(
                    `SELECT
                        COUNT(*) AS orders,
                        COALESCE(SUM(order_total), 0) AS revenue
                     FROM (
                        SELECT ROUND(
                            COALESCE(SUM(oi.quantity * oi.item_price), 0) * ?, 2
                        ) AS order_total
                        FROM orders o
                        LEFT JOIN order_items oi ON oi.order_id = o.order_id
                        WHERE ${NOT_CANCELLED}
                        GROUP BY o.order_id
                     ) AS per_order`,
                    [1 + GST_RATE]
                ),

                // The last 7 days, including days with no orders
                db.query(
                    `WITH RECURSIVE days (day, age) AS (
                        SELECT CURDATE(), 0
                        UNION ALL
                        SELECT day - INTERVAL 1 DAY, age + 1
                        FROM days WHERE age < ?
                     )
                     SELECT
                        DATE_FORMAT(d.day, '%Y-%m-%d') AS date,
                        DATE_FORMAT(d.day, '%a %b %d') AS label,
                        COUNT(o.order_id) AS orders
                     FROM days d
                     LEFT JOIN orders o
                        ON DATE(o.created_at) = d.day AND ${NOT_CANCELLED}
                     GROUP BY d.day
                     ORDER BY d.day`,
                    [DAYS - 1]
                ),

                // Top 5 items by quantity ordered
                db.query(
                    `SELECT mi.name, SUM(oi.quantity) AS quantity
                     FROM order_items oi
                     JOIN orders o ON o.order_id = oi.order_id
                     JOIN menu_items mi ON mi.item_id = oi.item_id
                     WHERE ${NOT_CANCELLED}
                     GROUP BY mi.item_id, mi.name
                     ORDER BY quantity DESC, mi.name
                     LIMIT 5`
                ),

                // Feedback summary
                db.query(
                    `SELECT
                        COUNT(*) AS total,
                        COALESCE(AVG(rating), 0) AS average,
                        COALESCE(SUM(rating >= 4), 0) AS positive,
                        COALESCE(SUM(rating = 3), 0) AS neutral,
                        COALESCE(SUM(rating <= 2), 0) AS negative
                     FROM feedback`
                ),

                // Newest 5 reviews
                db.query(
                    `SELECT
                        f.feedback_id AS id,
                        f.order_id AS orderId,
                        f.rating,
                        f.comment,
                        u.full_name AS customerName
                     FROM feedback f
                     JOIN orders o ON o.order_id = f.order_id
                     JOIN users u ON u.user_id = o.user_id
                     ORDER BY f.created_at DESC, f.feedback_id DESC
                     LIMIT 5`
                ),
            ]);

        // MySQL returns sums and averages as text, so convert them to numbers
        const daily = days.map((day) => ({ ...day, orders: Number(day.orders) }));
        const summary = ratings[0];

        res.json({
            totalOrders: Number(totals[0].orders),
            weekOrders: daily.reduce((sum, day) => sum + day.orders, 0),
            revenue: Number(totals[0].revenue),
            days: daily,
            popularItems: popularItems.map((item) => ({
                name: item.name,
                quantity: Number(item.quantity),
            })),
            feedback: {
                total: Number(summary.total),
                average: Number(summary.average),
                positive: Number(summary.positive),
                neutral: Number(summary.neutral),
                negative: Number(summary.negative),
                recent,
            },
        });
    } catch (error) {
        console.error("Analytics error:", error);

        res.status(500).json({
            message: "Failed to load analytics.",
        });
    }
}
