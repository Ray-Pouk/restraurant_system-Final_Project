import db from "../config/db.js";

const OPEN_TIME = "11:00";
const CLOSE_TIME = "22:00";
const MAX_GUESTS = 20;
const TYPES = ["Regular", "Birthday", "Corporate"];

// Columns renamed to match what the frontend uses
const SELECT_RESERVATIONS = `
    SELECT
        r.reservation_id AS id,
        r.user_id AS userId,
        COALESCE(r.guest_name, u.full_name) AS name,
        DATE_FORMAT(r.reservation_date, '%Y-%m-%d') AS date,
        TIME_FORMAT(r.reservation_time, '%H:%i') AS time,
        r.guests,
        r.reservation_type AS eventType,
        COALESCE(r.special_requests, '') AS requirements,
        r.status
    FROM reservations r
    JOIN users u ON r.user_id = u.user_id`;

// Return an error message, or null if the booking details are valid
function validate({ name, date, time, guests, eventType, requirements }) {
    if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
        return "Please enter a name (100 characters or fewer).";
    }

    if (
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        Number.isNaN(Date.parse(date)) ||
        new Date(date).toISOString().slice(0, 10) !== date
    ) {
        return "Please choose a valid date.";
    }

    if (!/^\d{2}:\d{2}$/.test(time) || time < OPEN_TIME || time > CLOSE_TIME) {
        return `We take reservations between ${OPEN_TIME} and ${CLOSE_TIME}.`;
    }

    const now = new Date();
    const today = now.toLocaleDateString("en-CA");
    const nowTime = now.toTimeString().slice(0, 5);

    if (date < today || (date === today && time <= nowTime)) {
        return "Please choose a future date and time.";
    }

    if (!Number.isInteger(guests) || guests < 1 || guests > MAX_GUESTS) {
        return `Number of guests must be between 1 and ${MAX_GUESTS}.`;
    }

    if (!TYPES.includes(eventType)) {
        return "Invalid reservation type.";
    }

    if (requirements != null && typeof requirements !== "string") {
        return "Invalid special requirements.";
    }

    return null;
}

// Values in the order used by the INSERT and UPDATE queries
function toColumns({ name, date, time, guests, eventType, requirements }) {
    return [
        name.trim(),
        date,
        time,
        guests,
        eventType,
        requirements?.trim() || null,
    ];
}

async function findReservation(id) {
    const [rows] = await db.query(
        `${SELECT_RESERVATIONS} WHERE r.reservation_id = ?`,
        [id]
    );

    return rows[0];
}

// Customers get their own reservations, administrators get all of them
export async function getReservations(req, res) {
    try {
        const isAdmin = req.user.role === "admin";

        const [reservations] = await db.query(
            `${SELECT_RESERVATIONS}
             ${isAdmin ? "" : "WHERE r.user_id = ?"}
             ORDER BY r.reservation_date, r.reservation_time`,
            isAdmin ? [] : [req.user.user_id]
        );

        res.json(reservations);
    } catch (error) {
        console.error("Get reservations error:", error);

        res.status(500).json({
            message: "Failed to retrieve reservations.",
        });
    }
}

// Save a new reservation
export async function createReservation(req, res) {
    try {
        const details = req.body ?? {};
        const problem = validate(details);

        if (problem) {
            return res.status(400).json({ message: problem });
        }

        const [result] = await db.query(
            `INSERT INTO reservations
             (guest_name, reservation_date, reservation_time, guests,
              reservation_type, special_requests, user_id)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [...toColumns(details), req.user.user_id]
        );

        res.status(201).json(await findReservation(result.insertId));
    } catch (error) {
        console.error("Create reservation error:", error);

        res.status(500).json({
            message: "Failed to save reservation.",
        });
    }
}

// Edit one of the logged-in customer's reservations
export async function updateReservation(req, res) {
    try {
        const details = req.body ?? {};
        const problem = validate(details);

        if (problem) {
            return res.status(400).json({ message: problem });
        }

        // An edited booking needs to be approved again
        const [result] = await db.query(
            `UPDATE reservations
             SET guest_name = ?, reservation_date = ?, reservation_time = ?,
                 guests = ?, reservation_type = ?, special_requests = ?,
                 status = 'Pending'
             WHERE reservation_id = ? AND user_id = ?
             AND status <> 'Cancelled'`,
            [...toColumns(details), req.params.id, req.user.user_id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Reservation not found or already cancelled.",
            });
        }

        res.json(await findReservation(req.params.id));
    } catch (error) {
        console.error("Update reservation error:", error);

        res.status(500).json({
            message: "Failed to update reservation.",
        });
    }
}

// Cancel a reservation (its owner or an administrator)
export async function cancelReservation(req, res) {
    try {
        const isAdmin = req.user.role === "admin";

        const [result] = await db.query(
            `UPDATE reservations SET status = 'Cancelled'
             WHERE reservation_id = ? ${isAdmin ? "" : "AND user_id = ?"}`,
            isAdmin ? [req.params.id] : [req.params.id, req.user.user_id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Reservation not found.",
            });
        }

        res.json(await findReservation(req.params.id));
    } catch (error) {
        console.error("Cancel reservation error:", error);

        res.status(500).json({
            message: "Failed to cancel reservation.",
        });
    }
}

// Approve a pending reservation (administrators only)
export async function confirmReservation(req, res) {
    try {
        const [result] = await db.query(
            `UPDATE reservations SET status = 'Confirmed'
             WHERE reservation_id = ? AND status = 'Pending'`,
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "No pending reservation found.",
            });
        }

        res.json(await findReservation(req.params.id));
    } catch (error) {
        console.error("Confirm reservation error:", error);

        res.status(500).json({
            message: "Failed to approve reservation.",
        });
    }
}
