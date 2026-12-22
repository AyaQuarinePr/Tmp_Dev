// Vérifie le rôle déjà placé dans req.user.
export function authorize(role) {
  return function (req, res, next) {
    if (!req.user) {
      return res.status(401).json({ message: "Authentification requise." });
    }

    if (req.user.role !== role) {
      return res.status(403).json({ message: "Accès refusé." });
    }

    next();
  };
}
