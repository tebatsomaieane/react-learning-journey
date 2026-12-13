export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatMoney(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  const rounded = round2(safe);
  const sign = rounded < 0 ? "-" : "";
  const amount = Math.abs(rounded).toLocaleString("en-LS", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${sign}M${amount}`;
}

export function formatNumber(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return safe.toLocaleString("en-LS", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

export function lineTotal(quantity: number, unitPrice: number): number {
  return round2(quantity * unitPrice);
}

export interface TotalsInput {
  quantity: number;
  unitPrice: number;
}

export interface Totals {
  subtotal: number;
  discount: number;
  total: number;
}

export function computeTotals(items: TotalsInput[], discount = 0): Totals {
  const subtotal = round2(
    items.reduce((sum, item) => sum + round2(item.quantity * item.unitPrice), 0)
  );
  const appliedDiscount = round2(Math.min(Math.max(discount, 0), subtotal));
  const total = round2(subtotal - appliedDiscount);
  return { subtotal, discount: appliedDiscount, total };
}

export function parseAmount(value: string | number): number {
  const numeric = typeof value === "number" ? value : Number.parseFloat(value);
  return Number.isFinite(numeric) ? round2(numeric) : 0;
}
