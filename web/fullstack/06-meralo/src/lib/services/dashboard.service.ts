import type { RowDataPacket } from "mysql2";
import { getPool } from "@/lib/db";
import { effectiveStatus } from "@/lib/status";
import { mapQuotation, type QuotationRow } from "@/lib/rows";
import type { DashboardStats, QuotationSummary } from "@/lib/types";

export interface DashboardData {
  stats: DashboardStats;
  recent: QuotationSummary[];
}

export async function getDashboard(businessId: number): Promise<DashboardData> {
  const pool = getPool();

  const [summaryRows] = await pool.execute<RowDataPacket[]>(
    `SELECT COUNT(*) AS total,
            SUM(CASE WHEN created_at >= DATE_FORMAT(CURDATE(), '%Y-%m-01') THEN 1 ELSE 0 END) AS this_month,
            SUM(CASE WHEN status = 'accepted' THEN total ELSE 0 END) AS accepted_value,
            SUM(CASE WHEN status IN ('draft', 'sent') AND valid_until >= CURDATE() THEN 1 ELSE 0 END) AS pending
     FROM quotations
     WHERE business_id = ?`,
    [businessId]
  );

  const [customerRows] = await pool.execute<RowDataPacket[]>(
    "SELECT COUNT(*) AS customers FROM customers WHERE business_id = ?",
    [businessId]
  );

  const [recentRows] = await pool.execute<QuotationRow[]>(
    `SELECT q.*, c.name AS customer_name, c.phone AS customer_phone
     FROM quotations q
     JOIN customers c ON c.id = q.customer_id
     WHERE q.business_id = ?
     ORDER BY q.created_at DESC, q.id DESC
     LIMIT 5`,
    [businessId]
  );

  const summary = summaryRows[0] as
    | { total?: number | string; this_month?: number | string; accepted_value?: number | string; pending?: number | string }
    | undefined;
  const customerSummary = customerRows[0] as { customers?: number | string } | undefined;

  const stats: DashboardStats = {
    totalQuotations: Number(summary?.total ?? 0),
    thisMonth: Number(summary?.this_month ?? 0),
    acceptedValue: Number(summary?.accepted_value ?? 0),
    pending: Number(summary?.pending ?? 0),
    customers: Number(customerSummary?.customers ?? 0),
  };

  const recent = recentRows.map((row) => {
    const quotation = mapQuotation(row);
    return {
      ...quotation,
      customerName: row.customer_name ?? "",
      customerPhone: row.customer_phone ?? "",
      effectiveStatus: effectiveStatus(quotation.status, quotation.validUntil),
    };
  });

  return { stats, recent };
}
