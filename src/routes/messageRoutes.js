import express from "express";
import { messageRepository } from "../repositories/MessageRepository.js";

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const messages = await messageRepository.findAll();
    res.json(messages);
  } catch (error) {
    next(error);
  }
});

export default router;
