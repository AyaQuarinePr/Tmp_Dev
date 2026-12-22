import { subjectService } from "../services/SubjectService.js";

export async function findAll(req, res, next) {
  try {
    const subjects = await subjectService.findAll();
    res.json(subjects);
  } catch (error) {
    next(error);
  }
}
