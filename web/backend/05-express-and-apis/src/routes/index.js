import { Router } from "express";
import { createAuthRouter } from "./auth.routes.js";
import { createProjectRouter } from "./project.routes.js";
import { createTaskRouter } from "./task.routes.js";

// Mounts every feature router under /api. Adding a resource means adding one
// line here, not touching the app wiring.
export function createApiRouter(deps) {
  const router = Router();

  router.get("/health", (_req, res) => res.json({ ok: true }));
  router.use("/auth", createAuthRouter(deps));
  router.use("/projects", createProjectRouter(deps));
  router.use("/tasks", createTaskRouter(deps));

  return router;
}
