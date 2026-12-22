import Teacher from "../models/Teacher.js";

// Accès aux enseignants dans MongoDB. Pas de req ni de res ici.
export class TeacherRepository {
  async findAll() {
    return Teacher.find();
  }

  async findById(id) {
    return Teacher.findById(id);
  }

  async findByEmail(email) {
    return Teacher.findOne({ email });
  }

  async findByOffice(bureau) {
    return Teacher.find({ bureau });
  }

  async countTeachers() {
    return Teacher.countDocuments();
  }

  // Le nom est partiel et littéral. Le bureau est exact.
  async search({ nom, bureau, sort } = {}) {
    const filtre = {};

    if (nom) {
      filtre.nom = { $regex: this.escapeRegex(nom), $options: "i" };
    }

    if (bureau) {
      filtre.bureau = bureau;
    }

    const query = Teacher.find(filtre);

    if (sort === "nom") {
      query.sort({ nom: 1 });
    }

    return query;
  }

  async create(data) {
    return Teacher.create(data);
  }

  async update(id, data) {
    return Teacher.findByIdAndUpdate(id, data, {
      returnDocument: "after",
      runValidators: true,
    });
  }

  async delete(id) {
    return Teacher.findByIdAndDelete(id);
  }

  // Empêche qu'un texte utilisateur soit interprété comme une expression régulière.
  escapeRegex(texte) {
    return texte.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
}

export const teacherRepository = new TeacherRepository();
