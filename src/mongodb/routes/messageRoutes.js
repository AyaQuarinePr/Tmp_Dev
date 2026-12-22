import express from "express";
import { findAll } from "../controllers/messageController.js";

const router = express.Router();

router.get("/", findAll);

export default router;
