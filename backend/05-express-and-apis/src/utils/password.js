// Password hashing is a server-only concern. We never store raw passwords and
// never return the hash in a response.
import bcrypt from "bcryptjs";

const SALT_ROUNDS = 10;

export const hashPassword = (plain) => bcrypt.hash(plain, SALT_ROUNDS);

export const verifyPassword = (plain, hash) => bcrypt.compare(plain, hash);
