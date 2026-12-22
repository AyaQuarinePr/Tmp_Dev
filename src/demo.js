import { messages, subjects } from "./data/catalog.js";
import { initialTeachers } from "./data/teachers.js";
import { TeacherManager } from "./services/TeacherManager.js";
import { AsyncTeacherManager } from "./services/AsyncTeacherManager.js";

// Les séances sont lancées l'une après l'autre.
// Chaque séance asynchrone reçoit son propre manager, pour ne pas mélanger les données.

function creerManager() {
  const manager = new AsyncTeacherManager();

  initialTeachers.forEach((teacher) => {
    manager.create(teacher);
  });

  return manager;
}

// ---------- Séances 1 à 5 : fonctionnalités synchrones ----------

function demoSeances1a5() {
  console.log("\n========== Séances 1 à 5 : fonctionnalités synchrones ==========");

  const manager = new TeacherManager();
  initialTeachers.forEach((teacher) => manager.create(teacher));

  console.log("=== Teacher Manager v1 ===");
  console.log("\nListe initiale :");
  console.table(manager.findAll());

  console.log("\nRésumé de l'enseignant n° 1 :");
  console.log(manager.getTeacherSummary(1));

  console.log("\nCopie sans identifiant ni téléphone :");
  console.log(manager.sanitizeTeacher(manager.findById(1)));

  console.log("\nAperçu :");
  console.log(manager.teacherPreview(2));

  console.log("\nRecherche dynamique (nom contient 'du', bureau B105) :");
  console.table(manager.search({ nom: "du", bureau: "B105" }));

  console.log("\nRecherche par nom ('more') :");
  console.table(manager.findByName("more"));

  console.log("\nRecherche par bureau (B105) :");
  console.table(manager.findByOffice("B105"));

  console.log("\nMise à jour avec le spread operator :");
  console.log(manager.updateTeacher(3, { bureau: "A101", telephone: "06 12 22 32 42" }));

  console.log("\nDuplication avec un nouvel identifiant :");
  const duplicate = manager.duplicateTeacher(4);
  console.log(duplicate);
  manager.delete(duplicate.id);

  console.log("\nOptional chaining et valeur par défaut :");
  const managerName = manager.findById(1)?.responsable?.nom ?? "Non renseigné";
  console.log("Responsable :", managerName);

  const [premierBureau, deuxiemeBureau] = manager.getUniqueOffices();
  console.log("Premiers bureaux :", premierBureau, deuxiemeBureau);

  console.log("\nStatistiques :");
  console.log(manager.displayStatistics());

  console.log("\nExport et import JSON :");
  const exportedData = manager.exportData();
  const importedManager = new TeacherManager();
  importedManager.importData(exportedData);
  console.log(`${importedManager.count()} enseignants réimportés.`);

  console.log("\nGestion d'une recherche inexistante :");
  console.log(manager.findById(999) ?? "Enseignant introuvable");

  importedManager.reset();
  console.log("Nombre après reset() :", importedManager.count());
}

// ---------- Séance 6 : asynchronisme ----------

// Les setTimeout partent tout de suite. "Fin du programme" s'affiche avant les résultats.
// La Promise sert seulement à attendre la fin de cette démonstration.
function demoSeance6(manager) {
  console.log("\n========== Séance 6 : asynchronisme ==========");

  return new Promise((resolve) => {
    console.log("Début du programme");

    setTimeout(() => {
      console.log("Chargement des enseignants terminé (1000 ms)");
      console.table(manager.findAll());
    }, 1000);

    setTimeout(() => {
      console.log("Chargement des matières terminé (3000 ms)");
      console.log(subjects);
    }, 3000);

    setTimeout(() => {
      console.log("Chargement des messages terminé (5000 ms)");
      console.log(messages);
      console.log("Les messages arrivent en dernier : leur délai est le plus long.");
      resolve();
    }, 5000);

    console.log("Fin du programme");
  });
}

// ---------- Séance 7 : Promises (then, catch, finally) ----------

// lancer() est appelé après le titre.
// Sinon le message de début s'afficherait avant le titre du test.
function testerPromise(titre, lancer) {
  console.log(`\n--- ${titre} ---`);

  return lancer()
    .then((resultat) => {
      console.log("Résultat :");

      // console.table pour une liste d'objets, console.log pour le reste.
      if (Array.isArray(resultat) && typeof resultat[0] === "object") {
        console.table(resultat);
      } else {
        console.log(resultat);
      }
    })
    .catch((error) => {
      console.error("Erreur :", error.message);
    })
    .finally(() => {
      console.log(`Fin : ${titre}`);
    });
}

