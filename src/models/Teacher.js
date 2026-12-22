// Modèle d'un enseignant.
export class Teacher {
  constructor(id, nom, prenom, email, bureau, telephone) {
    this.id = id;
    this.nom = nom;
    this.prenom = prenom;
    this.email = email;
    this.bureau = bureau;
    this.telephone = telephone ?? "Non renseigné";
  }

  display() {
    console.log(`${this.nom} ${this.prenom}`);
  }
}

