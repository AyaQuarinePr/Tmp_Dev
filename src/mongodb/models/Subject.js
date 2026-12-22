import mongoose from "mongoose";

const subjectSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    hours: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "hours doit être un entier positif.",
      },
    },
    description: {
      type: String,
      trim: true,
    },
    // Facultatif : les matières de la séance 16 n'ont pas encore d'enseignant.
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Teacher",
    },
  },
  {
    timestamps: true,
    collection: "subjects",
  },
);

const Subject = mongoose.models.Subject || mongoose.model("Subject", subjectSchema);

export default Subject;
