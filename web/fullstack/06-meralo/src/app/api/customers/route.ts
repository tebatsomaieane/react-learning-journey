import { NextResponse } from "next/server";
import { errorResponse, readJson, requireUser } from "@/lib/api";
import { createCustomer, listCustomers } from "@/lib/services/customer.service";
import { customerSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireUser();
    return NextResponse.json(await listCustomers(user.business.id));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const input = await readJson(request, customerSchema);
    return NextResponse.json(await createCustomer(user.business.id, input), { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
