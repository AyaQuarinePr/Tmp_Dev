import { messageService } from "../services/MessageService.js";

export async function findAll(req, res, next) {
  try {
    const messages = await messageService.findAll();
    res.json(messages);
  } catch (error) {
    next(error);
  }
}
