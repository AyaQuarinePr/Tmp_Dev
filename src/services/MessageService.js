import { messageRepository } from "../repositories/MessageRepository.js";

// Intermédiaire entre le controller et le repository.
export class MessageService {
  constructor(repository = messageRepository) {
    this.repository = repository;
  }

  async findAll() {
    return this.repository.findAll();
  }
}

export const messageService = new MessageService();
