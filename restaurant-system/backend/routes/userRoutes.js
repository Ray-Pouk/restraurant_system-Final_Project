import express from "express";
import {
    registerUser,
    loginUser,
    logoutUser,
} from "../controllers/userController.js";;

// Create user router
const router = express.Router();

// Register customer
router.post("/register", registerUser);

// Log in customer
router.post("/login", loginUser);

// Log out customer
router.post("/logout", logoutUser);

export default router;
