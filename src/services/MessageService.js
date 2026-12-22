import { messageRepository } from "../repositories/MessageRepository.js";

export class MessageService {
  constructor(repository = messageRepository) {
    this.repository = repository;
  }

  async findAll() {
    return this.repository.findAll();
  }
}

export const messageService = new MessageService();
