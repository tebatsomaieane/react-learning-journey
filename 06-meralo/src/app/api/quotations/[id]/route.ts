import { NextResponse } from "next/server";
import { ApiError, errorResponse, readJson, requireUser } from "@/lib/api";
import {
  deleteQuotation,
  getQuotation,
  updateQuotation,
} from "@/lib/services/quotation.service";
import { quotationSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

function parseId(value: string): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, "Invalid quotation id.");
  }
  return id;
}

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const id = parseId(params.id);
    const quotation = await getQuotation(user.business.id, id);
    if (!quotation) throw new ApiError(404, "Quotation not found.");
    return NextResponse.json(quotation);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const id = parseId(params.id);
    const input = await readJson(request, quotationSchema);
    return NextResponse.json(
      await updateQuotation(user.business.id, id, { ...input, discount: input.discount ?? 0 })
    );
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const id = parseId(params.id);
    await deleteQuotation(user.business.id, id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
