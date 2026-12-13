import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { idParamSchema } from "../validation/common.validation.js";
import { updateTaskSchema } from "../validation/task.validation.js";

// Top-level task routes for tasks addressed by their own id.
export function createTaskRouter({ taskController, authenticate }) {
  const router = Router();
  router.use(authenticate);

  router.get("/:id", validate(idParamSchema, "params"), taskController.get);
  router.patch(
    "/:id",
    validate(idParamSchema, "params"),
    validate(updateTaskSchema),
    taskController.update
  );
  router.delete("/:id", validate(idParamSchema, "params"), taskController.remove);

  return router;
}
