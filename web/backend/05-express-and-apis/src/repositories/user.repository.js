// Map database rows (snake_case, null-prototype objects) to clean API objects.
const toPublicUser = (row) =>
  row && {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    createdAt: row.created_at,
  };

const toAuthUser = (row) => row && { ...toPublicUser(row), passwordHash: row.password_hash };

export function createUserRepository(db) {
  const insertStmt = db.prepare(
    "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)"
  );
  const selectByIdStmt = db.prepare(
    "SELECT id, name, email, role, created_at FROM users WHERE id = ?"
  );
  const selectByEmailStmt = db.prepare("SELECT * FROM users WHERE email = ?");

  return {
    create({ name, email, passwordHash }) {
      const { lastInsertRowid } = insertStmt.run(name, email, passwordHash);
      return toPublicUser(selectByIdStmt.get(lastInsertRowid));
    },
    findById(id) {
      return toPublicUser(selectByIdStmt.get(id));
    },
    // Returns the password hash - only the auth service should call this.
    findByEmail(email) {
      return toAuthUser(selectByEmailStmt.get(email));
    },
  };
}