// L'identifiant 10 existe déjà (Manon Laurent). Le test utilise 21.
function testerCreation(manager, teacher) {
  console.log("\n--- Création, puis identifiant déjà utilisé ---");

  return manager
    .saveTeacher(teacher)
    .then((savedTeacher) => {
      console.log("Premier enregistrement réussi :");
      console.log(savedTeacher);

      return manager
        .saveTeacher(teacher)
        .then(() => {
          console.log("Deuxième enregistrement réussi : cas inattendu");
        })
        .catch((error) => {
          console.error("Deuxième enregistrement rejeté :", error.message);
        });
    })
    .catch((error) => {
      console.error("Premier enregistrement rejeté :", error.message);
    })
    .finally(() => {
      console.log("Fin du test d'enregistrement");
    });
}

function testerChainage(manager) {
  console.log("\n--- Chaînage de Promises ---");

  return manager
    .loadTeachers()
    .then((teachers) => {
      console.log(`1. Enseignants chargés : ${teachers.length}`);
      return manager.loadSubjects();
    })
    .then((subjects) => {
      console.log("2. Matières chargées :", subjects);
      return manager.loadMessages();
    })
    .then((messages) => {
      console.log("3. Messages chargés :", messages);
      console.log("Chaînage terminé");
    })
    .catch((error) => {
      console.error("Erreur pendant le chaînage :", error.message);
    })
    .finally(() => {
      console.log("Fin : chaînage de Promises");
    });
}

function demoSeance7(manager) {
  console.log("\n========== Séance 7 : Promises ==========");

  const nouvelEnseignant = {
    id: 21,
    nom: "Aya",
    prenom: "Sophie",
    email: "sophie.aya@example.com",
    bureau: "C201",
    telephone: "06 10 20 30 40",
  };

  const enseignantInvalide = {
    id: 22,
    nom: "",
    prenom: "Test",
    email: "test.invalide@example.com",
    bureau: "A100",
  };

  return testerPromise("Chargement des enseignants", () => manager.loadTeachers())
    .then(() => testerPromise("Recherche d'un enseignant existant", () => manager.loadTeacherById(2)))
    .then(() => testerPromise("Recherche d'un enseignant inexistant", () => manager.loadTeacherById(999)))
    .then(() => testerPromise("Chargement des statistiques", () => manager.loadStatistics()))
    .then(() => testerPromise("Chargement des matières", () => manager.loadSubjects()))
    .then(() => testerPromise("Chargement des messages", () => manager.loadMessages()))
    .then(() => testerPromise("Statistiques globales", () => manager.loadGlobalStatistics()))
    .then(() => testerChainage(manager))
    .then(() => testerCreation(manager, nouvelEnseignant))
    .then(() => testerPromise(
      "Création avec des données invalides",
      () => manager.saveTeacher(enseignantInvalide),
    ))
    .then(() => {
      console.log("Nombre d'enseignants après les créations :", manager.count());
      return testerPromise(
        "Modification d'un enseignant existant",
        () => manager.updateTeacher(21, { bureau: "D404" }),
      );
    })
    .then(() => testerPromise(
      "Modification avec des données invalides",
      () => manager.updateTeacher(21, { nom: " " }),
    ))
    .then(() => testerPromise(
      "Modification d'un enseignant inexistant",
      () => manager.updateTeacher(999, { bureau: "Z999" }),
    ))
    .then(() => testerPromise(
      "Suppression d'un enseignant existant",
      () => manager.deleteTeacher(21),
    ))
    .then(() => {
      console.log("Nombre d'enseignants après suppression :", manager.count());
      console.log("L'enseignant 21 est présent :", manager.findById(21) !== null);
      return testerPromise(
        "Suppression d'un enseignant inexistant",
        () => manager.deleteTeacher(21),
      );
    })
    .then(() => testerPromise(
      "loadTeacherOrFail sur un enseignant existant",
      () => manager.loadTeacherOrFail(2),
    ))
    .then(() => testerPromise(
      "loadTeacherOrFail sur un enseignant inexistant",
      () => manager.loadTeacherOrFail(999),
    ));
}

// ---------- Séance 8 : async/await ----------

async function displayTeachers(manager) {
  console.log("\n--- Chargement des enseignants (async/await) ---");

  try {
    const teachers = await manager.loadTeachers();
    console.log("Enseignants chargés :");
    console.table(teachers);
  } catch (error) {
    console.error(error.message);
  } finally {
    console.log("Fin du chargement des enseignants");
  }
}

async function displayTeacherById(manager, id) {
  try {
    const teacher = await manager.loadTeacherById(id);
    console.log("Enseignant trouvé :");
    console.log(teacher);
  } catch (error) {
    console.error("Erreur :", error.message);
  } finally {
    console.log("Fin de la recherche");
  }
}

async function displayStatistics(manager) {
  console.log("\n--- Statistiques (async/await) ---");

  try {
    const statistics = await manager.loadStatistics();
    console.log(statistics);
  } catch (error) {
    console.error(error.message);
  } finally {
    console.log("Fin du chargement des statistiques");
  }
}

async function displaySubjects(manager) {
  console.log("\n--- Matières (async/await) ---");

  try {
    const subjects = await manager.loadSubjects();
    console.log(subjects);
  } catch (error) {
    console.error(error.message);
  }
}

