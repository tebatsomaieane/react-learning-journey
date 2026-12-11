import { NextResponse } from "next/server";
import type { ZodType } from "zod";
import { loadCurrentUser } from "./auth";
import type { SessionUser } from "./types";

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = "ApiError";
  }
}

export async function requireUser(): Promise<SessionUser> {
  const user = await loadCurrentUser();
  if (!user) {
    throw new ApiError(401, "Please sign in to continue.");
  }
  return user;
}

const MAX_BODY_BYTES = 1_000_000;

export async function readJson<T>(request: Request, schema: ZodType<T>): Promise<T> {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    throw new ApiError(413, "The request is too large.");
  }

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    throw new ApiError(400, "The request body could not be read.");
  }
  if (raw.length > MAX_BODY_BYTES) {
    throw new ApiError(413, "The request is too large.");
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    throw new ApiError(400, "The request body is not valid JSON.");
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new ApiError(400, parsed.error.issues[0]?.message ?? "Please check the form and try again.");
  }
  return parsed.data;
}

export function errorResponse(error: unknown): NextResponse {
  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }

  const mysqlError = error as { code?: string };
  if (mysqlError?.code === "ER_DUP_ENTRY") {
    return NextResponse.json({ error: "That record already exists." }, { status: 409 });
  }
  if (mysqlError?.code === "ER_ROW_IS_REFERENCED_2") {
    return NextResponse.json(
      { error: "This record is in use and cannot be deleted." },
      { status: 409 }
    );
  }

  console.error("[api]", error);
  return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
}
