import express from "express";
import { authenticate } from "../../auth/authenticate.js";
import { authorize } from "../../auth/authorize.js";
import {
  create,
  deleteTeacher,
  findAll,
  findById,
  update,
} from "../controllers/teacherController.js";

const router = express.Router();

router.get("/", authenticate, findAll);
router.get("/:id", authenticate, findById);
router.post("/", authenticate, authorize("ADMIN"), create);
router.put("/:id", authenticate, authorize("ADMIN"), update);
router.delete("/:id", authenticate, authorize("ADMIN"), deleteTeacher);

export default router;
