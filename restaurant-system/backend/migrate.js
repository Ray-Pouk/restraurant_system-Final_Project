import db from "./config/db.js";

// Columns added after the original database dump. Safe to run more than once.
const columns = [
    ["users", "preferences", "JSON NULL"],
    ["menu_items", "is_special", "TINYINT(1) NOT NULL DEFAULT 0"],
    ["menu_items", "is_popular", "TINYINT(1) NOT NULL DEFAULT 0"],
    ["reservations", "guest_name", "VARCHAR(100) NULL"],
];

async function migrate() {
    try {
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
    } catch (error) {
        console.error("Migration error:", error.message);
        process.exitCode = 1;
    } finally {
        await db.end();
    }
}

migrate();
