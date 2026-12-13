// Controllers translate HTTP to service calls and back. They read only
// validated input (req.validated) and never contain business rules.
import { asyncHandler } from "../utils/errors.js";

export function createAuthController({ authService }) {
  return {
    register: asyncHandler(async (req, res) => {
      const result = await authService.register(req.validated.body);
      res.status(201).json(result);
    }),

    login: asyncHandler(async (req, res) => {
      res.json(await authService.login(req.validated.body));
    }),

    me: asyncHandler(async (req, res) => {
      res.json({ user: authService.me(req.user.id) });
    }),
  };
}
