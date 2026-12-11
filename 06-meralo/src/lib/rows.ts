import type { RowDataPacket } from "mysql2";
import type {
  Business,
  Customer,
  Lang,
  Quotation,
  QuotationItem,
  QuoteStatus,
} from "./types";

export interface BusinessRow extends RowDataPacket {
  id: number;
  user_id: number;
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
  logo_url: string | null;
  next_quote_number: number;
}

export interface CustomerRow extends RowDataPacket {
  id: number;
  business_id: number;
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
  created_at: string;
  quotation_count?: number | string;
  total_value?: number | string;
}

export interface QuotationRow extends RowDataPacket {
  id: number;
  business_id: number;
  customer_id: number;
  reference: string;
  status: QuoteStatus;
  issue_date: string;
  valid_until: string;
  description: string | null;
  terms: string | null;
  discount: number;
  subtotal: number;
  total: number;
  language: Lang;
  created_at: string;
  updated_at: string;
  customer_name?: string;
  customer_phone?: string;
  c_id?: number;
  c_name?: string;
  c_phone?: string;
  c_email?: string | null;
  c_address?: string | null;
  c_created?: string;
}

export interface ItemRow extends RowDataPacket {
  id: number;
  quotation_id: number;
  description: string;
  quantity: number;
  unit_price: number;
  line_total: number;
  sort_order: number;
}

export function emptyToNull(value: string | undefined | null): string | null {
  const trimmed = (value ?? "").trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function mapBusiness(row: BusinessRow): Business {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    address: row.address,
    logoUrl: row.logo_url,
    nextQuoteNumber: row.next_quote_number,
  };
}

export function mapCustomer(row: CustomerRow): Customer {
  return {
    id: row.id,
    businessId: row.business_id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    address: row.address,
    createdAt: row.created_at,
  };
}

export function mapQuotation(row: QuotationRow): Quotation {
  return {
    id: row.id,
    businessId: row.business_id,
    customerId: row.customer_id,
    reference: row.reference,
    status: row.status,
    issueDate: row.issue_date,
    validUntil: row.valid_until,
    description: row.description,
    terms: row.terms,
    discount: Number(row.discount),
    subtotal: Number(row.subtotal),
    total: Number(row.total),
    language: row.language,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapItem(row: ItemRow): QuotationItem {
  return {
    id: row.id,
    quotationId: row.quotation_id,
    description: row.description,
    quantity: Number(row.quantity),
    unitPrice: Number(row.unit_price),
    lineTotal: Number(row.line_total),
    sortOrder: row.sort_order,
  };
}
