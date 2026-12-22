import express from "express";
import { subjectRepository } from "../repositories/SubjectRepository.js";

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const subjects = await subjectRepository.findAll();
    res.json(subjects);
  } catch (error) {
    next(error);
  }
});

export default router;
