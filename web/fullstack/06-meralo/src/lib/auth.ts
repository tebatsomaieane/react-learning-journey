import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { cache } from "react";
import type { RowDataPacket } from "mysql2";
import { getPool } from "./db";
import {
  getSessionSecret,
  JWT_AUDIENCE,
  JWT_ISSUER,
  SESSION_COOKIE,
  SESSION_SECONDS,
} from "./session";
import type { Lang, SessionUser } from "./types";

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSession(userId: number): Promise<void> {
  const token = await new SignJWT({ uid: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_SECONDS}s`)
    .sign(getSessionSecret());

  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export function destroySession(): void {
  cookies().set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getSessionUserId(): Promise<number | null> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSessionSecret(), {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });
    return typeof payload.uid === "number" && Number.isInteger(payload.uid) && payload.uid > 0
      ? payload.uid
      : null;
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

