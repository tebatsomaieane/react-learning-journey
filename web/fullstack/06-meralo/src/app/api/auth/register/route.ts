import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth";
import { errorResponse, readJson } from "@/lib/api";
import { register } from "@/lib/services/auth.service";
import { registerSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const input = await readJson(request, registerSchema);
    const userId = await register(input);
    await createSession(userId);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
