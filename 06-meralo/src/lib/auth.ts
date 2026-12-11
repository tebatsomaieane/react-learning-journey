import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { cache } from "react";
import type { RowDataPacket } from "mysql2";
import { getPool } from "./db";
import type { Lang, SessionUser } from "./types";

const SESSION_COOKIE = "meralo_session";
const SESSION_SECONDS = 60 * 60 * 24 * 7;

function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret && process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET is required in production.");
  }
  return new TextEncoder().encode(secret ?? "meralo-development-secret-change-me");
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSession(userId: number): Promise<void> {
  const token = await new SignJWT({ uid: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());

  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export function destroySession(): void {
  cookies().delete(SESSION_COOKIE);
}

export async function getSessionUserId(): Promise<number | null> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return typeof payload.uid === "number" ? payload.uid : null;
  } catch {
    return null;
  }
}

interface SessionRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  language: Lang;
  created_at: string;
  b_id: number;
  b_user_id: number;
  b_name: string;
  b_phone: string;
  b_email: string | null;
  b_address: string | null;
  b_logo_url: string | null;
  b_next: number;
}

export async function loadCurrentUser(): Promise<SessionUser | null> {
  const userId = await getSessionUserId();
  if (!userId) return null;

  const [rows] = await getPool().execute<SessionRow[]>(
    `SELECT u.id, u.name, u.email, u.language, u.created_at,
            b.id AS b_id, b.user_id AS b_user_id, b.name AS b_name, b.phone AS b_phone,
            b.email AS b_email, b.address AS b_address, b.logo_url AS b_logo_url,
            b.next_quote_number AS b_next
     FROM users u
     JOIN businesses b ON b.user_id = u.id
     WHERE u.id = ?
     LIMIT 1`,
    [userId]
  );

  const row = rows[0];
  if (!row) return null;

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    language: row.language,
    createdAt: row.created_at,
    business: {
      id: row.b_id,
      userId: row.b_user_id,
      name: row.b_name,
      phone: row.b_phone,
      email: row.b_email,
      address: row.b_address,
      logoUrl: row.b_logo_url,
      nextQuoteNumber: row.b_next,
    },
  };
}

export const getCurrentUser = cache(loadCurrentUser);
