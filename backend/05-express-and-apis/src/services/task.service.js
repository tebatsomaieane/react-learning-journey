// Tasks live inside projects, so access is checked by first confirming the
// caller owns the parent project.
import { ApiError } from "../utils/errors.js";

export function createTaskService({ taskRepository, projectService }) {
  function getOwnedTask(taskId, ownerId) {
    const task = taskRepository.findById(taskId);
    if (!task) throw new ApiError(404, "Task not found");

    // Throws 404 if the caller does not own the project this task belongs to.
    projectService.get(task.projectId, ownerId);
    return task;
  }

  return {
    list(projectId, ownerId, query) {
      projectService.get(projectId, ownerId);

      const { page, limit } = query;
      const offset = (page - 1) * limit;
      const { tasks, total } = taskRepository.listByProject(projectId, {
        ...query,
        limit,
        offset,
      });

      return {
        data: tasks,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / limit)),
        },
      };
    },

    create(projectId, ownerId, data) {
      projectService.get(projectId, ownerId);
      return taskRepository.create({ projectId, ...data });
    },

    get(taskId, ownerId) {
      return getOwnedTask(taskId, ownerId);
    },

    update(taskId, ownerId, changes) {
      const task = getOwnedTask(taskId, ownerId);
      return taskRepository.update(task.id, changes);
    },

    remove(taskId, ownerId) {
      const task = getOwnedTask(taskId, ownerId);
      taskRepository.remove(task.id);
    },
  };
}
