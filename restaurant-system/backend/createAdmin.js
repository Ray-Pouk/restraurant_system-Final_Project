import db from "./config/db.js";
import bcrypt from "bcryptjs";

// Admin account details
const name = "Restaurant Administrator";
const email = "admin@restaurant.com";
const password = "admin123";

async function createAdmin() {
    try {
        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Check existing account
        const [users] = await db.query(
            "SELECT user_id FROM users WHERE email = ?",
            [email]
        );

        if (users.length > 0) {
            // Upgrade existing account
            await db.query(
                `UPDATE users
                 SET full_name = ?, password = ?, role = 'admin'
                 WHERE email = ?`,
                [name, hashedPassword, email]
            );
        } else {
            // Create admin account
            await db.query(
                `INSERT INTO users
                 (full_name, email, password, role)
                 VALUES (?, ?, ?, 'admin')`,
                [name, email, hashedPassword]
            );
        }

        console.log("Admin account created successfully!");

    } catch (error) {
        console.error("Admin creation error:", error.message);

    } finally {
        await db.end();
    }
}

createAdmin();