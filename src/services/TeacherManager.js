import { Teacher } from "../models/Teacher.js";

// Gestion des enseignants stockés en mémoire.
export class TeacherManager {
  constructor() {
    this.teachers = [];
  }

  // Opérations principales
  findAll() {
    return [...this.teachers];
  }

  findById(id) {
    return this.teachers.find((teacher) => teacher.id === id) ?? null;
  }

  create(teacher) {
    this.validateTeacher(teacher);

    if (this.exists(teacher.id)) {
      throw new Error(`L'identifiant ${teacher.id} est déjà utilisé.`);
    }

    this.teachers = [...this.teachers, teacher];
    return teacher;
  }

  update(id, newValues) {
    return this.updateTeacher(id, newValues);
  }

  updateTeacher(id, newValues) {
    const teacherIndex = this.teachers.findIndex(
      (teacher) => teacher.id === id,
    );

    if (teacherIndex === -1) {
      return null;
    }

    const currentTeacher = this.teachers[teacherIndex];
    const mergedData = this.mergeTeacherData(currentTeacher, newValues);
    const updatedTeacher = this.createTeacherFromData(mergedData);

    this.validateTeacher(updatedTeacher);
    this.teachers = this.teachers.map((teacher) =>
      teacher.id === id ? updatedTeacher : teacher,
    );

    return updatedTeacher;
  }

  delete(id) {
    const teacher = this.findById(id);

    if (!teacher) {
      return null;
    }

    this.teachers = this.teachers.filter(
      (currentTeacher) => currentTeacher.id !== id,
    );
    return teacher;
  }

  count() {
    return this.teachers.length;
  }

  exists(id) {
    return this.teachers.some((teacher) => teacher.id === id);
  }

  // Recherches
  findByEmail(email) {
    if (!email) {
      return null;
    }

    const normalizedEmail = email.toLowerCase();
    return (
      this.teachers.find(
        (teacher) => teacher.email.toLowerCase() === normalizedEmail,
      ) ?? null
    );
  }

  findByOffice(bureau) {
    if (!bureau) {
      return [];
    }

    const normalizedOffice = bureau.toLowerCase();
    return this.teachers.filter(
      (teacher) => teacher.bureau.toLowerCase() === normalizedOffice,
    );
  }

  findByName(name) {
    if (!name) {
      return [];
    }

    const normalizedName = name.toLowerCase();
    return this.teachers.filter((teacher) =>
      teacher.nom.toLowerCase().includes(normalizedName),
    );
  }

  findByFirstName(firstName) {
    if (!firstName) {
      return [];
    }

    const normalizedFirstName = firstName.toLowerCase();
    return this.teachers.filter((teacher) =>
      teacher.prenom.toLowerCase().includes(normalizedFirstName),
    );
  }

  findByKeyword(keyword) {
    if (!keyword) {
      return [];
    }

    const normalizedKeyword = keyword.toLowerCase();

    return this.teachers.filter((teacher) =>
      teacher.nom.toLowerCase().includes(normalizedKeyword) ||
      teacher.prenom.toLowerCase().includes(normalizedKeyword) ||
      teacher.email.toLowerCase().includes(normalizedKeyword)
    );
  }

  // Le nom est cherché en partie. Le bureau doit être exactement le même.
  search(criteria = {}) {
    return this.teachers.filter((teacher) =>
      (criteria.nom === undefined ||
        teacher.nom.toLowerCase().includes(criteria.nom.toLowerCase())) &&
      (criteria.bureau === undefined ||
        teacher.bureau.toLowerCase() === criteria.bureau.toLowerCase())
    );
  }

  // Présentation et statistiques
  getAllNames() {
    return this.teachers.map(
      ({ nom, prenom }) => `${nom} ${prenom}`,
    );
  }

  getTeacherSummary(id) {
    const teacher = this.findById(id);

    if (!teacher) {
      return null;
    }

    const { nom, prenom, bureau, telephone = "Non renseigné" } = teacher;
    return { nom, prenom, bureau, telephone };
  }

  // Copies et transformations
  createTeacherCopy(id) {
    const teacher = this.findById(id);
    return teacher ? { ...teacher } : null;
  }

  cloneTeacher(id) {
    return this.createTeacherCopy(id);
  }

  mergeTeacherData(teacher, newValues) {
    return {
      ...teacher,
      ...newValues,
      id: teacher.id,
    };
  }

  sanitizeTeacher(teacher) {
    if (!teacher) {
      return null;
    }

    const { nom, prenom, email, bureau } = teacher;
    return { nom, prenom, email, bureau };
  }

  duplicateTeacher(id) {
    const teacher = this.findById(id);

    if (!teacher) {
      return null;
    }

    const ids = this.teachers.map((currentTeacher) => currentTeacher.id);
    const newId = Math.max(...ids) + 1;
    const copy = {
      ...teacher,
      id: newId,
    };

    return this.create(this.createTeacherFromData(copy));
  }

  teacherPreview(id) {
    const teacher = this.findById(id);

    if (!teacher) {
      return null;
    }

    const { nom, prenom, email, bureau } = teacher;
    return {
      nomComplet: `${nom} ${prenom}`,
      email,
      bureau: bureau ?? "Non défini",
    };
  }

  sortByName() {
    return [...this.teachers].sort((first, second) =>
      first.nom.localeCompare(second.nom, "fr"),
    );
  }

  getUniqueOffices() {
    const offices = this.teachers.map(({ bureau }) => bureau);
    return [...new Set(offices)].sort();
  }

  getOfficeDistribution() {
    return this.teachers.reduce((distribution, { bureau }) => {
      distribution[bureau] = (distribution[bureau] ?? 0) + 1;
      return distribution;
    }, {});
  }

  // Le nom vient du sujet, mais l'affichage reste dans app.js.
  displayStatistics() {
    const statistics = {
      total: this.count(),
      bureaux: this.getUniqueOffices(),
      repartitionBureaux: this.getOfficeDistribution(),
      enseignants: this.getAllNames(),
    };

    return statistics;
  }

  // Import et export
  exportData() {
    return JSON.stringify(this.teachers, null, 2);
  }

  importData(jsonData) {
    let parsedData;

    try {
      parsedData = JSON.parse(jsonData);
    } catch (error) {
      throw new Error(`Les données JSON sont invalides : ${error.message}`);
    }

    if (!Array.isArray(parsedData)) {
      throw new Error("Les données importées doivent être un tableau.");
    }

    this.clear();
    parsedData.forEach((teacherData) => {
      this.create(this.createTeacherFromData(teacherData));
    });

    return this.findAll();
  }

  clear() {
    this.teachers = [];
  }

  reset() {
    this.clear();
  }

  createTeacherFromData(teacherData) {
    const { id, nom, prenom, email, bureau, telephone } = teacherData;
    return new Teacher(id, nom, prenom, email, bureau, telephone);
  }

  validateTeacher(teacher) {
    const requiredProperties = ["id", "nom", "prenom", "email", "bureau"];
    const hasMissingData = requiredProperties.some(
      (property) =>
        teacher[property] == null || String(teacher[property]).trim() === "",
    );

    if (hasMissingData) {
      throw new Error("Les données obligatoires de l'enseignant sont incomplètes.");
    }
  }
}
