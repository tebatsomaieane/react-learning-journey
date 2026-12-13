import { NextRequest, NextResponse } from "next/server";
import { errorResponse, readJson, requireUser } from "@/lib/api";
import { createQuotation, listQuotations } from "@/lib/services/quotation.service";
import { QUOTE_STATUSES } from "@/lib/status";
import { quotationSchema } from "@/lib/validation";
import type { QuoteStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const user = await requireUser();
    const statusParam = request.nextUrl.searchParams.get("status") ?? "all";
    const q = request.nextUrl.searchParams.get("q") ?? "";
    const status =
      statusParam === "all" || QUOTE_STATUSES.includes(statusParam as QuoteStatus)
        ? (statusParam as QuoteStatus | "all")
        : "all";
    return NextResponse.json(await listQuotations(user.business.id, { status, q }));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const input = await readJson(request, quotationSchema);
    const created = await createQuotation(user.business.id, {
      ...input,
      discount: input.discount ?? 0,
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
