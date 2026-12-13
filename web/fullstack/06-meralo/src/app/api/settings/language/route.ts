import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { errorResponse, readJson, requireUser } from "@/lib/api";
import { LANG_COOKIE } from "@/lib/lang";
import { updateLanguage } from "@/lib/services/auth.service";
import { languageSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request) {
  try {
    const user = await requireUser();
    const input = await readJson(request, languageSchema);
    await updateLanguage(user.id, input.language);
    cookies().set(LANG_COOKIE, input.language, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      sameSite: "strict",
      maxAge: 60 * 60 * 24 * 365,
    });
    return NextResponse.json({ ok: true, language: input.language });
  } catch (error) {
    return errorResponse(error);
  }
}

