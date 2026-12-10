// Central configuration. Everything is read from the environment so the same
// code runs locally, in tests, and in production without edits.
export function loadConfig(env = process.env) {
  return {
    port: Number(env.PORT || 4000),
    nodeEnv: env.NODE_ENV || "development",
    jwtSecret: env.JWT_SECRET || "dev-only-insecure-secret",
    jwtExpiresIn: env.JWT_EXPIRES_IN || "7d",
    dbFile: env.DB_FILE || "data/tasks.sqlite",
  };
}
