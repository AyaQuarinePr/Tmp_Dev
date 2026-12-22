import { randomUUID } from "node:crypto";
import { users } from "./users.js";

// Sessions temporaires en mémoire. Chaque processus a sa propre Map.
const sessions = new Map();
const SESSION_TTL_MS = Number(process.env.SESSION_TTL_MS) || 30 * 60 * 1000;

function isFilledString(value) {
  return typeof value === "string" && value.trim() !== "";
}

function publicUser(user) {
  return {
    email: user.email,
    role: user.role,
  };
}

export function readLoginData(body) {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return null;
  }

  if (!isFilledString(body.email) || !isFilledString(body.password)) {
    return null;
  }

  return {
    email: body.email.trim(),
    password: body.password,
  };
}

export function findUser(email, password) {
  return users.find((user) => user.email === email && user.password === password) || null;
}

export function createSession(user) {
  const sessionId = randomUUID();

  sessions.set(sessionId, {
    email: user.email,
    role: user.role,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });

  return sessionId;
}

export function getSession(sessionId) {
  const session = sessions.get(sessionId);

  if (!session) {
    return null;
  }

  if (session.expiresAt <= Date.now()) {
    sessions.delete(sessionId);
    return null;
  }

  return {
    email: session.email,
    role: session.role,
  };
}

export function deleteSession(sessionId) {
  return sessions.delete(sessionId);
}

export function readBearerToken(header) {
  if (typeof header !== "string") {
    return null;
  }

  const parts = header.split(" ");

  if (parts.length !== 2 || parts[0] !== "Bearer" || parts[1] === "") {
    return null;
  }

  return parts[1];
}

export { publicUser };
