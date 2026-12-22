import { existsSync } from "node:fs";
import mongoose from "mongoose";

// Charge .env si le fichier existe, sans afficher son contenu.
if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/tmp";

// Une seule connexion Mongoose pour toute l'application MongoDB.
export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  try {
    await mongoose.connect(MONGODB_URI);

    // Crée les index uniques manquants, sans supprimer les index existants.
    const { default: Teacher } = await import("../models/Teacher.js");
    const { default: Subject } = await import("../models/Subject.js");
    const { default: Message } = await import("../models/Message.js");
    await Teacher.createIndexes();
    await Subject.createIndexes();
    await Message.createIndexes();

    console.log("Connexion MongoDB réussie.");
    return mongoose.connection;
  } catch (error) {
    console.error("Connexion MongoDB impossible.");
    throw error;
  }
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
