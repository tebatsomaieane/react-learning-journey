// Verify the bearer token and attach the caller to the request. Keeping this as
// a factory (instead of importing config directly) makes it easy to inject a
// test secret.
import { ApiError } from "../utils/errors.js";

export function createAuthenticate({ verifyToken, jwtSecret }) {
  return function authenticate(req, _res, next) {
    const header = req.headers.authorization || "";
    const [scheme, token] = header.split(" ");

    if (scheme !== "Bearer" || !token) {
      return next(new ApiError(401, "Missing or invalid Authorization header"));
    }

    try {
      const payload = verifyToken(token, jwtSecret);
      req.user = { id: payload.sub, role: payload.role };
      return next();
    } catch {
      return next(new ApiError(401, "Invalid or expired token"));
    }
  };
}
