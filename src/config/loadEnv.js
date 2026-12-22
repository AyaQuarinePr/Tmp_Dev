import { existsSync } from "node:fs";

let loaded = false;

// Charge .env une seule fois, sans afficher son contenu.
export function loadEnv() {
  if (loaded) {
    return;
  }

  if (existsSync(".env")) {
    process.loadEnvFile(".env");
  }

  loaded = true;
}

export function requireJwtSecret() {
  loadEnv();

  if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET manquant. Ajouter cette variable dans le fichier .env.");
    process.exit(1);
  }
}