async function displayMessages(manager) {
  console.log("\n--- Messages (async/await) ---");

  try {
    const messages = await manager.loadMessages();
    console.log(messages);
  } catch (error) {
    console.error(error.message);
  }
}

async function testerSauvegarde(manager) {
  console.log("\n--- Création (async/await) ---");

  const teacher = {
    id: 21,
    nom: "Aya",
    prenom: "Sophie",
    email: "sophie.aya@example.com",
    bureau: "C201",
    telephone: "06 10 20 30 40",
  };

  try {
    const savedTeacher = await manager.saveTeacher(teacher);
    console.log("Premier enregistrement réussi :");
    console.log(savedTeacher);
  } catch (error) {
    console.error("Premier enregistrement rejeté :", error.message);
    return;
  }

  try {
    await manager.saveTeacher(teacher);
    console.log("Deuxième enregistrement réussi : cas inattendu");
  } catch (error) {
    console.error("Deuxième enregistrement rejeté :", error.message);
  }

  const invalidTeacher = {
    id: 22,
    nom: "",
    prenom: "Test",
    email: "test.invalide@example.com",
    bureau: "A100",
  };

  try {
    await manager.saveTeacher(invalidTeacher);
    console.log("Création invalide réussie : cas inattendu");
  } catch (error) {
    console.error("Création invalide rejetée :", error.message);
  }

  console.log("Nombre d'enseignants :", manager.count());
}

async function testerModification(manager) {
  console.log("\n--- Modification (async/await) ---");

  try {
    const updatedTeacher = await manager.updateTeacher(21, { bureau: "D404" });
    console.log("Modification réussie :");
    console.log(updatedTeacher);
  } catch (error) {
    console.error("Erreur :", error.message);
  }

  try {
    await manager.updateTeacher(21, { nom: " " });
    console.log("Modification invalide réussie : cas inattendu");
  } catch (error) {
    console.error("Modification invalide rejetée :", error.message);
  }

  try {
    await manager.updateTeacher(999, { bureau: "Z999" });
    console.log("Modification réussie : cas inattendu");
  } catch (error) {
    console.error("Erreur attendue :", error.message);
  }
}

async function testerSuppression(manager) {
  console.log("\n--- Suppression (async/await) ---");

  try {
    const deletedTeacher = await manager.deleteTeacher(21);
    console.log("Suppression réussie :");
    console.log(deletedTeacher);
  } catch (error) {
    console.error("Erreur :", error.message);
  }

  console.log("L'enseignant 21 est présent :", manager.findById(21) !== null);

  try {
    await manager.deleteTeacher(21);
    console.log("Suppression réussie : cas inattendu");
  } catch (error) {
    console.error("Erreur attendue :", error.message);
  }
}

async function displayTeacherOrFail(manager, id) {
  try {
    const teacher = await manager.loadTeacherOrFail(id);
    console.log("Enseignant trouvé :");
    console.log(teacher);
  } catch (error) {
    console.error("Erreur :", error.message);
  }
}

// Chargements successifs : chaque await attend la fin du précédent.
async function displayDashboard(manager) {
  console.log("\n--- Tableau de bord ---");

  try {
    console.log("Étape 1 : enseignants");
    const teachers = await manager.loadTeachers();
    console.table(teachers);

    console.log("Étape 2 : matières");
    const subjects = await manager.loadSubjects();
    console.log(subjects);

    console.log("Étape 3 : messages");
    const messages = await manager.loadMessages();
    console.log(messages);

    console.log("Tableau de bord terminé");
  } catch (error) {
    console.error("Erreur pendant le tableau de bord :", error.message);
  }
}

async function demoSeance8(manager) {
  console.log("\n========== Séance 8 : async/await ==========");

  await displayTeachers(manager);

  console.log("\n--- Recherche réussie (async/await) ---");
  await displayTeacherById(manager, 2);

  console.log("\n--- Recherche inexistante (async/await) ---");
  await displayTeacherById(manager, 999);

  await displayStatistics(manager);
  await displaySubjects(manager);
  await displayMessages(manager);
  await testerSauvegarde(manager);
  await testerModification(manager);
  await testerSuppression(manager);

  console.log("\n--- loadTeacherOrFail existant (async/await) ---");
  await displayTeacherOrFail(manager, 2);

  console.log("\n--- loadTeacherOrFail inexistant (async/await) ---");
  await displayTeacherOrFail(manager, 999);

  await displayDashboard(manager);
}

// ---------- Lancement ----------

async function lancerDemonstrations() {
  demoSeances1a5();

  await demoSeance6(creerManager());
  await demoSeance7(creerManager());
  await demoSeance8(creerManager());

  console.log("\n========== Fin des démonstrations ==========");
}

lancerDemonstrations().catch((error) => {
  console.error("Erreur non gérée :", error);
});
