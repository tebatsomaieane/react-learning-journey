import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { loginSchema, registerSchema } from "../validation/auth.validation.js";

export function createAuthRouter({ authController, authenticate }) {
  const router = Router();

  router.post("/register", validate(registerSchema), authController.register);
  router.post("/login", validate(loginSchema), authController.login);
  router.get("/me", authenticate, authController.me);

  return router;
}
