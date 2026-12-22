import { readAuthenticatedUser } from "./authService.js";

// Vérifie le JWT. Le rôle vient toujours du serveur.
export function authenticate(req, res, next) {
  const authenticated = readAuthenticatedUser(req.headers.authorization);

  if (!authenticated) {
    return res.status(401).json({ message: "Authentification requise." });
  }

  req.user = authenticated.user;
  req.tokenPayload = authenticated.payload;
  next();
}
