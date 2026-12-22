import { readFile } from "node:fs/promises";
import { prisma } from "../src/config/prisma.js";

const teachers = JSON.parse(
  await readFile(new URL("../src/data/teachers.json", import.meta.url), "utf8"),
);

// Import facultatif. Un email déjà présent n'est pas recréé.
for (const teacher of teachers) {
  const existing = await prisma.teacher.findUnique({
    where: { email: teacher.email },
  });

  if (!existing) {
    await prisma.teacher.create({
      data: {
        nom: teacher.nom,
        prenom: teacher.prenom,
        email: teacher.email,
        bureau: teacher.bureau,
        telephone: teacher.telephone ?? "Non renseigné",
      },
    });
  }
}

// Les anciens messages sont des textes. Ils restent indépendants.
const messageCount = await prisma.message.count();

if (messageCount === 0) {
  await prisma.message.createMany({
    data: [
      { title: "Réunion pédagogique lundi", content: "Réunion pédagogique lundi" },
      { title: "Les notes sont disponibles", content: "Les notes sont disponibles" },
      { title: "Nouveau cours ajouté", content: "Nouveau cours ajouté" },
    ],
  });
}

const teacherCount = await prisma.teacher.count();
console.log(`${teacherCount} enseignants dans la base.`);

await prisma.$disconnect();
