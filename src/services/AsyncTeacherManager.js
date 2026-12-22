import { messages, subjects } from "../data/catalog.js";
import { TeacherManager } from "./TeacherManager.js";

// Version asynchrone de TeacherManager.
// Chaque méthode retourne une Promise et simule l'attente d'une API avec setTimeout.
export class AsyncTeacherManager extends TeacherManager {
  // Chargement de la liste. Délai conservé : 2 secondes.
  loadTeachers() {
    return new Promise((resolve) => {
      console.log("Début du chargement des enseignants");

      setTimeout(() => {
        console.log("Chargement des enseignants terminé");
        resolve(this.findAll());
      }, 2000);
    });
  }

  // Recherche par identifiant. Délai simulé : 1 seconde.
  loadTeacherById(id) {
    return new Promise((resolve, reject) => {
      console.log(`Recherche de l'enseignant ${id}...`);

      setTimeout(() => {
        const teacher = this.findById(id);
        console.log("Recherche terminée");

        if (teacher) {
          resolve(teacher);
        } else {
          reject(new Error(`L'enseignant ${id} est introuvable.`));
        }
      }, 1000);
    });
  }

  // Même comportement que loadTeacherById : succès, ou erreur si absent.
  loadTeacherOrFail(id) {
    return this.loadTeacherById(id);
  }

  // Statistiques calculées avec displayStatistics(). Délai : 3 secondes.
  loadStatistics() {
    return new Promise((resolve) => {
      console.log("Chargement des statistiques...");

      setTimeout(() => {
        const statistics = this.displayStatistics();
        console.log("Chargement des statistiques terminé");
        resolve(statistics);
      }, 3000);
    });
  }

  // Bonus : statistiques globales, renvoyées après 3 secondes.
  loadGlobalStatistics() {
    return new Promise((resolve) => {
      console.log("Chargement des statistiques globales...");

      setTimeout(() => {
        const statistics = this.displayStatistics();
        console.log("Chargement des statistiques globales terminé");
        resolve(statistics);
      }, 3000);
    });
  }

  // Liste simple de matières, pour simuler un autre chargement.
  loadSubjects() {
    return new Promise((resolve) => {
      console.log("Chargement des matières...");

      setTimeout(() => {
        console.log("Chargement des matières terminé");
        resolve(subjects);
      }, 1000);
    });
  }

  // Délai de 5 secondes, comme dans l'observation de la séance 6.
  loadMessages() {
    return new Promise((resolve) => {
      console.log("Chargement des messages...");

      setTimeout(() => {
        console.log("Chargement des messages terminé");
        resolve(messages);
      }, 5000);
    });
  }

  // Réutilise create(). create() lève une Error si les données sont invalides
  // ou si l'identifiant est déjà utilisé.
  saveTeacher(teacher) {
    return new Promise((resolve, reject) => {
      console.log("Enregistrement de l'enseignant...");

      setTimeout(() => {
        try {
          const savedTeacher = this.create(teacher);
          resolve(savedTeacher);
        } catch (error) {
          reject(error);
        }
      }, 1000);
    });
  }

  // Réutilise la mise à jour synchrone.
  // Elle renvoie null lorsque l'enseignant n'existe pas.
  updateTeacher(id, data) {
    return new Promise((resolve, reject) => {
      console.log(`Modification de l'enseignant ${id}...`);

      setTimeout(() => {
        try {
          const updatedTeacher = super.updateTeacher(id, data);

          if (updatedTeacher === null) {
            reject(new Error(`L'enseignant ${id} est introuvable.`));
            return;
          }

          resolve(updatedTeacher);
        } catch (error) {
          reject(error);
        }
      }, 1000);
    });
  }

  // Réutilise delete(). Elle renvoie null lorsque l'enseignant n'existe pas.
  deleteTeacher(id) {
    return new Promise((resolve, reject) => {
      console.log(`Suppression de l'enseignant ${id}...`);

      setTimeout(() => {
        const deletedTeacher = this.delete(id);

        if (deletedTeacher === null) {
          reject(new Error(`L'enseignant ${id} est introuvable.`));
          return;
        }

        resolve(deletedTeacher);
      }, 1000);
    });
  }
}
