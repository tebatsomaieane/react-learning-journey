const isProduction = process.env.NODE_ENV === "production";

export const SESSION_COOKIE = isProduction ? "__Host-meralo_session" : "meralo_session";
export const SESSION_SECONDS = 60 * 60 * 8;
export const JWT_ISSUER = "meralo";
export const JWT_AUDIENCE = "meralo-app";

const DEVELOPMENT_SECRET = "meralo-development-secret-change-me";

export function getSessionSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (process.env.NODE_ENV === "production" && (!secret || secret.length < 32)) {
    throw new Error("JWT_SECRET must be at least 32 characters in production.");
  }
  return new TextEncoder().encode(secret ?? DEVELOPMENT_SECRET);
}
