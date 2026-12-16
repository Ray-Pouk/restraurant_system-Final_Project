import express from "express";
import { askAssistant } from "../controllers/assistantController.js";

const router = express.Router();

// Ask the restaurant assistant
router.post("/", askAssistant);

export default router;
