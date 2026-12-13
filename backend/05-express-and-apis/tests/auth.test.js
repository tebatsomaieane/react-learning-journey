import { beforeEach, describe, expect, it } from "vitest";
import { bearer, createTestApp, registerUser } from "./helpers.js";

let api;

beforeEach(() => {
  ({ api } = createTestApp());
});

describe("authentication", () => {
  it("registers a user and never returns the password hash", async () => {
    const { response } = await registerUser(api, { email: "ada@example.com" });

    expect(response.status).toBe(201);
    expect(response.body.token).toBeTypeOf("string");
    expect(response.body.user).toMatchObject({ email: "ada@example.com", role: "user" });
    expect(response.body.user.passwordHash).toBeUndefined();
  });

  it("rejects a duplicate email", async () => {
    await registerUser(api, { email: "dup@example.com" });

    const response = await api
      .post("/api/auth/register")
      .send({ name: "Someone Else", email: "dup@example.com", password: "password123" });

    expect(response.status).toBe(409);
    expect(response.body.error.message).toMatch(/already exists/i);
  });

  it("validates the request body", async () => {
    const response = await api
      .post("/api/auth/register")
      .send({ name: "A", email: "not-an-email", password: "short" });

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe("Validation failed");
    expect(response.body.error.details.fieldErrors).toBeTruthy();
  });

  it("logs in with correct credentials", async () => {
    await registerUser(api, { email: "login@example.com", password: "password123" });

    const response = await api
      .post("/api/auth/login")
      .send({ email: "login@example.com", password: "password123" });

    expect(response.status).toBe(200);
    expect(response.body.token).toBeTypeOf("string");
  });

  it("rejects a wrong password", async () => {
    await registerUser(api, { email: "wrong@example.com" });

    const response = await api
      .post("/api/auth/login")
      .send({ email: "wrong@example.com", password: "wrong-password" });

    expect(response.status).toBe(401);
  });

  it("returns the current user for a valid token", async () => {
    const { token } = await registerUser(api, { email: "me@example.com" });

    const response = await api.get("/api/auth/me").set(bearer(token));

    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe("me@example.com");
  });

  it("rejects a missing token", async () => {
    const response = await api.get("/api/auth/me");
    expect(response.status).toBe(401);
  });

  it("rejects a malformed token", async () => {
    const response = await api.get("/api/auth/me").set(bearer("not-a-real-token"));
    expect(response.status).toBe(401);
  });

  it("returns 400 for malformed JSON", async () => {
    const response = await api
      .post("/api/auth/register")
      .set("Content-Type", "application/json")
      .send("{ not valid json");

    expect(response.status).toBe(400);
  });
});
