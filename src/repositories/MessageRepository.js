import { prisma } from "../config/prisma.js";

export class MessageRepository {
  async findAll() {
    return prisma.message.findMany();
  }

  async findById(id) {
    return prisma.message.findUnique({
      where: { id },
    });
  }

  async create(data) {
    return prisma.message.create({ data });
  }

  async update(id, data) {
    const { id: _id, createdAt, updatedAt, subject, ...changes } = data;

    return prisma.message.update({
      where: { id },
      data: changes,
    });
  }

  async delete(id) {
    return prisma.message.delete({
      where: { id },
    });
  }
}

export const messageRepository = new MessageRepository();
