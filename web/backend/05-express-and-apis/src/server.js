// Process entry point: load config, open the database, listen, and shut down
// cleanly. Keeping this separate from app.js means tests can import the app
// without starting a real server.
import { mkdirSync } from "node:fs";
import path from "node:path";
import { loadConfig } from "./config.js";
import { createDatabase } from "./db/index.js";
import { createApp } from "./app.js";

const config = loadConfig();

// Make sure the folder for the SQLite file exists (unless using :memory:).
if (config.dbFile !== ":memory:") {
  mkdirSync(path.dirname(config.dbFile), { recursive: true });
}

const db = createDatabase(config.dbFile);
const app = createApp({ db, config });

const server = app.listen(config.port, () => {
  console.log(
    `Task Manager API running at http://localhost:${config.port} (${config.nodeEnv})`
  );
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
