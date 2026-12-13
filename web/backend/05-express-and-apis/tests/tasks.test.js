import { beforeEach, describe, expect, it } from "vitest";
import { bearer, createTestApp, registerUser } from "./helpers.js";

let api;
let token;
let projectId;

async function createProject(authToken, name = "Project") {
  const response = await api.post("/api/projects").set(bearer(authToken)).send({ name });
  return response.body.data.id;
}

beforeEach(async () => {
  ({ api } = createTestApp());
  ({ token } = await registerUser(api));
  projectId = await createProject(token);
});

describe("tasks", () => {
  it("creates a task with defaults", async () => {
    const response = await api
      .post(`/api/projects/${projectId}/tasks`)
      .set(bearer(token))
      .send({ title: "Write docs" });

    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({
      title: "Write docs",
      status: "todo",
      priority: "medium",
      projectId,
    });
  });

  it("validates the task body", async () => {
    const response = await api
      .post(`/api/projects/${projectId}/tasks`)
      .set(bearer(token))
      .send({ title: "" });

    expect(response.status).toBe(400);
  });

  it("lists tasks with filters and pagination", async () => {
    await api.post(`/api/projects/${projectId}/tasks`).set(bearer(token)).send({ title: "A" });
    const second = await api
      .post(`/api/projects/${projectId}/tasks`)
      .set(bearer(token))
      .send({ title: "B" });
    await api.post(`/api/projects/${projectId}/tasks`).set(bearer(token)).send({ title: "C" });

    // Mark task B as done.
    await api
      .patch(`/api/tasks/${second.body.data.id}`)
      .set(bearer(token))
      .send({ status: "done" });

    const done = await api
      .get(`/api/projects/${projectId}/tasks?status=done`)
      .set(bearer(token));

    expect(done.status).toBe(200);
    expect(done.body.data).toHaveLength(1);
    expect(done.body.data[0].title).toBe("B");

    const paged = await api
      .get(`/api/projects/${projectId}/tasks?page=1&limit=2`)
      .set(bearer(token));

    expect(paged.body.data).toHaveLength(2);
    expect(paged.body.pagination).toMatchObject({ page: 1, limit: 2, total: 3, totalPages: 2 });
  });

  it("reads, updates, and deletes a task", async () => {
    const created = await api
      .post(`/api/projects/${projectId}/tasks`)
      .set(bearer(token))
      .send({ title: "Ship it", priority: "high" });
    const id = created.body.data.id;

    const fetched = await api.get(`/api/tasks/${id}`).set(bearer(token));
    expect(fetched.body.data.title).toBe("Ship it");

    const updated = await api
      .patch(`/api/tasks/${id}`)
      .set(bearer(token))
      .send({ status: "doing", priority: "low" });
    expect(updated.body.data).toMatchObject({ status: "doing", priority: "low" });

    const removed = await api.delete(`/api/tasks/${id}`).set(bearer(token));
    expect(removed.status).toBe(204);

    const missing = await api.get(`/api/tasks/${id}`).set(bearer(token));
    expect(missing.status).toBe(404);
  });

  it("does not expose another user's tasks", async () => {
    const other = await registerUser(api, { email: "other-tasks@example.com" });
    const created = await api
      .post(`/api/projects/${projectId}/tasks`)
      .set(bearer(token))
      .send({ title: "Secret" });
    const id = created.body.data.id;

    const readAsOther = await api.get(`/api/tasks/${id}`).set(bearer(other.token));
    expect(readAsOther.status).toBe(404);

    const createInOther = await api
      .post(`/api/projects/${projectId}/tasks`)
      .set(bearer(other.token))
      .send({ title: "Intruder" });
    expect(createInOther.status).toBe(404);
  });

  it("rejects an invalid status filter", async () => {
    const response = await api
      .get(`/api/projects/${projectId}/tasks?status=archived`)
      .set(bearer(token));

    expect(response.status).toBe(400);
  });
});
