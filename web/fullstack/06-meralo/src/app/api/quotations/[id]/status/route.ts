import { NextResponse } from "next/server";
import { z } from "zod";
import { ApiError, errorResponse, readJson, requireUser } from "@/lib/api";
import { updateStatus } from "@/lib/services/quotation.service";
import { statusSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

const schema = z.object({ status: statusSchema });

function parseId(value: string): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, "Invalid quotation id.");
  }
  return id;
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const id = parseId(params.id);
    const input = await readJson(request, schema);
    await updateStatus(user.business.id, id, input.status);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
