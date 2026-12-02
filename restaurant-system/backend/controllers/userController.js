
import db from "../config/db.js";
import bcrypt from "bcryptjs";

// Register a new customer
export async function registerUser(req, res) {
    try {
        const { full_name, email, password, phone } = req.body;

        // Check required fields
        if (!full_name || !email || !password) {
            return res.status(400).json({
                message: "Name, email, and password are required.",
            });
        }

        // Check password length
        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters.",
            });
        }

        // Clean up email
        const cleanEmail = email.trim().toLowerCase();

        // Check existing account
        const [existingUsers] = await db.query(
            "SELECT user_id FROM users WHERE email = ?",
            [cleanEmail]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                message: "An account with this email already exists.",
            });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Save customer account
        const [result] = await db.query(
            `INSERT INTO users (full_name, email, password, phone, role)
             VALUES (?, ?, ?, ?, 'customer')`,
            [
                full_name.trim(),
                cleanEmail,
                hashedPassword,
                phone?.trim() || null,
            ]
        );

        // Send success response
        res.status(201).json({
            message: "Account created successfully!",
            user: {
                id: result.insertId,
                name: full_name.trim(),
                email: cleanEmail,
                phone: phone?.trim() || "",
                role: "customer",
            },
        });

    } catch (error) {
        console.error("Registration error:", error.message);

        res.status(500).json({
            message: "Unable to create account.",
        });
    }
}


// Log in an existing customer
export async function loginUser(req, res) {
    try {
        const { email, password } = req.body;

        // Check required fields
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required.",
            });
        }

        // Clean up email
        const cleanEmail = email.trim().toLowerCase();

        // Find customer account
        const [users] = await db.query(
            "SELECT * FROM users WHERE email = ?",
            [cleanEmail]
        );

        // Check account exists
        if (users.length === 0) {
            return res.status(401).json({
                message: "Incorrect email or password.",
            });
        }

        const user = users[0];

        // Compare submitted password
        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Incorrect email or password.",
            });
        }

        // Create login session
        req.session.userId = user.user_id;

        // Send account information
        res.json({
            message: "Login successful!",
            user: {
                id: user.user_id,
                name: user.full_name,
                email: user.email,
                phone: user.phone,
                role: user.role,
            },
        });

    } catch (error) {
        console.error("Login error:", error.message);

        res.status(500).json({
            message: "Unable to log in.",
        });
    }
}


 // Log out customer
export function logoutUser(req, res) {
    req.session.destroy((error) => {
        if (error) {
            console.error("Logout error:", error.message);

            return res.status(500).json({
                message: "Unable to log out.",
            });
        }

        // Clear session cookie
        res.clearCookie("restaurant_session");

        res.json({
            message: "Logout successful!",
        });
    });
}

