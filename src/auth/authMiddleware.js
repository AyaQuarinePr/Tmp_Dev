import { getSession, readBearerToken } from "./authService.js";

// Vérifie la session opaque. Le rôle vient toujours du serveur.
export function checkAuth(req, res, next) {
  const sessionId = readBearerToken(req.headers.authorization);

  if (!sessionId) {
    return res.status(401).json({ message: "Authentification requise." });
  }

  const session = getSession(sessionId);

  if (!session) {
    return res.status(401).json({ message: "Authentification requise." });
  }

  req.sessionId = sessionId;
  req.user = session;
  next();
}

export function checkRole(role) {
  return function (req, res, next) {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ message: "Accès refusé." });
    }

    next();
  };
}
