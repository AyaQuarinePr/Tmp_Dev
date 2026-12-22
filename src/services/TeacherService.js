import { teacherRepository } from "../repositories/TeacherRepository.js";

const requiredFields = ["nom", "prenom", "email", "bureau"];
const allowedFields = ["nom", "prenom", "email", "bureau", "telephone"];

// Intermédiaire entre les routes et le repository.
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

    // MySQL génère l'identifiant. Le téléphone absent reste "Non renseigné".
    return this.repository.create({
      nom: data.nom.trim(),
      prenom: data.prenom.trim(),
      email: data.email.trim(),
      bureau: data.bureau.trim(),
      telephone: data.telephone === undefined ? "Non renseigné" : data.telephone,
    });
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
    return this.repository.count();
  }

  isFilledString(value) {
    return typeof value === "string" && value.trim() !== "";
  }

  isPlainObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

  isTeacherData(data) {
    if (!this.isPlainObject(data)) {
      return false;
    }

    const hasRequiredFields = requiredFields.every((field) => this.isFilledString(data[field]));
    const hasValidPhone = data.telephone === undefined || typeof data.telephone === "string";

    return hasRequiredFields && hasValidPhone;
  }

  // Garde seulement les champs autorisés. L'id envoyé par le client est ignoré.
  readChanges(data) {
    if (!this.isPlainObject(data)) {
      return null;
    }

    const changes = {};

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        changes[field] = typeof data[field] === "string" ? data[field].trim() : data[field];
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

    return changes;
  }

  invalidData() {
    const error = new Error("Données invalides.");
    error.status = 400;
    return error;
  }
}

export const teacherService = new TeacherService();
