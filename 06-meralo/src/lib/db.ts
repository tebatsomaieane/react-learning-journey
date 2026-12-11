import mysql from "mysql2/promise";

let pool: mysql.Pool | undefined;

export function getPool(): mysql.Pool {
  if (!pool) {
    const host = process.env.DB_HOST ?? "127.0.0.1";
    const local = host === "localhost" || host === "127.0.0.1" || host === "::1";
    pool = mysql.createPool({
      host,
      port: Number(process.env.DB_PORT ?? 3306),
      user: process.env.DB_USER ?? "meralo",
      password: process.env.DB_PASSWORD ?? "",
      database: process.env.DB_NAME ?? "meralo",
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      decimalNumbers: true,
      dateStrings: true,
      charset: "utf8mb4_unicode_ci",
      allowPublicKeyRetrieval: local,
    });
  }
  return pool;
}
