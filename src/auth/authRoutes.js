import express from "express";
import { authenticate } from "./authenticate.js";
import { authorize } from "./authorize.js";
import { adminOnly, login, logout, profile, status, userOnly } from "./authController.js";

const router = express.Router();

router.post("/login", login);
router.get("/status", status);
router.get("/profile", authenticate, profile);
router.get("/admin", authenticate, authorize("ADMIN"), adminOnly);
router.get("/user", authenticate, authorize("USER"), userOnly);
router.post("/logout", authenticate, logout);

export default router;
