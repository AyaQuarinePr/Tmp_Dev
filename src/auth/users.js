import { ROLES } from "./roles.js";

// Utilisateurs fictifs, uniquement pour le TP local.
export const users = [
  {
    email: "admin@tmp.fr",
    password: "secret",
    role: ROLES.ADMIN,
  },
  {
    email: "user@tmp.fr",
    password: "user123",
    role: ROLES.USER,
  },
];
