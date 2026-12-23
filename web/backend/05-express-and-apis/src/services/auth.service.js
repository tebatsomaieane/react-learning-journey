// Business rules for accounts. Services know nothing about Express: they take
// plain input, talk to repositories, and throw ApiError for expected failures.
import { ApiError } from "../utils/errors.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import { signToken } from "../utils/token.js";

export function createAuthService({ userRepository, jwtSecret, jwtExpiresIn }) {
  const issueToken = (user) =>
    signToken({ sub: user.id, role: user.role }, { secret: jwtSecret, expiresIn: jwtExpiresIn });

  return {
    async register({ name, email, password }) {
      const normalizedEmail = email.toLowerCase();

      if (userRepository.findByEmail(normalizedEmail)) {
        throw new ApiError(409, "An account with this email already exists");
      }

      const user = userRepository.create({
        name,
        email: normalizedEmail,
        passwordHash: await hashPassword(password),
      });

      return { user, token: issueToken(user) };
    },

    async login({ email, password }) {
      const user = userRepository.findByEmail(email.toLowerCase());
      const passwordMatches = user ? await verifyPassword(password, user.passwordHash) : false;

      // Same message for "no such user" and "wrong password" so the response
      // does not reveal which emails are registered.
      if (!passwordMatches) {
        throw new ApiError(401, "Invalid email or password");
      }

      const publicUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      };

      return { user: publicUser, token: issueToken(user) };
    },

    me(userId) {
      const user = userRepository.findById(userId);
      if (!user) throw new ApiError(404, "User not found");
      return user;
    },
  };
}
