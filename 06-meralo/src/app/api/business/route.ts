import { NextResponse } from "next/server";
import { errorResponse, readJson, requireUser } from "@/lib/api";
import { getBusiness, updateBusiness } from "@/lib/services/business.service";
import { businessSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireUser();
    return NextResponse.json(await getBusiness(user.business.id));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PUT(request: Request) {
  try {
    const user = await requireUser();
    const input = await readJson(request, businessSchema);
    return NextResponse.json(await updateBusiness(user.business.id, input));
  } catch (error) {
    return errorResponse(error);
  }
}
