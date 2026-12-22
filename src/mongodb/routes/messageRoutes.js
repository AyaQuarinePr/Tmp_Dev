import express from "express";
import { authenticate } from "../../auth/authenticate.js";
import { findAll } from "../controllers/messageController.js";

const router = express.Router();

router.get("/", authenticate, findAll);

export default router;
