const toProject = (row) => {
  if (!row) return undefined;
  return {
    id: row.id,
    ownerId: row.owner_id,
    name: row.name,
    description: row.description,
    createdAt: row.created_at,
    taskCount: row.task_count,
    doneCount: row.done_count,
  };
};

export function createProjectRepository(db) {
  const insertStmt = db.prepare(
    "INSERT INTO projects (owner_id, name, description) VALUES (?, ?, ?)"
  );
  const selectByIdStmt = db.prepare(`
    SELECT p.*,
      (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id) AS task_count,
      (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id AND t.status = 'done') AS done_count
    FROM projects p
    WHERE p.id = ?
  `);
  const listByOwnerStmt = db.prepare(`
    SELECT p.*,
      (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id) AS task_count,
      (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id AND t.status = 'done') AS done_count
    FROM projects p
    WHERE p.owner_id = ?
    ORDER BY p.created_at DESC, p.id DESC
  `);
  const updateStmt = db.prepare("UPDATE projects SET name = ?, description = ? WHERE id = ?");
  const deleteStmt = db.prepare("DELETE FROM projects WHERE id = ?");

  return {
    create({ ownerId, name, description }) {
      const { lastInsertRowid } = insertStmt.run(ownerId, name, description);
      return toProject(selectByIdStmt.get(lastInsertRowid));
    },
    findById(id) {
      return toProject(selectByIdStmt.get(id));
    },
    listByOwner(ownerId) {
      return listByOwnerStmt.all(ownerId).map(toProject);
    },
    update(id, { name, description }) {
      updateStmt.run(name, description, id);
      return toProject(selectByIdStmt.get(id));
    },
    remove(id) {
      return deleteStmt.run(id).changes;
    },
  };
}
