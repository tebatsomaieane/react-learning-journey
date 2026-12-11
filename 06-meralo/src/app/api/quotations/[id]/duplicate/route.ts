import { NextResponse } from "next/server";
import { ApiError, errorResponse, requireUser } from "@/lib/api";
import { duplicateQuotation } from "@/lib/services/quotation.service";

export const dynamic = "force-dynamic";

function parseId(value: string): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, "Invalid quotation id.");
  }
  return id;
}

export async function POST(_request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const id = parseId(params.id);
    return NextResponse.json(await duplicateQuotation(user.business.id, id), { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
