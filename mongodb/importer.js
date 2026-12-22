// Import idempotent des fichiers JSON vers la base tmp.
// Relancer ce script n'ajoute pas de doublon.

const fs = require("fs");
const racine = "mongodb/data";
const tmp = db.getSiblingDB("tmp");

function lireJson(nomFichier) {
  return JSON.parse(fs.readFileSync(`${racine}/${nomFichier}`, "utf8"));
}

function assurerCollection(nom) {
  if (!tmp.getCollectionNames().includes(nom)) {
    tmp.createCollection(nom);
    print(`Collection créée : ${nom}`);
  } else {
    print(`Collection déjà présente : ${nom}`);
  }
}

assurerCollection("teachers");
assurerCollection("subjects");
assurerCollection("messages");

const teachers = lireJson("teachers.json");
const subjects = lireJson("subjects.json");
const messages = lireJson("messages.json");

let teachersAjoutes = 0;
let subjectsAjoutes = 0;
let messagesAjoutes = 0;

for (const teacher of teachers) {
  const existant = tmp.teachers.findOne({ email: teacher.email });
  if (!existant) {
    tmp.teachers.insertOne(teacher);
    teachersAjoutes += 1;
  }
}

for (const subject of subjects) {
  const existant = tmp.subjects.findOne({ code: subject.code });
  if (!existant) {
    tmp.subjects.insertOne(subject);
    subjectsAjoutes += 1;
  }
}

for (const message of messages) {
  const existant = tmp.messages.findOne({
    title: message.title,
    content: message.content,
  });
  if (!existant) {
    tmp.messages.insertOne(message);
    messagesAjoutes += 1;
  }
}

print(`Enseignants ajoutés : ${teachersAjoutes}`);
print(`Matières ajoutées : ${subjectsAjoutes}`);
print(`Messages ajoutés : ${messagesAjoutes}`);
print(`Total teachers : ${tmp.teachers.countDocuments()}`);
print(`Total subjects : ${tmp.subjects.countDocuments()}`);
print(`Total messages : ${tmp.messages.countDocuments()}`);
