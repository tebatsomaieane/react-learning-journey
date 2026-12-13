// Thin wrapper around jsonwebtoken so the rest of the app does not depend on the
// library's API directly. `sub` is the standard claim for the subject (user id).
import jwt from "jsonwebtoken";

export const signToken = (payload, { secret, expiresIn }) =>
  jwt.sign(payload, secret, { expiresIn });

export const verifyToken = (token, secret) => jwt.verify(token, secret);
