import { beforeEach, describe, expect, it } from "vitest";
import { bearer, createTestApp, registerUser } from "./helpers.js";

let api;

beforeEach(() => {
  ({ api } = createTestApp());
});

describe("projects", () => {
  it("requires authentication", async () => {
    const response = await api.get("/api/projects");
    expect(response.status).toBe(401);
  });

  it("creates a project with zeroed counts", async () => {
    const { token } = await registerUser(api);

    const response = await api
      .post("/api/projects")
      .set(bearer(token))
      .send({ name: "Website", description: "Build it" });

    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({
      name: "Website",
      description: "Build it",
      taskCount: 0,
      doneCount: 0,
    });
  });

  it("validates input", async () => {
    const { token } = await registerUser(api);

    const response = await api.post("/api/projects").set(bearer(token)).send({ name: "" });
    expect(response.status).toBe(400);
  });

  it("lists, reads, updates, and deletes a project", async () => {
    const { token } = await registerUser(api);

    const created = await api
      .post("/api/projects")
      .set(bearer(token))
      .send({ name: "First" });
    const id = created.body.data.id;

    const list = await api.get("/api/projects").set(bearer(token));
    expect(list.body.data).toHaveLength(1);

    const fetched = await api.get(`/api/projects/${id}`).set(bearer(token));
    expect(fetched.body.data.name).toBe("First");

    const updated = await api
      .patch(`/api/projects/${id}`)
      .set(bearer(token))
      .send({ name: "Renamed" });
    expect(updated.body.data.name).toBe("Renamed");

    const removed = await api.delete(`/api/projects/${id}`).set(bearer(token));
    expect(removed.status).toBe(204);

    const missing = await api.get(`/api/projects/${id}`).set(bearer(token));
    expect(missing.status).toBe(404);
  });

  it("keeps projects private to their owner", async () => {
    const owner = await registerUser(api, { email: "owner@example.com" });
    const other = await registerUser(api, { email: "other@example.com" });

    const created = await api
      .post("/api/projects")
      .set(bearer(owner.token))
      .send({ name: "Private" });
    const id = created.body.data.id;

    const asOther = await api.get(`/api/projects/${id}`).set(bearer(other.token));
    expect(asOther.status).toBe(404);
  });

  it("rejects an empty update", async () => {
    const { token } = await registerUser(api);
    const created = await api
      .post("/api/projects")
      .set(bearer(token))
      .send({ name: "Task" });

    const response = await api
      .patch(`/api/projects/${created.body.data.id}`)
      .set(bearer(token))
      .send({});
    expect(response.status).toBe(400);
  });
});
