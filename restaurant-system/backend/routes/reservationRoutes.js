import express from "express";

import {
    getReservations,
    createReservation,
    updateReservation,
    cancelReservation,
    confirmReservation,
} from "../controllers/reservationController.js";

import { authenticateUser, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Every reservation route requires a login
router.use(authenticateUser);

router.get("/", getReservations);
router.post("/", createReservation);
router.put("/:id", updateReservation);
router.patch("/:id/cancel", cancelReservation);
router.patch("/:id/confirm", adminOnly, confirmReservation);

export default router;
