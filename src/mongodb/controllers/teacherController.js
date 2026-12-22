import mongoose from "mongoose";
import { teacherService } from "../services/TeacherService.js";

// Le controller lit la requête HTTP et appelle le service.
export async function findAll(req, res, next) {
  const nom = req.query.nom;
  const bureau = req.query.bureau;
  const sort = req.query.sort;

  if (
    (nom !== undefined && typeof nom !== "string") ||
    (bureau !== undefined && typeof bureau !== "string") ||
    (sort !== undefined && sort !== "nom")
  ) {
    return res.status(400).json({ message: "Paramètres invalides." });
  }

  try {
    const teachers = await teacherService.findAll({ nom, bureau, sort });
    res.json(teachers);
  } catch (error) {
    next(error);
  }
}

export async function findById(req, res, next) {
  const id = readTeacherId(req.params.id);

  if (id === null) {
    return res.status(400).json({ message: "Identifiant invalide." });
  }

  try {
    const teacher = await teacherService.findById(id);

    if (!teacher) {
      return res.status(404).json({ message: "Enseignant introuvable." });
    }

    res.json(teacher);
  } catch (error) {
    next(error);
  }
}

export async function create(req, res, next) {
  try {
    const teacher = await teacherService.create(req.body);
    res.status(201).json(teacher);
  } catch (error) {
    next(error);
  }
}

export async function update(req, res, next) {
  const id = readTeacherId(req.params.id);

  if (id === null) {
    return res.status(400).json({ message: "Identifiant invalide." });
  }

  try {
    const teacher = await teacherService.update(id, req.body);

    if (!teacher) {
      return res.status(404).json({ message: "Enseignant introuvable." });
    }

    res.json(teacher);
  } catch (error) {
    next(error);
  }
}

export async function deleteTeacher(req, res, next) {
  const id = readTeacherId(req.params.id);

  if (id === null) {
    return res.status(400).json({ message: "Identifiant invalide." });
  }

  try {
    const teacher = await teacherService.delete(id);

    if (!teacher) {
      return res.status(404).json({ message: "Enseignant introuvable." });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

function readTeacherId(value) {
  if (!mongoose.isObjectIdOrHexString(value)) {
    return null;
  }

  return value;
}
