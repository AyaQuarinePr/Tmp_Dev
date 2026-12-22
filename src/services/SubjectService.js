import { subjectRepository } from "../repositories/SubjectRepository.js";

// Intermédiaire entre le controller et le repository.
export class SubjectService {
  constructor(repository = subjectRepository) {
    this.repository = repository;
  }

  async findAll() {
    return this.repository.findAll();
  }
}

export const subjectService = new SubjectService();
