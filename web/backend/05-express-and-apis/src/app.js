// Composition root: build repositories -> services -> controllers -> routes and
// assemble the Express app. Passing `db` and `config` in makes the app testable
// with an in-memory database and a throwaway JWT secret.
import express from "express";
import { createUserRepository } from "./repositories/user.repository.js";
import { createProjectRepository } from "./repositories/project.repository.js";
import { createTaskRepository } from "./repositories/task.repository.js";
import { createAuthService } from "./services/auth.service.js";
import { createProjectService } from "./services/project.service.js";
import { createTaskService } from "./services/task.service.js";
import { createAuthController } from "./controllers/auth.controller.js";
import { createProjectController } from "./controllers/project.controller.js";
import { createTaskController } from "./controllers/task.controller.js";
import { createAuthenticate } from "./middleware/authenticate.js";
import { errorHandler, notFound } from "./middleware/errors.js";
import { createApiRouter } from "./routes/index.js";
import { verifyToken } from "./utils/token.js";

export function createApp({ db, config }) {
  // Data access.
  const userRepository = createUserRepository(db);
  const projectRepository = createProjectRepository(db);
  const taskRepository = createTaskRepository(db);

  // Business logic.
  const authService = createAuthService({
    userRepository,
    jwtSecret: config.jwtSecret,
    jwtExpiresIn: config.jwtExpiresIn,
  });
  const projectService = createProjectService({ projectRepository });
  const taskService = createTaskService({ taskRepository, projectService });

  // HTTP adapters.
  const authController = createAuthController({ authService });
  const projectController = createProjectController({ projectService });
  const taskController = createTaskController({ taskService });

  const authenticate = createAuthenticate({
    verifyToken,
    jwtSecret: config.jwtSecret,
  });

  const app = express();
  app.use(express.json());

  app.use(
    "/api",
    createApiRouter({
      authController,
      projectController,
      taskController,
      authenticate,
    })
  );

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
