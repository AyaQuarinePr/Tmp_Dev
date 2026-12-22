import {
  createSession,
  deleteSession,
  findUser,
  getSession,
  publicUser,
  readBearerToken,
  readLoginData,
} from "./authService.js";

export function login(req, res) {
  const data = readLoginData(req.body);

  if (!data) {
    return res.status(400).json({ message: "Données invalides." });
  }

  const user = findUser(data.email, data.password);

  if (!user) {
    return res.status(401).json({ error: "Identifiants invalides" });
  }

  const sessionId = createSession(user);

  res.json({
    message: "Connexion autorisée",
    sessionId,
  });
}

export function status(req, res) {
  const sessionId = readBearerToken(req.headers.authorization);
  const session = sessionId ? getSession(sessionId) : null;

  if (!session) {
    return res.json({ authenticated: false });
  }

  res.json({
    authenticated: true,
    user: publicUser(session),
  });
}

export function logout(req, res) {
  deleteSession(req.sessionId);

  res.json({
    message: "Déconnexion réussie",
  });
}
