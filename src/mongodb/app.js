import cors from "cors";
import express from "express";
import authRoutes from "../auth/authRoutes.js";
import { requireJwtSecret } from "../config/loadEnv.js";
import { logger } from "../utils/Logger.js";
import { connectDB } from "./config/database.js";
import messageRoutes from "./routes/messageRoutes.js";
import subjectRoutes from "./routes/subjectRoutes.js";
import teacherRoutes from "./routes/teacherRoutes.js";
import { teacherService } from "./services/TeacherService.js";

const app = express();
const port = 3001;

// CORS ouvert, uniquement pour le TP local.
app.use(cors());

// Affiche la méthode et l'URL de chaque requête.
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`);
  next();
});

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Bienvenue sur TMP API MongoDB" });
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
    name: "TMP Backend MongoDB",
    version: "1.0.0",
    description: "API MongoDB de gestion des enseignants.",
  });
});

app.get("/api", (req, res) => {
  res.json({
    name: "TMP Backend MongoDB",
    routes: [
      { method: "GET", path: "/", description: "Message de bienvenue" },
      { method: "GET", path: "/teachers", description: "Liste des enseignants, JWT requis. Filtres possibles : nom, bureau, sort=nom" },
      { method: "GET", path: "/teachers/:id", description: "Un enseignant à partir de son ObjectId, JWT requis" },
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
      { method: "GET", path: "/messages", description: "Liste des messages, JWT requis" },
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

  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: "Données invalides." });
  }

  if (error.code === 11000) {
    return res.status(409).json({ message: "Email déjà utilisé." });
  }

  logger.error("Erreur interne");
  res.status(500).json({ message: "Erreur interne." });
});

// Attend MongoDB avant d'annoncer que le serveur est prêt.
async function startServer() {
  requireJwtSecret();

  try {
    await connectDB();
    const count = await teacherService.count();

    app.listen(port, () => {
      logger.info("TMP Backend MongoDB démarré");
      logger.info(`${count} enseignants chargés`);
      logger.info(`http://localhost:${port}`);
    });
  } catch (error) {
    logger.error("Impossible de se connecter à MongoDB.");
    process.exit(1);
  }
}

startServer();
