import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
    // Facultatif : les messages de la séance 16 restent indépendants.
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
    },
  },
  {
    timestamps: true,
    collection: "messages",
  },
);

const Message = mongoose.models.Message || mongoose.model("Message", messageSchema);

export default Message;
