import type { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { getPool } from "@/lib/db";
import { ApiError } from "@/lib/api";
import { computeTotals } from "@/lib/money";
import { addDays, effectiveStatus, toDateInput } from "@/lib/status";
import {
  emptyToNull,
  mapItem,
  mapQuotation,
  type ItemRow,
  type QuotationRow,
} from "@/lib/rows";
import type {
  QuotationDetail,
  QuotationInput,
  QuotationSummary,
  QuoteStatus,
} from "@/lib/types";
import type { CustomerInput } from "@/lib/validation";
import { upsertCustomer } from "./customer.service";

export interface ListFilters {
  status?: QuoteStatus | "all";
  q?: string;
}

export async function listQuotations(
  businessId: number,
  filters: ListFilters = {}
): Promise<QuotationSummary[]> {
  const clauses = ["q.business_id = ?"];
  const params: (string | number)[] = [businessId];

  if (filters.q) {
    clauses.push("(q.reference LIKE ? OR c.name LIKE ? OR c.phone LIKE ?)");
    const like = `%${filters.q}%`;
    params.push(like, like, like);
  }

  const [rows] = await getPool().execute<QuotationRow[]>(
    `SELECT q.*, c.name AS customer_name, c.phone AS customer_phone
     FROM quotations q
     JOIN customers c ON c.id = q.customer_id
     WHERE ${clauses.join(" AND ")}
     ORDER BY q.created_at DESC, q.id DESC`,
    params
  );

  const summaries = rows.map((row) => {
    const quotation = mapQuotation(row);
    return {
      ...quotation,
      customerName: row.customer_name ?? "",
      customerPhone: row.customer_phone ?? "",
      effectiveStatus: effectiveStatus(quotation.status, quotation.validUntil),
    };
  });

  if (filters.status && filters.status !== "all") {
    return summaries.filter((item) => item.effectiveStatus === filters.status);
  }
  return summaries;
}

export async function getQuotation(
  businessId: number,
  quotationId: number
): Promise<QuotationDetail | null> {
  const [rows] = await getPool().execute<QuotationRow[]>(
    `SELECT q.*, c.id AS c_id, c.name AS c_name, c.phone AS c_phone,
            c.email AS c_email, c.address AS c_address, c.created_at AS c_created
     FROM quotations q
     JOIN customers c ON c.id = q.customer_id
     WHERE q.business_id = ? AND q.id = ?
     LIMIT 1`,
    [businessId, quotationId]
  );

  const row = rows[0];
  if (!row) return null;

  const [itemRows] = await getPool().execute<ItemRow[]>(
    "SELECT * FROM quotation_items WHERE quotation_id = ? ORDER BY sort_order ASC, id ASC",
    [quotationId]
  );

  const quotation = mapQuotation(row);
  return {
    ...quotation,
    effectiveStatus: effectiveStatus(quotation.status, quotation.validUntil),
    customer: {
      id: row.c_id ?? row.customer_id,
      businessId: row.business_id,
      name: row.c_name ?? "",
      phone: row.c_phone ?? "",
      email: row.c_email ?? null,
      address: row.c_address ?? null,
      createdAt: row.c_created ?? "",
    },
    items: itemRows.map(mapItem),
  };
}

async function nextReference(connection: PoolConnection, businessId: number): Promise<string> {
  const [rows] = await connection.execute<RowDataPacket[]>(
    "SELECT next_quote_number FROM businesses WHERE id = ? FOR UPDATE",
    [businessId]
  );
  const next = Number(rows[0]?.next_quote_number ?? 1);
  await connection.execute(
    "UPDATE businesses SET next_quote_number = next_quote_number + 1 WHERE id = ?",
    [businessId]
  );
  return `QT-${String(next).padStart(4, "0")}`;
}

async function insertItems(
  connection: PoolConnection,
  quotationId: number,
  items: { description: string; quantity: number; unitPrice: number }[]
): Promise<void> {
  for (const [index, item] of items.entries()) {
    const lineTotal = Math.round((item.quantity * item.unitPrice + Number.EPSILON) * 100) / 100;
    await connection.execute(
      "INSERT INTO quotation_items (quotation_id, description, quantity, unit_price, line_total, sort_order) VALUES (?, ?, ?, ?, ?, ?)",
      [quotationId, item.description, item.quantity, item.unitPrice, lineTotal, index]
    );
  }
}

async function resolveCustomerId(
  connection: PoolConnection,
  businessId: number,
  input: QuotationInput
): Promise<number> {
  if (input.customerId) {
    const [rows] = await connection.execute<RowDataPacket[]>(
      "SELECT id FROM customers WHERE business_id = ? AND id = ? LIMIT 1",
      [businessId, input.customerId]
    );
    if (!rows[0]) throw new ApiError(400, "The selected customer was not found.");
    await connection.execute(
      "UPDATE customers SET name = ?, phone = ?, email = ?, address = ? WHERE id = ?",
      [
        input.customer.name,
        input.customer.phone,
        emptyToNull(input.customer.email),
        emptyToNull(input.customer.address),
        input.customerId,
      ]
    );
    return input.customerId;
  }
  return upsertCustomer(connection, businessId, input.customer as CustomerInput);
}

export async function createQuotation(
  businessId: number,
  input: QuotationInput
): Promise<{ id: number; reference: string }> {
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    const customerId = await resolveCustomerId(connection, businessId, input);
    const totals = computeTotals(input.items, input.discount);
    const reference = await nextReference(connection, businessId);

    const [result] = await connection.execute<ResultSetHeader>(
      `INSERT INTO quotations
        (business_id, customer_id, reference, status, issue_date, valid_until, description, terms, discount, subtotal, total, language)
       VALUES (?, ?, ?, 'draft', ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        businessId,
        customerId,
        reference,
        input.issueDate,
        input.validUntil,
        emptyToNull(input.description),
        emptyToNull(input.terms),
        totals.discount,
        totals.subtotal,
        totals.total,
        input.language,
      ]
    );

    await insertItems(connection, result.insertId, input.items);
    await connection.commit();
    return { id: result.insertId, reference };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function updateQuotation(
  businessId: number,
  quotationId: number,
  input: QuotationInput
): Promise<{ id: number; reference: string }> {
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();

    const [rows] = await connection.execute<QuotationRow[]>(
      "SELECT id, reference, customer_id FROM quotations WHERE business_id = ? AND id = ? LIMIT 1",
      [businessId, quotationId]
    );
    const existing = rows[0];
    if (!existing) throw new ApiError(404, "Quotation not found.");

    await connection.execute(
      "UPDATE customers SET name = ?, phone = ?, email = ?, address = ? WHERE id = ?",
      [
        input.customer.name,
        input.customer.phone,
        emptyToNull(input.customer.email),
        emptyToNull(input.customer.address),
        existing.customer_id,
      ]
    );

    const totals = computeTotals(input.items, input.discount);
    await connection.execute(
      `UPDATE quotations
       SET issue_date = ?, valid_until = ?, description = ?, terms = ?, discount = ?,
           subtotal = ?, total = ?, language = ?
       WHERE business_id = ? AND id = ?`,
      [
        input.issueDate,
        input.validUntil,
        emptyToNull(input.description),
        emptyToNull(input.terms),
        totals.discount,
        totals.subtotal,
        totals.total,
        input.language,
        businessId,
        quotationId,
      ]
    );

    await connection.execute("DELETE FROM quotation_items WHERE quotation_id = ?", [quotationId]);
    await insertItems(connection, quotationId, input.items);

    await connection.commit();
    return { id: quotationId, reference: existing.reference };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function updateStatus(
  businessId: number,
  quotationId: number,
  status: QuoteStatus
): Promise<void> {
  const [result] = await getPool().execute<ResultSetHeader>(
    "UPDATE quotations SET status = ? WHERE business_id = ? AND id = ?",
    [status, businessId, quotationId]
  );
  if (result.affectedRows === 0) {
    throw new ApiError(404, "Quotation not found.");
  }
}

export async function duplicateQuotation(
  businessId: number,
  quotationId: number
): Promise<{ id: number; reference: string }> {
  const original = await getQuotation(businessId, quotationId);
  if (!original) throw new ApiError(404, "Quotation not found.");

  const issueDate = toDateInput();
  return createQuotation(businessId, {
    customerId: original.customerId,
    customer: {
      name: original.customer.name,
      phone: original.customer.phone,
      email: original.customer.email ?? "",
      address: original.customer.address ?? "",
    },
    issueDate,
    validUntil: addDays(issueDate, 14),
    description: original.description ?? "",
    terms: original.terms ?? "",
    discount: original.discount,
    language: original.language,
    items: original.items.map((item) => ({
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    })),
  });
}

export async function deleteQuotation(
  businessId: number,
  quotationId: number
): Promise<void> {
  const [result] = await getPool().execute<ResultSetHeader>(
    "DELETE FROM quotations WHERE business_id = ? AND id = ?",
    [businessId, quotationId]
  );
  if (result.affectedRows === 0) {
    throw new ApiError(404, "Quotation not found.");
  }
}
