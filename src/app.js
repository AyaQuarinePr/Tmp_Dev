import cors from "cors";
import express from "express";
import authRoutes from "./auth/authRoutes.js";
import { config } from "./config.js";
import { requireJwtSecret } from "./config/loadEnv.js";
import { displayBanner } from "./modules/banner.js";
import messageRoutes from "./routes/messageRoutes.js";
import subjectRoutes from "./routes/subjectRoutes.js";
import teacherRoutes from "./routes/teacherRoutes.js";
import { teacherService } from "./services/TeacherService.js";
import { logger } from "./utils/Logger.js";

const app = express();

// CORS ouvert, uniquement pour le TP local.
app.use(cors());

// Affiche la méthode et l'URL de chaque requête.
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`);
  next();
});

// Permet de lire le JSON envoyé dans req.body.
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Bienvenue sur TMP API" });
});

app.use("/auth", authRoutes);
app.use("/teachers", teacherRoutes);
app.use("/subjects", subjectRoutes);
app.use("/messages", messageRoutes);

app.get("/status", (req, res) => {
  res.json({ status: "UP" });
});

app.get("/about", (req, res) => {
  res.json({
    name: config.name,
    version: config.version,
    description: config.description,
  });
});

app.get("/api", (req, res) => {
  res.json({
    name: config.name,
    routes: [
      { method: "GET", path: "/", description: "Message de bienvenue" },
      { method: "GET", path: "/teachers", description: "Liste des enseignants, JWT requis. Filtres possibles : nom, bureau, sort=nom" },
      { method: "GET", path: "/teachers/:id", description: "Un enseignant à partir de son identifiant, JWT requis" },
      { method: "POST", path: "/teachers", description: "Créer un enseignant, rôle ADMIN" },
      { method: "PUT", path: "/teachers/:id", description: "Modifier un enseignant, rôle ADMIN" },
      { method: "DELETE", path: "/teachers/:id", description: "Supprimer un enseignant, rôle ADMIN" },
      { method: "POST", path: "/auth/login", description: "Connexion et génération d'un JWT" },
      { method: "GET", path: "/auth/status", description: "État de l'authentification" },
      { method: "GET", path: "/auth/profile", description: "Profil de l'utilisateur connecté" },
      { method: "GET", path: "/auth/admin", description: "Route réservée au rôle ADMIN" },
      { method: "GET", path: "/auth/user", description: "Route réservée au rôle USER" },
      { method: "POST", path: "/auth/logout", description: "Déconnexion, JWT requis" },
      { method: "GET", path: "/subjects", description: "Liste des matières, JWT requis" },
      { method: "GET", path: "/messages", description: "Messages de démonstration, JWT requis" },
      { method: "GET", path: "/status", description: "État de l'API" },
      { method: "GET", path: "/about", description: "Nom, version et description du projet" },
      { method: "GET", path: "/api", description: "Liste des routes disponibles" },
    ],
  });
});

app.use((req, res) => {
  res.status(404).json({
    message: "Route introuvable.",
  });
});

// Le JSON illisible reste une erreur 400, sans arrêter le serveur.
app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Données invalides." });
  }

  if (error.status === 400) {
    return res.status(400).json({ message: error.message });
  }

  // Erreurs Prisma : on ne renvoie pas le détail interne.
  if (error.code === "P2002") {
    return res.status(409).json({ message: "Email déjà utilisé." });
  }

  if (error.code === "P2003") {
    return res.status(409).json({ message: "Opération impossible : une relation empêche cette action." });
  }

  if (error.code === "P2025") {
    return res.status(404).json({ message: "Enseignant introuvable." });
  }

  logger.error("Erreur interne");
  res.status(500).json({ message: "Erreur interne." });
});

// Vérifie MySQL avant d'annoncer que le serveur est prêt.
async function startServer() {
  displayBanner();
  requireJwtSecret();

  try {
    const count = await teacherService.count();

    app.listen(config.port, () => {
      logger.info("TMP Backend démarré");
      logger.info(`${count} enseignants chargés`);
      logger.info(`http://localhost:${config.port}`);
    });
  } catch (error) {
    logger.error("Impossible de se connecter à MySQL.");
    logger.error("Vérifier que MySQL est démarré et que le fichier .env est correct.");
    process.exit(1);
  }
}

startServer();
