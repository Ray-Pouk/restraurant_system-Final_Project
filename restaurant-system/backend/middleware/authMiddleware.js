
import db from "../config/db.js";

// Check customer login
export async function authenticateUser(req, res, next) {
    try {
        // Check active session
        if (!req.session.userId) {
            return res.status(401).json({
                message: "Please log in first.",
            });
        }

        // Find logged-in user
        const [users] = await db.query(
            "SELECT user_id, full_name, email, phone, role, preferences FROM users WHERE user_id = ?",
            [req.session.userId]
        );

        // Check account exists
        if (users.length === 0) {
            return res.status(401).json({
                message: "User account not found.",
            });
        }

        // Attach user information
        req.user = users[0];

        next();

    } catch (error) {
        console.error("Authentication error:", error.message);

        res.status(500).json({
            message: "Authentication failed.",
        });
    }
}

// Check administrator access
export function adminOnly(req, res, next) {
    if (req.user.role !== "admin") {
        return res.status(403).json({
            message: "Administrator access required.",
        });
    }

    next();
}
