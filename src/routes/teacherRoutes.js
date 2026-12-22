import express from "express";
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
router.post("/", create);
router.put("/:id", update);
router.delete("/:id", deleteTeacher);

export default router;
