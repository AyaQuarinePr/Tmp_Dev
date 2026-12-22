import mongoose from "mongoose";

const certificationSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      trim: true,
    },
  },
  { _id: false },
);

const teacherSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: true,
      trim: true,
    },
    prenom: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Email invalide."],
    },
    bureau: {
      type: String,
      required: true,
      trim: true,
    },
    telephone: {
      type: String,
      trim: true,
    },
    competences: {
      type: [String],
      default: undefined,
    },
    certifications: {
      type: [certificationSchema],
      default: undefined,
    },
  },
  {
    timestamps: true,
    collection: "teachers",
  },
);

const Teacher = mongoose.models.Teacher || mongoose.model("Teacher", teacherSchema);

export default Teacher;
