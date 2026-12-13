import { describe, expect, it } from "vitest";
import { computeTotals, formatMoney, lineTotal, round2 } from "@/lib/money";

describe("round2", () => {
  it("rounds to two decimals", () => {
    expect(round2(1.005)).toBe(1.01);
    expect(round2(0.1 + 0.2)).toBe(0.3);
    expect(round2(2.345)).toBe(2.35);
  });
});

describe("lineTotal", () => {
  it("multiplies quantity by unit price safely", () => {
    expect(lineTotal(5, 120)).toBe(600);
    expect(lineTotal(3, 0.1)).toBe(0.3);
    expect(lineTotal(200, 3)).toBe(600);
  });
});

describe("computeTotals", () => {
  it("sums line items into a subtotal and total", () => {
    const totals = computeTotals([
      { quantity: 1, unitPrice: 450 },
      { quantity: 1, unitPrice: 300 },
      { quantity: 1, unitPrice: 100 },
    ]);
    expect(totals).toEqual({ subtotal: 850, discount: 0, total: 850 });
  });

  it("applies a discount", () => {
    const totals = computeTotals([{ quantity: 2, unitPrice: 500 }], 150);
    expect(totals).toEqual({ subtotal: 1000, discount: 150, total: 850 });
  });

  it("never lets the discount exceed the subtotal or go negative", () => {
    expect(computeTotals([{ quantity: 1, unitPrice: 100 }], 500)).toEqual({
      subtotal: 100,
      discount: 100,
      total: 0,
    });
    expect(computeTotals([{ quantity: 1, unitPrice: 100 }], -50)).toEqual({
      subtotal: 100,
      discount: 0,
      total: 100,
    });
  });

  it("handles quantities with decimals", () => {
    const totals = computeTotals([{ quantity: 1.5, unitPrice: 100 }]);
    expect(totals.subtotal).toBe(150);
  });
});

describe("formatMoney", () => {
  it("uses the Maloti symbol and two decimals", () => {
    expect(formatMoney(850)).toBe("M850.00");
    expect(formatMoney(2400)).toBe("M2,400.00");
    expect(formatMoney(0)).toBe("M0.00");
    expect(formatMoney(1234.5)).toBe("M1,234.50");
  });
});
