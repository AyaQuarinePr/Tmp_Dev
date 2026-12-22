import { subjectService } from "../services/SubjectService.js";

// Le controller lit la requête HTTP et appelle le service.
export async function findAll(req, res, next) {
  try {
    const subjects = await subjectService.findAll();
    res.json(subjects);
  } catch (error) {
    next(error);
  }
}
