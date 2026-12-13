import type { PoolConnection, ResultSetHeader } from "mysql2/promise";
import { getPool } from "@/lib/db";
import { ApiError } from "@/lib/api";
import {
  emptyToNull,
  mapCustomer,
  type CustomerRow,
} from "@/lib/rows";
import type { Customer, CustomerWithStats } from "@/lib/types";
import type { CustomerInput } from "@/lib/validation";

export async function listCustomers(businessId: number): Promise<CustomerWithStats[]> {
  const [rows] = await getPool().execute<CustomerRow[]>(
    `SELECT c.*, COUNT(q.id) AS quotation_count, COALESCE(SUM(q.total), 0) AS total_value
     FROM customers c
     LEFT JOIN quotations q ON q.customer_id = c.id
     WHERE c.business_id = ?
     GROUP BY c.id
     ORDER BY c.name ASC`,
    [businessId]
  );

  return rows.map((row) => ({
    ...mapCustomer(row),
    quotationCount: Number(row.quotation_count ?? 0),
    totalValue: Number(row.total_value ?? 0),
  }));
}

export async function getCustomer(businessId: number, customerId: number): Promise<Customer> {
  const [rows] = await getPool().execute<CustomerRow[]>(
    "SELECT * FROM customers WHERE business_id = ? AND id = ? LIMIT 1",
    [businessId, customerId]
  );
  const row = rows[0];
  if (!row) throw new ApiError(404, "Customer not found.");
  return mapCustomer(row);
}

export async function createCustomer(
  businessId: number,
  input: CustomerInput
): Promise<Customer> {
  const pool = getPool();
  const [existing] = await pool.execute<CustomerRow[]>(
    "SELECT id FROM customers WHERE business_id = ? AND phone = ? LIMIT 1",
    [businessId, input.phone]
  );
  if (existing[0]) {
    throw new ApiError(409, "A customer with this phone number already exists.");
  }

  const [result] = await pool.execute<ResultSetHeader>(
    "INSERT INTO customers (business_id, name, phone, email, address) VALUES (?, ?, ?, ?, ?)",
    [businessId, input.name, input.phone, emptyToNull(input.email), emptyToNull(input.address)]
  );

  return getCustomer(businessId, result.insertId);
}

export async function updateCustomer(
  businessId: number,
  customerId: number,
  input: CustomerInput
): Promise<Customer> {
  await getCustomer(businessId, customerId);
  await getPool().execute(
    "UPDATE customers SET name = ?, phone = ?, email = ?, address = ? WHERE business_id = ? AND id = ?",
    [
      input.name,
      input.phone,
      emptyToNull(input.email),
      emptyToNull(input.address),
      businessId,
      customerId,
    ]
  );
  return getCustomer(businessId, customerId);
}

export async function deleteCustomer(businessId: number, customerId: number): Promise<void> {
  await getCustomer(businessId, customerId);
  try {
    await getPool().execute("DELETE FROM customers WHERE business_id = ? AND id = ?", [
      businessId,
      customerId,
    ]);
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === "ER_ROW_IS_REFERENCED_2") {
      throw new ApiError(409, "This customer has quotations and cannot be deleted.");
    }
    throw error;
  }
}

export async function upsertCustomer(
  connection: PoolConnection,
  businessId: number,
  input: CustomerInput
): Promise<number> {
  const phone = input.phone.trim();
  const [rows] = await connection.execute<CustomerRow[]>(
    "SELECT id FROM customers WHERE business_id = ? AND phone = ? LIMIT 1",
    [businessId, phone]
  );

  const email = emptyToNull(input.email);
  const address = emptyToNull(input.address);
  const existing = rows[0];

  if (existing) {
    await connection.execute(
      "UPDATE customers SET name = ?, email = COALESCE(?, email), address = COALESCE(?, address) WHERE id = ?",
      [input.name, email, address, existing.id]
    );
    return existing.id;
  }

  const [result] = await connection.execute<ResultSetHeader>(
    "INSERT INTO customers (business_id, name, phone, email, address) VALUES (?, ?, ?, ?, ?)",
    [businessId, input.name, phone, email, address]
  );
  return result.insertId;
}
