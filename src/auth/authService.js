import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import { loadEnv } from "../config/loadEnv.js";
import { users } from "./users.js";

loadEnv();

const revokedTokens = new Map();
const ISSUER = "tmp-api";
const AUDIENCE = "tmp-client";

function isFilledString(value) {
  return typeof value === "string" && value.trim() !== "";
}

function getJwtSecret() {
  return process.env.JWT_SECRET;
}

function getExpiresIn() {
  return process.env.JWT_EXPIRES_IN || "15m";
}

export function publicUser(user) {
  return {
    id: user.id,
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

export function findUserById(id) {
  return users.find((user) => user.id === id) || null;
}

export function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      role: user.role,
    },
    getJwtSecret(),
    {
      algorithm: "HS256",
      expiresIn: getExpiresIn(),
      issuer: ISSUER,
      audience: AUDIENCE,
      jwtid: randomUUID(),
    }
  );
}

export function verifyToken(token) {
  const payload = jwt.verify(token, getJwtSecret(), {
    algorithms: ["HS256"],
    issuer: ISSUER,
    audience: AUDIENCE,
  });

  if (
    payload === null ||
    typeof payload !== "object" ||
    typeof payload.id !== "number" ||
    typeof payload.role !== "string" ||
    typeof payload.jti !== "string"
  ) {
    return null;
  }

  return payload;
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

function cleanExpiredRevocations() {
  const now = Date.now();

  for (const [jti, expiresAt] of revokedTokens) {
    if (expiresAt <= now) {
      revokedTokens.delete(jti);
    }
  }
}

export function isTokenRevoked(jti) {
  cleanExpiredRevocations();
  return revokedTokens.has(jti);
}

export function revokeToken(payload) {
  cleanExpiredRevocations();

  const expiresAt = payload.exp ? payload.exp * 1000 : Date.now();
  revokedTokens.set(payload.jti, expiresAt);
}

// Retourne l'utilisateur public si le JWT est encore utilisable.
export function readAuthenticatedUser(header) {
  const token = readBearerToken(header);

  if (!token) {
    return null;
  }

  try {
    const payload = verifyToken(token);

    if (!payload || isTokenRevoked(payload.jti)) {
      return null;
    }

    const user = findUserById(payload.id);

    if (!user || user.role !== payload.role) {
      return null;
    }

    return {
      user: publicUser(user),
      payload,
    };
  } catch (error) {
    return null;
  }
}
