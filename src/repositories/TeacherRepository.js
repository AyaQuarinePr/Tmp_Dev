import { prisma } from "../config/prisma.js";

// Accès aux enseignants dans MySQL. Pas de req ni de res ici.
export class TeacherRepository {
  async findAll() {
    return prisma.teacher.findMany();
  }

  async findById(id) {
    return prisma.teacher.findUnique({
      where: { id },
    });
  }

  async findByEmail(email) {
    return prisma.teacher.findUnique({
      where: { email },
    });
  }

  // Le nom est partiel. Le bureau est exact. MySQL ignore déjà la casse
  // avec la collation utf8mb4_unicode_ci : pas d'option mode.
  async search({ nom, bureau, sort } = {}) {
    const where = {};

    if (nom) {
      where.nom = { contains: nom };
    }

    if (bureau) {
      where.bureau = bureau;
    }

    const query = { where };

    if (sort === "nom") {
      query.orderBy = { nom: "asc" };
    }

    return prisma.teacher.findMany(query);
  }

  async findByName(nom) {
    return this.search({ nom });
  }

  async findByOffice(bureau) {
    return this.search({ bureau });
  }

  async create(data) {
    return prisma.teacher.create({ data });
  }

  async update(id, data) {
    // L'identifiant ne doit pas être modifié.
    const { id: _id, createdAt, updatedAt, subjects, ...changes } = data;

    return prisma.teacher.update({
      where: { id },
      data: changes,
    });
  }

  async delete(id) {
    return prisma.teacher.delete({
      where: { id },
    });
  }

  async count() {
    return prisma.teacher.count();
  }
}

export const teacherRepository = new TeacherRepository();
