import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { getPool } from "@/lib/db";
import { ApiError } from "@/lib/api";
import { hashPassword, verifyPassword } from "@/lib/auth";
import type { Lang } from "@/lib/types";
import type { LoginInput, RegisterInput } from "@/lib/validation";

const DUMMY_PASSWORD_HASH = "$2a$10$36QC6qMaahd20rlUYSyNmeFlFzFOSsWMKgVjzODFPzop1ngL3sLfC";

interface UserRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  language: Lang;
}

export async function register(input: RegisterInput): Promise<number> {
  const pool = getPool();

  const [existing] = await pool.execute<UserRow[]>(
    "SELECT id FROM users WHERE email = ? LIMIT 1",
    [input.email]
  );
  if (existing[0]) {
    throw new ApiError(409, "An account with this email already exists.");
  }

  const passwordHash = await hashPassword(input.password);
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();
    const [userResult] = await connection.execute<ResultSetHeader>(
      "INSERT INTO users (name, email, password_hash, language) VALUES (?, ?, ?, ?)",
      [input.name, input.email, passwordHash, "en"]
    );
    const userId = userResult.insertId;

    await connection.execute(
      "INSERT INTO businesses (user_id, name, phone, next_quote_number) VALUES (?, ?, ?, 1)",
      [userId, input.businessName, input.phone]
    );

    await connection.commit();
    return userId;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function login(input: LoginInput): Promise<number> {
  const [rows] = await getPool().execute<UserRow[]>(
    "SELECT id, name, email, password_hash, language FROM users WHERE email = ? LIMIT 1",
    [input.email]
  );

  const user = rows[0];
  const valid = await verifyPassword(input.password, user?.password_hash ?? DUMMY_PASSWORD_HASH);
  if (!user || !valid) {
    throw new ApiError(401, "Email or password is incorrect.");
  }

  return user.id;
}

export async function updateLanguage(userId: number, language: Lang): Promise<void> {
  await getPool().execute("UPDATE users SET language = ? WHERE id = ?", [language, userId]);
}
