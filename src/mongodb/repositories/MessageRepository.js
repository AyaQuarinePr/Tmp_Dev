import Message from "../models/Message.js";

export class MessageRepository {
  async findAll() {
    return Message.find();
  }

  async findById(id) {
    return Message.findById(id);
  }

  async create(data) {
    return Message.create(data);
  }

  async update(id, data) {
    return Message.findByIdAndUpdate(id, data, {
      returnDocument: "after",
      runValidators: true,
    });
  }

  async delete(id) {
    return Message.findByIdAndDelete(id);
  }
}

export const messageRepository = new MessageRepository();
