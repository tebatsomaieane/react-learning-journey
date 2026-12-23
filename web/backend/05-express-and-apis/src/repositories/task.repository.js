const toTask = (row) =>
  row && {
    id: row.id,
    projectId: row.project_id,
    title: row.title,
    notes: row.notes,
    status: row.status,
    priority: row.priority,
    dueDate: row.due_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };

// Sorting is dynamic, so map allowed sort keys to fixed SQL expressions. User
// input never becomes a column name, which prevents SQL injection.
const SORT_EXPRESSIONS = {
  created_at: "created_at",
  due_date: "due_date",
  priority: "CASE priority WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END",
  title: "title COLLATE NOCASE",
};

const UPDATE_COLUMNS = {
  title: "title",
  notes: "notes",
  status: "status",
  priority: "priority",
  dueDate: "due_date",
};

export function createTaskRepository(db) {
  const insertStmt = db.prepare(
    "INSERT INTO tasks (project_id, title, notes, status, priority, due_date) VALUES (?, ?, ?, ?, ?, ?)"
  );
  const selectByIdStmt = db.prepare("SELECT * FROM tasks WHERE id = ?");
  const deleteStmt = db.prepare("DELETE FROM tasks WHERE id = ?");

  return {
    create({ projectId, title, notes, status, priority, dueDate }) {
      const { lastInsertRowid } = insertStmt.run(
        projectId,
        title,
        notes,
        status,
        priority,
        dueDate
      );
      return toTask(selectByIdStmt.get(lastInsertRowid));
    },
    findById(id) {
      return toTask(selectByIdStmt.get(id));
    },
    remove(id) {
      return deleteStmt.run(id).changes;
    },
    listByProject(projectId, { status, priority, sort, order, limit, offset }) {
      const conditions = ["project_id = ?"];
      const filters = [projectId];

      if (status) {
        conditions.push("status = ?");
        filters.push(status);
      }
      if (priority) {
        conditions.push("priority = ?");
        filters.push(priority);
      }

      const where = conditions.join(" AND ");
      const sortExpression = SORT_EXPRESSIONS[sort] || SORT_EXPRESSIONS.created_at;
      const direction = order === "asc" ? "ASC" : "DESC";

      const rows = db
        .prepare(
          `SELECT * FROM tasks WHERE ${where} ORDER BY ${sortExpression} ${direction} LIMIT ? OFFSET ?`
        )
        .all(...filters, limit, offset);

      const { count } = db
        .prepare(`SELECT COUNT(*) AS count FROM tasks WHERE ${where}`)
        .get(...filters);

      return { tasks: rows.map(toTask), total: count };
    },
    update(id, fields) {
      const assignments = [];
      const values = [];

      for (const [field, column] of Object.entries(UPDATE_COLUMNS)) {
        if (fields[field] !== undefined) {
          assignments.push(`${column} = ?`);
          values.push(fields[field]);
        }
      }

      assignments.push("updated_at = datetime('now')");
      db.prepare(`UPDATE tasks SET ${assignments.join(", ")} WHERE id = ?`).run(
        ...values,
        id
      );

      return toTask(selectByIdStmt.get(id));
    },
  };
}
