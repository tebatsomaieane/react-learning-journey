// Projects are always scoped to their owner. A missing project and a project
// owned by someone else both return 404 so ids cannot be probed across accounts.
import { ApiError } from "../utils/errors.js";

export function createProjectService({ projectRepository }) {
  function getOwned(projectId, ownerId) {
    const project = projectRepository.findById(projectId);
    if (!project || project.ownerId !== ownerId) {
      throw new ApiError(404, "Project not found");
    }
    return project;
  }

  return {
    list(ownerId) {
      return projectRepository.listByOwner(ownerId);
    },

    create(ownerId, { name, description }) {
      return projectRepository.create({ ownerId, name, description });
    },

    get(projectId, ownerId) {
      return getOwned(projectId, ownerId);
    },

    update(projectId, ownerId, changes) {
      const project = getOwned(projectId, ownerId);
      return projectRepository.update(project.id, {
        name: changes.name ?? project.name,
        description: changes.description ?? project.description,
      });
    },

    remove(projectId, ownerId) {
      const project = getOwned(projectId, ownerId);
      projectRepository.remove(project.id);
    },
  };
}
