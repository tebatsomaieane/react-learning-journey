import { NextRequest, NextResponse } from "next/server";
import { ApiError, errorResponse, requireUser } from "@/lib/api";
import { getBusiness } from "@/lib/services/business.service";
import { getQuotation } from "@/lib/services/quotation.service";
import { buildQuotationPdf } from "@/lib/pdf";
import type { Lang } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function parseId(value: string): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, "Invalid quotation id.");
  }
  return id;
}

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const id = parseId(params.id);
    const quotation = await getQuotation(user.business.id, id);
    if (!quotation) throw new ApiError(404, "Quotation not found.");

    const langParam = request.nextUrl.searchParams.get("lang");
    const lang: Lang = langParam === "st" || langParam === "en" ? langParam : quotation.language;
    const business = await getBusiness(user.business.id);

    const pdf = await buildQuotationPdf({
      business,
      quotation,
      customer: quotation.customer,
      items: quotation.items,
      lang,
    });

    const disposition = request.nextUrl.searchParams.get("download") === "1" ? "attachment" : "inline";

    return new NextResponse(pdf as unknown as BodyInit, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${disposition}; filename="${quotation.reference}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
