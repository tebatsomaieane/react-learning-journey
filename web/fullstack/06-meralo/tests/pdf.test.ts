import { describe, expect, it } from "vitest";
import { buildQuotationPdf, type QuotationPdfData } from "@/lib/pdf";
import type { QuotationItem } from "@/lib/types";

function makeData(overrides: Partial<QuotationPdfData> = {}): QuotationPdfData {
  const items: QuotationItem[] = [
    {
      id: 1,
      quotationId: 1,
      description: "Plumbing materials",
      quantity: 1,
      unitPrice: 450,
      lineTotal: 450,
      sortOrder: 0,
    },
    {
      id: 2,
      quotationId: 1,
      description: "Labour",
      quantity: 1,
      unitPrice: 300,
      lineTotal: 300,
      sortOrder: 1,
    },
    {
      id: 3,
      quotationId: 1,
      description: "Transport",
      quantity: 1,
      unitPrice: 100,
      lineTotal: 100,
      sortOrder: 2,
    },
  ];

  return {
    business: {
      id: 1,
      userId: 1,
      name: "Thabo Plumbing & Repairs",
      phone: "+266 5800 1234",
      email: "thabo@meralo.ls",
      address: "Main Street, Hlotse, Leribe",
      logoUrl: null,
      nextQuoteNumber: 4,
    },
    quotation: {
      id: 1,
      businessId: 1,
      customerId: 1,
      reference: "QT-0001",
      status: "sent",
      issueDate: "2026-12-01",
      validUntil: "2026-12-15",
      description: "Repair of bathroom plumbing, including replacement of damaged fittings.",
      terms: "Prices include materials and labour as listed. This quotation is not a tax invoice.",
      discount: 0,
      subtotal: 850,
      total: 850,
      language: "en",
      createdAt: "2026-12-01 09:00:00",
      updatedAt: "2026-12-01 09:00:00",
    },
    customer: {
      id: 1,
      businessId: 1,
      name: "John M.",
      phone: "+266 5811 2044",
      email: "john.m@example.ls",
      address: "Ha Hlalele, Leribe",
      createdAt: "2026-11-20 09:00:00",
    },
    items,
    lang: "en",
    ...overrides,
  };
}

describe("buildQuotationPdf", () => {
  it("returns a valid PDF buffer in English", async () => {
    const buffer = await buildQuotationPdf(makeData());
    expect(Buffer.isBuffer(buffer)).toBe(true);
    expect(buffer.subarray(0, 5).toString()).toBe("%PDF-");
    expect(buffer.length).toBeGreaterThan(1000);
  });

  it("returns a valid PDF buffer in Sesotho", async () => {
    const buffer = await buildQuotationPdf(makeData({ lang: "st" }));
    expect(buffer.subarray(0, 5).toString()).toBe("%PDF-");
    expect(buffer.length).toBeGreaterThan(1000);
  });

  it("handles a discount and many items across pages", async () => {
    const data = makeData();
    const manyItems: QuotationItem[] = Array.from({ length: 45 }, (_, index) => ({
      id: index + 10,
      quotationId: 1,
      description: `Item ${index + 1} — materials and labour for the job`,
      quantity: index + 1,
      unitPrice: 25,
      lineTotal: (index + 1) * 25,
      sortOrder: index,
    }));

    const buffer = await buildQuotationPdf({
      ...data,
      quotation: { ...data.quotation, discount: 50, subtotal: 5000, total: 4950 },
      items: manyItems,
    });

    expect(buffer.subarray(0, 5).toString()).toBe("%PDF-");
    expect(buffer.length).toBeGreaterThan(2000);
  });
});
