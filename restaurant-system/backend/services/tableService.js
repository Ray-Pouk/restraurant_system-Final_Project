import db from "../config/db.js";

// Each booking keeps its table for this long
export const BOOKING_MINUTES = 120;

// Run one booking change at a time, so two customers cannot grab the same table
export async function withBookingLock(work) {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Other bookings wait here until this transaction ends
        await connection.query(
            "SELECT table_id FROM restaurant_tables FOR UPDATE"
        );

        const result = await work(connection);

        await connection.commit();

        return result;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

// Find the smallest table that fits the party and is free at that time.
// Pass the reservation's own ID when editing, so it does not block itself.
export async function findFreeTable(
    connection,
    { date, time, guests },
    reservationId = 0
) {
    const [tables] = await connection.query(
        `SELECT t.table_id
         FROM restaurant_tables t
         WHERE t.seats >= ?
         AND NOT EXISTS (
             SELECT 1 FROM reservations r
             WHERE r.table_id = t.table_id
             AND r.reservation_id <> ?
             AND r.status <> 'Cancelled'
             AND r.reservation_date = ?
             AND ABS(TIME_TO_SEC(r.reservation_time) - TIME_TO_SEC(?)) < ?
         )
         ORDER BY t.seats, t.table_number
         LIMIT 1`,
        [guests, reservationId, date, time, BOOKING_MINUTES * 60]
    );

    return tables[0]?.table_id ?? null;
}
