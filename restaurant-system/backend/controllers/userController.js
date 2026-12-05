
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

        // Log the new customer in right away
        req.session.userId = result.insertId;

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
// Get logged-in customer
export function getCurrentUser(req, res) {
    const defaultPreferences = {
        dietary: "None",
        favoriteCategory: "All",
    };

    // Read saved preferences
    const saved = req.user.preferences;

    const preferences =
        typeof saved === "string"
            ? JSON.parse(saved)
            : saved || defaultPreferences;

    res.json({
        message: "User retrieved successfully!",
        user: {
            id: req.user.user_id,
            name: req.user.full_name,
            email: req.user.email,
            phone: req.user.phone,
            role: req.user.role,
            preferences,
        },
    });
}

 // Update customer profile
export async function updateUserProfile(req, res) {
    try {
        const { full_name, phone } = req.body;

        // Check required name
        if (!full_name || !full_name.trim()) {
            return res.status(400).json({
                message: "Name is required.",
            });
        }

        // Update customer details
        await db.query(
            `UPDATE users
             SET full_name = ?, phone = ?
             WHERE user_id = ?`,
            [
                full_name.trim(),
                phone?.trim() || null,
                req.user.user_id,
            ]
        );

        // Send updated information
        res.json({
            message: "Profile updated successfully!",
            user: {
                id: req.user.user_id,
                name: full_name.trim(),
                email: req.user.email,
                phone: phone?.trim() || "",
                role: req.user.role,
            },
        });

    } catch (error) {
        console.error("Profile update error:", error.message);

        res.status(500).json({
            message: "Unable to update profile.",
        });
    }
}


// Get customer preferences
export async function getUserPreferences(req, res) {
    try {
        const [users] = await db.query(
            "SELECT preferences FROM users WHERE user_id = ?",
            [req.user.user_id]
        );

        // Set default preferences
        const defaultPreferences = {
            dietary: "None",
            favoriteCategory: "All",
        };

        const saved = users[0]?.preferences;

        // Read saved preferences
        const preferences =
            typeof saved === "string"
                ? JSON.parse(saved)
                : saved || defaultPreferences;

        res.json({
            message: "Preferences retrieved successfully!",
            preferences,
        });

    } catch (error) {
        console.error("Preferences error:", error.message);

        res.status(500).json({
            message: "Unable to retrieve preferences.",
        });
    }
}

// Update customer preferences
export async function updateUserPreferences(req, res) {
    try {
        const { dietary, favoriteCategory } = req.body;

        // Allowed dietary options
        const validDietary = [
            "None",
            "Vegetarian",
            "Vegan",
            "Gluten-Free",
        ];

        // Allowed menu categories
        const validCategories = [
            "All",
            "Starters",
            "Mains",
            "Desserts",
            "Beverages",
        ];

        // Check preference values
        if (
            !validDietary.includes(dietary) ||
            !validCategories.includes(favoriteCategory)
        ) {
            return res.status(400).json({
                message: "Invalid preferences.",
            });
        }

        // Save preferences
        await db.query(
            `UPDATE users
             SET preferences = ?
             WHERE user_id = ?`,
            [
                JSON.stringify({
                    dietary,
                    favoriteCategory,
                }),
                req.user.user_id,
            ]
        );

        res.json({
            message: "Preferences saved successfully!",
            preferences: {
                dietary,
                favoriteCategory,
            },
        });

    } catch (error) {
        console.error("Preferences update error:", error.message);

        res.status(500).json({
            message: "Unable to save preferences.",
        });
    }
}

