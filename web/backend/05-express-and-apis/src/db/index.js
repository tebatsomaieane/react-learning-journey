// Uses Node's built-in SQLite driver (`node:sqlite`, Node 22.5+), so there is
// no native dependency to compile. Tests pass ":memory:" for a throwaway database.
import { DatabaseSync } from "node:sqlite";
import { schema } from "./schema.js";

export function createDatabase(filename = ":memory:") {
  const db = new DatabaseSync(filename);

  // SQLite disables foreign keys by default per connection; turn them on so the
  // ON DELETE CASCADE rules in the schema actually apply.
  db.exec("PRAGMA foreign_keys = ON");
  db.exec(schema);

  return db;
}
