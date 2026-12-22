import { prisma } from "../config/prisma.js";

export class SubjectRepository {
  async findAll() {
    return prisma.subject.findMany();
  }

  async findById(id) {
    return prisma.subject.findUnique({
      where: { id },
    });
  }

  async create(data) {
    return prisma.subject.create({ data });
  }

  async update(id, data) {
    const { id: _id, createdAt, updatedAt, teacher, messages, ...changes } = data;

    return prisma.subject.update({
      where: { id },
      data: changes,
    });
  }

  async delete(id) {
    return prisma.subject.delete({
      where: { id },
    });
  }
}

export const subjectRepository = new SubjectRepository();
