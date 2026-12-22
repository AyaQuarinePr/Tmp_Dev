import {
  findUser,
  generateToken,
  publicUser,
  readAuthenticatedUser,
  readLoginData,
  revokeToken,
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

  try {
    const token = generateToken(user);

    res.json({
      message: "Connexion autorisée",
      token,
    });
  } catch (error) {
    res.status(500).json({ message: "Erreur interne." });
  }
}

export function status(req, res) {
  const authenticated = readAuthenticatedUser(req.headers.authorization);

  if (!authenticated) {
    return res.json({ authenticated: false });
  }

  res.json({
    authenticated: true,
    user: authenticated.user,
  });
}

export function profile(req, res) {
  res.json(publicUser(req.user));
}

export function adminOnly(req, res) {
  res.json({ message: "Espace administrateur" });
}

export function userOnly(req, res) {
  res.json({ message: "Espace utilisateur" });
}

export function logout(req, res) {
  revokeToken(req.tokenPayload);

  res.json({
    message: "Déconnexion réussie",
  });
}
