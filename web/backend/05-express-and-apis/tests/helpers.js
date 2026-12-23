import request from "supertest";
import { createApp } from "../src/app.js";
import { createDatabase } from "../src/db/index.js";

// A fresh in-memory database and app per test keeps tests independent.
export function createTestApp() {
  const db = createDatabase(":memory:");
  const app = createApp({
    db,
    config: { jwtSecret: "test-secret", jwtExpiresIn: "1h" },
  });
  return { db, app, api: request(app) };
}

let counter = 0;

// Register a user and return everything a test usually needs.
export async function registerUser(api, overrides = {}) {
  counter += 1;
  const payload = {
    name: "Ada Lovelace",
    email: `user${counter}@example.com`,
    password: "password123",
    ...overrides,
  };

  const response = await api.post("/api/auth/register").send(payload);
  return { response, payload, token: response.body.token, user: response.body.user };
}

export const bearer = (token) => ({ Authorization: `Bearer ${token}` });
