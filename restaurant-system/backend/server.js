
// Import packages
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import db from "./config/db.js";
import userRoutes from "./routes/userRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import menuRoutes from "./routes/menuRoutes.js";
import assistantRoutes from "./routes/assistantRoutes.js";
import reservationRoutes from "./routes/reservationRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import session from "express-session";
import MySQLStoreFactory from "express-mysql-session";

// Load environment settings
dotenv.config();

// Create MySQL session store
const MySQLStore = MySQLStoreFactory(session);

// Share the database pool, so both use the same connection settings
const sessionStore = new MySQLStore({ createDatabaseTable: true }, db);

// Create Express application
const app = express();

// Set up middleware
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true,
}));

app.use(express.json());

// Configure login sessions
app.use(session({
    key: "restaurant_session",
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000,
    },
}));

app.use("/api/users", userRoutes);

app.use("/api/orders", orderRoutes);

app.use("/api/menu", menuRoutes);

app.use("/api/assistant", assistantRoutes);

app.use("/api/reservations", reservationRoutes);

app.use("/api/feedback", feedbackRoutes);

app.use("/api/analytics", analyticsRoutes);

// Test API route
app.get("/", (req, res) => {
    res.send("Restaurant API is running!");
});

// Test database route
app.get("/api/health", async (req, res) => {
    try {
        const [result] = await db.query("SELECT DATABASE() AS database_name");

        res.json({
            message: "Database connected successfully!",
            database: result[0].database_name,
        });
    } catch (error) {
        console.error("Database error:", error.message);

        res.status(500).json({
            message: "Database connection failed.",
        });
    }
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, async (listenError) => {
    // Express 5 reports startup problems, such as a busy port, here
    if (listenError) {
        console.error(`Could not start on port ${PORT}:`, listenError.message);
        process.exit(1);
    }

    console.log(`Server running on port ${PORT}`);

    try {
        const connection = await db.getConnection();

        console.log("MySQL connected successfully!");

        connection.release();
    } catch (error) {
        console.error("MySQL connection failed:", error.message);
    }
});
