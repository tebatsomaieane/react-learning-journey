import { NextResponse } from "next/server";
import { ApiError, errorResponse, readJson, requireUser } from "@/lib/api";
import { deleteCustomer, updateCustomer } from "@/lib/services/customer.service";
import { customerSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

function parseId(value: string): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, "Invalid customer id.");
  }
  return id;
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const id = parseId(params.id);
    const input = await readJson(request, customerSchema);
    return NextResponse.json(await updateCustomer(user.business.id, id, input));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const id = parseId(params.id);
    await deleteCustomer(user.business.id, id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
