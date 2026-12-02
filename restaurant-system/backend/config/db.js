
import mysql from "mysql2/promise";
import dotenv from "dotenv";

// Load environment settings
dotenv.config();

// Create database connection pool
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
});

// Export database connection
export default db;
