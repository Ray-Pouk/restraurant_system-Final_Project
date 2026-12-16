
import express from "express";
import {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser,
    updateUserProfile,
    getUserPreferences,
    updateUserPreferences,
} from "../controllers/userController.js";

import { authenticateUser } from "../middleware/authMiddleware.js";

// Create user router
const router = express.Router();

// Register customer
router.post("/register", registerUser);

// Log in customer
router.post("/login", loginUser);

// Log out customer
router.post("/logout", logoutUser);

// Get logged-in customer
router.get("/me", authenticateUser, getCurrentUser);

// Update customer profile
router.put("/profile", authenticateUser, updateUserProfile);

// Get customer preferences
router.get("/preferences", authenticateUser, getUserPreferences);

// Update customer preferences
router.put(
    "/preferences",
    authenticateUser,
    updateUserPreferences
);

export default router;
