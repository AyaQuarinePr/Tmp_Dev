import teachersData from "./teachers.json" with { type: "json" };
import { Teacher } from "../models/Teacher.js";

// Transformation des données JSON en objets Teacher.
export const initialTeachers = teachersData.map(
  ({ id, nom, prenom, email, bureau, telephone }) =>
    new Teacher(id, nom, prenom, email, bureau, telephone),
);
