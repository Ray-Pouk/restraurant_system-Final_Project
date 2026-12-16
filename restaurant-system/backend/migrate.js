import db from "./config/db.js";
import { findFreeTable, withBookingLock } from "./services/tableService.js";

// Columns added after the original database dump. Safe to run more than once.
const columns = [
    ["users", "preferences", "JSON NULL"],
    ["menu_items", "is_special", "TINYINT(1) NOT NULL DEFAULT 0"],
    ["menu_items", "is_popular", "TINYINT(1) NOT NULL DEFAULT 0"],
    ["reservations", "guest_name", "VARCHAR(100) NULL"],
    ["reservations", "table_id", "INT NULL"],
    ["menu_items", "is_deleted", "TINYINT(1) NOT NULL DEFAULT 0"],
];

// Starting floor plan: [table number, seats]
const tables = [
    [1, 2], [2, 2], [3, 2], [4, 2],
    [5, 4], [6, 4], [7, 4], [8, 4],
    [9, 6], [10, 6],
    [11, 10],
    [12, 20],
];

async function createTables() {
    await db.query(
        `CREATE TABLE IF NOT EXISTS restaurant_tables (
             table_id INT AUTO_INCREMENT PRIMARY KEY,
             table_number INT NOT NULL UNIQUE,
             seats INT NOT NULL CHECK (seats > 0)
         )`
    );

    // Adds any missing table and leaves existing ones unchanged
    await db.query(
        "INSERT IGNORE INTO restaurant_tables (table_number, seats) VALUES ?",
        [tables]
    );
    console.log("Restaurant tables are ready.");
}

// Customer ratings, one per order
async function createFeedbackTable() {
    await db.query(
        `CREATE TABLE IF NOT EXISTS feedback (
             feedback_id INT NOT NULL AUTO_INCREMENT,
             order_id INT NOT NULL,
             rating TINYINT UNSIGNED NOT NULL,
             comment TEXT DEFAULT NULL,
             created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
             PRIMARY KEY (feedback_id),
             UNIQUE KEY unique_order_feedback (order_id),
             CONSTRAINT feedback_order_fk FOREIGN KEY (order_id)
                 REFERENCES orders (order_id) ON DELETE CASCADE,
             CONSTRAINT feedback_rating_check CHECK (rating BETWEEN 1 AND 5)
         ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`
    );
    console.log("Feedback table is ready.");
}

// Give upcoming bookings made before this change a table
async function assignTables() {
    const [bookings] = await db.query(
        `SELECT reservation_id AS id, guests,
                DATE_FORMAT(reservation_date, '%Y-%m-%d') AS date,
                TIME_FORMAT(reservation_time, '%H:%i') AS time
         FROM reservations
         WHERE table_id IS NULL AND status <> 'Cancelled'
         AND reservation_date >= CURDATE()
         ORDER BY status = 'Confirmed' DESC, created_at, reservation_id`
    );

    for (const booking of bookings) {
        const tableId = await withBookingLock(async (connection) => {
            const free = await findFreeTable(connection, booking, booking.id);

            if (free) {
                await connection.query(
                    "UPDATE reservations SET table_id = ? WHERE reservation_id = ?",
                    [free, booking.id]
                );
            }

            return free;
        });

        console.log(
            tableId
                ? `Assigned a table to reservation ${booking.id}.`
                : `No free table for reservation ${booking.id}. Please review it.`
        );
    }
}

async function migrate() {
    try {
        await createTables();
        await createFeedbackTable();

        for (const [table, column, definition] of columns) {
            const [found] = await db.query(
                `SELECT 1 FROM information_schema.columns
                 WHERE table_schema = DATABASE()
                 AND table_name = ? AND column_name = ?`,
                [table, column]
            );

            if (found.length > 0) {
                console.log(`${table}.${column} already exists.`);
                continue;
            }

            await db.query(
                `ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`
            );
            console.log(`Added ${table}.${column}.`);
        }

        await assignTables();
    } catch (error) {
        console.error("Migration error:", error.message);
        process.exitCode = 1;
    } finally {
        await db.end();
    }
}

migrate();
