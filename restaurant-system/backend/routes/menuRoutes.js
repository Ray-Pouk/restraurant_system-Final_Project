
import express from "express";

import {
  getMenu,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
} from "../controllers/menuController.js";

import {
  authenticateUser,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public menu routes
router.get("/", getMenu);
router.get("/:id", getMenuItem);

// Admin menu routes
router.post("/", authenticateUser, adminOnly, createMenuItem);
router.put("/:id", authenticateUser, adminOnly, updateMenuItem);
router.delete("/:id", authenticateUser, adminOnly, deleteMenuItem);

export default router;
