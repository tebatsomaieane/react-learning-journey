import { asyncHandler } from "../utils/errors.js";

export function createProjectController({ projectService }) {
  return {
    list: asyncHandler((req, res) => {
      res.json({ data: projectService.list(req.user.id) });
    }),

    create: asyncHandler((req, res) => {
      const project = projectService.create(req.user.id, req.validated.body);
      res.status(201).json({ data: project });
    }),

    get: asyncHandler((req, res) => {
      res.json({ data: projectService.get(req.validated.params.id, req.user.id) });
    }),

    update: asyncHandler((req, res) => {
      const project = projectService.update(
        req.validated.params.id,
        req.user.id,
        req.validated.body
      );
      res.json({ data: project });
    }),

    remove: asyncHandler((req, res) => {
      projectService.remove(req.validated.params.id, req.user.id);
      res.status(204).end();
    }),
  };
}
