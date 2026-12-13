import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import mysql from "mysql2/promise";

dotenv.config({ path: [".env.local", ".env"] });

const host = process.env.DB_HOST ?? "127.0.0.1";
const port = Number(process.env.DB_PORT ?? 3306);
const database = process.env.DB_NAME ?? "meralo";
const appUser = process.env.DB_USER ?? "meralo";
const appPassword = process.env.DB_PASSWORD ?? "";
const adminUser = process.env.DB_ADMIN_USER ?? "root";
const adminPassword = process.env.DB_ADMIN_PASSWORD ?? "";
const local = host === "localhost" || host === "127.0.0.1" || host === "::1";

function assertSafeIdentifier(value, label) {
  if (!/^[A-Za-z0-9_]+$/.test(value)) {
    throw new Error(`${label} may only contain letters, numbers and underscores: ${value}`);
  }
}

function log(message) {
  console.log(`[db:setup] ${message}`);
}

async function main() {
  assertSafeIdentifier(database, "DB_NAME");
  assertSafeIdentifier(appUser, "DB_USER");

  if (!appPassword || appPassword.length < 8) {
    throw new Error("Set DB_PASSWORD in .env.local to at least 8 characters before running db:setup.");
  }

  log(`connecting as admin '${adminUser}' to ${host}:${port}`);
  const admin = await mysql.createConnection({
    host,
    port,
    user: adminUser,
    password: adminPassword,
    multipleStatements: true,
    allowPublicKeyRetrieval: local,
  });

  try {
    log(`creating database '${database}' if needed`);
    await admin.query(
      `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );

    const hosts = ["localhost", "127.0.0.1"];
    for (const h of hosts) {
      log(`creating app user '${appUser}'@'${h}' if needed`);
      await admin.query(
        `CREATE USER IF NOT EXISTS ${admin.escape(appUser)}@${admin.escape(h)} IDENTIFIED BY ${admin.escape(appPassword)}`
      );
      await admin.query(
        `ALTER USER ${admin.escape(appUser)}@${admin.escape(h)} IDENTIFIED BY ${admin.escape(appPassword)}`
      );
      await admin.query(
        `GRANT ALL PRIVILEGES ON \`${database}\`.* TO ${admin.escape(appUser)}@${admin.escape(h)}`
      );
    }
    await admin.query("FLUSH PRIVILEGES");
  } finally {
    await admin.end();
  }

  log("connecting as application user to apply schema");
  const app = await mysql.createConnection({
    host,
    port,
    user: appUser,
    password: appPassword,
    database,
    multipleStatements: true,
    allowPublicKeyRetrieval: local,
  });

  try {
    const schemaPath = path.join(process.cwd(), "sql", "schema.sql");
    const schema = fs.readFileSync(schemaPath, "utf8");
    await app.query(schema);
    log("schema applied");
  } finally {
    await app.end();
  }

  log("done. Next: npm run db:seed (optional demo data) then npm run dev");
}

main().catch((error) => {
  console.error(`[db:setup] failed: ${error.message}`);
  if (error.code === "ER_ACCESS_DENIED_ERROR") {
    console.error("[db:setup] Check DB_ADMIN_USER / DB_ADMIN_PASSWORD in .env.local.");
  }
  process.exitCode = 1;
});
