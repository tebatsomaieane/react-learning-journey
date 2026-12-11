import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth";
import { errorResponse, readJson } from "@/lib/api";
import { login } from "@/lib/services/auth.service";
import { loginSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const input = await readJson(request, loginSchema);
    const userId = await login(input);
    await createSession(userId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
