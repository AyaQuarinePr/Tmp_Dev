import { teacherRepository } from "../repositories/TeacherRepository.js";

const requiredFields = ["nom", "prenom", "email", "bureau"];
const allowedFields = [
  "nom",
  "prenom",
  "email",
  "bureau",
  "telephone",
  "competences",
  "certifications",
];
const forbiddenFields = ["_id", "id", "__v", "createdAt", "updatedAt"];

// Intermédiaire entre les controllers et le repository MongoDB.
export class TeacherService {
  constructor(repository = teacherRepository) {
    this.repository = repository;
  }

  async findAll(filters) {
    return this.repository.search(filters);
  }

  async findById(id) {
    return this.repository.findById(id);
  }

  async create(data) {
    if (!this.isTeacherData(data)) {
      throw this.invalidData();
    }

    return this.repository.create(this.readCreateData(data));
  }

  async update(id, data) {
    const changes = this.readChanges(data);

    if (!changes) {
      throw this.invalidData();
    }

    const teacher = await this.repository.findById(id);

    if (!teacher) {
      return null;
    }

    return this.repository.update(id, changes);
  }

  async delete(id) {
    const teacher = await this.repository.findById(id);

    if (!teacher) {
      return null;
    }

    return this.repository.delete(id);
  }

  async count() {
    return this.repository.countTeachers();
  }

  isFilledString(value) {
    return typeof value === "string" && value.trim() !== "";
  }

  isPlainObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

  // Refuse les opérateurs MongoDB et les clés techniques envoyés par le client.
  hasForbiddenContent(value) {
    if (Array.isArray(value)) {
      return value.some((item) => this.hasForbiddenContent(item));
    }

    if (!this.isPlainObject(value)) {
      return false;
    }

    return Object.keys(value).some((key) => {
      return (
        key.startsWith("$") ||
        key.includes(".") ||
        forbiddenFields.includes(key) ||
        this.hasForbiddenContent(value[key])
      );
    });
  }

  isCompetences(value) {
    return (
      value === undefined ||
      (Array.isArray(value) && value.every((item) => this.isFilledString(item)))
    );
  }

  isCertifications(value) {
    return (
      value === undefined ||
      (Array.isArray(value) &&
        value.every(
          (item) => this.isPlainObject(item) && this.isFilledString(item.nom),
        ))
    );
  }

  isTeacherData(data) {
    if (!this.isPlainObject(data) || this.hasForbiddenContent(data)) {
      return false;
    }

    const hasRequiredFields = requiredFields.every((field) =>
      this.isFilledString(data[field]),
    );
    const hasValidPhone =
      data.telephone === undefined || typeof data.telephone === "string";

    return (
      hasRequiredFields &&
      hasValidPhone &&
      this.isCompetences(data.competences) &&
      this.isCertifications(data.certifications)
    );
  }

  readCreateData(data) {
    const teacher = {
      nom: data.nom.trim(),
      prenom: data.prenom.trim(),
      email: data.email.trim(),
      bureau: data.bureau.trim(),
    };

    if (data.telephone !== undefined) {
      teacher.telephone = data.telephone;
    }

    if (data.competences !== undefined) {
      teacher.competences = data.competences.map((item) => item.trim());
    }

    if (data.certifications !== undefined) {
      teacher.certifications = data.certifications.map((item) => ({
        nom: item.nom.trim(),
      }));
    }

    return teacher;
  }

  // Garde seulement les champs autorisés. Les identifiants envoyés sont ignorés.
  readChanges(data) {
    if (!this.isPlainObject(data) || this.hasForbiddenContent(data)) {
      return null;
    }

    const changes = {};

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        changes[field] = data[field];
      }
    }

    if (Object.keys(changes).length === 0) {
      return null;
    }

    for (const field of requiredFields) {
      if (changes[field] !== undefined && !this.isFilledString(changes[field])) {
        return null;
      }
    }

    if (changes.telephone !== undefined && typeof changes.telephone !== "string") {
      return null;
    }

    if (!this.isCompetences(changes.competences)) {
      return null;
    }

    if (!this.isCertifications(changes.certifications)) {
      return null;
    }

    for (const field of ["nom", "prenom", "email", "bureau", "telephone"]) {
      if (typeof changes[field] === "string") {
        changes[field] = changes[field].trim();
      }
    }

    if (changes.competences) {
      changes.competences = changes.competences.map((item) => item.trim());
    }

    if (changes.certifications) {
      changes.certifications = changes.certifications.map((item) => ({
        nom: item.nom.trim(),
      }));
    }

    return changes;
  }

  invalidData() {
    const error = new Error("Données invalides.");
    error.status = 400;
    return error;
  }
}

export const teacherService = new TeacherService();
