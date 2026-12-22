import Subject from "../models/Subject.js";

export class SubjectRepository {
  async findAll() {
    return Subject.find();
  }

  async findById(id) {
    return Subject.findById(id);
  }

  async create(data) {
    return Subject.create(data);
  }

  async update(id, data) {
    return Subject.findByIdAndUpdate(id, data, {
      returnDocument: "after",
      runValidators: true,
    });
  }

  async delete(id) {
    return Subject.findByIdAndDelete(id);
  }
}

export const subjectRepository = new SubjectRepository();
