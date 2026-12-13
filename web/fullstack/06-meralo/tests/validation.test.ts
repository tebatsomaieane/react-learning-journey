import { describe, expect, it } from "vitest";
import { isIsoDate, loginSchema, quotationSchema, registerSchema } from "@/lib/validation";

const validQuotation = {
  customerId: null,
  customer: { name: "John M.", phone: "+266 5811 2044" },
  issueDate: "2026-12-01",
  validUntil: "2026-12-15",
  description: "Repair work",
  terms: "Payment within 7 days",
  discount: 0,
  language: "en" as const,
  items: [{ description: "Labour", quantity: 1, unitPrice: 300 }],
};

describe("registerSchema", () => {
  it("accepts a valid registration", () => {
    const result = registerSchema.safeParse({
      name: "Thabo Mokoena",
      businessName: "Thabo Plumbing",
      phone: "+266 5800 1234",
      email: "thabo@example.ls",
      password: "secret123",
    });
    expect(result.success).toBe(true);
  });

  it("rejects short passwords and bad emails", () => {
    const result = registerSchema.safeParse({
      name: "Thabo",
      businessName: "Thabo Plumbing",
      phone: "+266 5800 1234",
      email: "not-an-email",
      password: "short",
    });
    expect(result.success).toBe(false);
  });
});

describe("loginSchema", () => {
  it("requires an email and password", () => {
    expect(loginSchema.safeParse({ email: "a@b.ls", password: "x" }).success).toBe(true);
    expect(loginSchema.safeParse({ email: "a@b.ls", password: "" }).success).toBe(false);
  });
});

describe("quotationSchema", () => {
  it("accepts a valid quotation", () => {
    const result = quotationSchema.safeParse(validQuotation);
    expect(result.success).toBe(true);
  });

  it("defaults the discount to zero", () => {
    const { discount: _discount, ...withoutDiscount } = validQuotation;
    const result = quotationSchema.safeParse(withoutDiscount);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.discount).toBe(0);
  });

  it("requires at least one item", () => {
    const result = quotationSchema.safeParse({ ...validQuotation, items: [] });
    expect(result.success).toBe(false);
  });

  it("rejects a validity date before the issue date", () => {
    const result = quotationSchema.safeParse({
      ...validQuotation,
      issueDate: "2026-12-15",
      validUntil: "2026-12-01",
    });
    expect(result.success).toBe(false);
  });

  it("rejects impossible calendar dates", () => {
    expect(isIsoDate("2026-02-30")).toBe(false);
    expect(isIsoDate("2026-04-31")).toBe(false);
    expect(isIsoDate("2026-13-01")).toBe(false);
    expect(
      quotationSchema.safeParse({ ...validQuotation, issueDate: "2026-02-30" }).success
    ).toBe(false);
  });

  it("accepts a real leap day", () => {
    expect(isIsoDate("2028-02-29")).toBe(true);
    expect(
      quotationSchema.safeParse({
        ...validQuotation,
        issueDate: "2028-02-29",
        validUntil: "2028-03-15",
      }).success
    ).toBe(true);
  });

  it("rejects negative prices and zero quantities", () => {
    expect(
      quotationSchema.safeParse({
        ...validQuotation,
        items: [{ description: "Labour", quantity: 0, unitPrice: 100 }],
      }).success
    ).toBe(false);
    expect(
      quotationSchema.safeParse({
        ...validQuotation,
        items: [{ description: "Labour", quantity: 1, unitPrice: -1 }],
      }).success
    ).toBe(false);
  });
});
