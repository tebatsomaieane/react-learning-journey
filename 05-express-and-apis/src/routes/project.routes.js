import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { idParamSchema, projectIdParamSchema } from "../validation/common.validation.js";
import { createProjectSchema, updateProjectSchema } from "../validation/project.validation.js";
import { createTaskSchema, listTasksQuerySchema } from "../validation/task.validation.js";

export function createProjectRouter({ projectController, taskController, authenticate }) {
  const router = Router();

  // Every project route requires a logged-in user.
  router.use(authenticate);

  router.get("/", projectController.list);
  router.post("/", validate(createProjectSchema), projectController.create);

  // Nested task routes: a project's tasks.
  router.get(
    "/:projectId/tasks",
    validate(projectIdParamSchema, "params"),
    validate(listTasksQuerySchema, "query"),
    taskController.list
  );
  router.post(
    "/:projectId/tasks",
    validate(projectIdParamSchema, "params"),
    validate(createTaskSchema),
    taskController.create
  );

  // Single project routes.
  router.get("/:id", validate(idParamSchema, "params"), projectController.get);
  router.patch(
    "/:id",
    validate(idParamSchema, "params"),
    validate(updateProjectSchema),
    projectController.update
  );
  router.delete("/:id", validate(idParamSchema, "params"), projectController.remove);

  return router;
}
