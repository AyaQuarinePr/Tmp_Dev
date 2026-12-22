import { messageService } from "../services/MessageService.js";

// Le controller lit la requête HTTP et appelle le service.
export async function findAll(req, res, next) {
  try {
    const messages = await messageService.findAll();
    res.json(messages);
  } catch (error) {
    next(error);
  }
}
