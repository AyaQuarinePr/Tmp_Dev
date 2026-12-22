import express from "express";
import { login, logout, status } from "./authController.js";
import { checkAuth } from "./authMiddleware.js";

const router = express.Router();

router.post("/login", login);
router.get("/status", status);
router.post("/logout", checkAuth, logout);

export default router;
