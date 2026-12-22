import { ROLES } from "./roles.js";

// Utilisateurs fictifs, uniquement pour le TP local.
export const users = [
  {
    id: 1,
    email: "admin@tmp.fr",
    password: "secret",
    role: ROLES.ADMIN,
  },
  {
    id: 2,
    email: "user@tmp.fr",
    password: "user123",
    role: ROLES.USER,
  },
];
