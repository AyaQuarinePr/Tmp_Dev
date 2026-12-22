import express from "express";
import { checkAuth, checkRole } from "../../auth/authMiddleware.js";
import {
  create,
  deleteTeacher,
  findAll,
  findById,
  update,
} from "../controllers/teacherController.js";

const router = express.Router();

router.get("/", findAll);
router.get("/:id", findById);
router.post("/", checkAuth, create);
router.put("/:id", checkAuth, update);
router.delete("/:id", checkAuth, checkRole("ADMIN"), deleteTeacher);

export default router;
