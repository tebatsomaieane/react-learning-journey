import { asyncHandler } from "../utils/errors.js";

export function createTaskController({ taskService }) {
  return {
    list: asyncHandler((req, res) => {
      const result = taskService.list(
        req.validated.params.projectId,
        req.user.id,
        req.validated.query
      );
      res.json(result);
    }),

    create: asyncHandler((req, res) => {
      const task = taskService.create(
        req.validated.params.projectId,
        req.user.id,
        req.validated.body
      );
      res.status(201).json({ data: task });
    }),

    get: asyncHandler((req, res) => {
      res.json({ data: taskService.get(req.validated.params.id, req.user.id) });
    }),

    update: asyncHandler((req, res) => {
      const task = taskService.update(
        req.validated.params.id,
        req.user.id,
        req.validated.body
      );
      res.json({ data: task });
    }),

    remove: asyncHandler((req, res) => {
      taskService.remove(req.validated.params.id, req.user.id);
      res.status(204).end();
    }),
  };
}
