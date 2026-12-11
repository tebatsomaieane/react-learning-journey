export type Lang = "en" | "st";

export type QuoteStatus = "draft" | "sent" | "accepted" | "rejected" | "expired";

export interface User {
  id: number;
  name: string;
  email: string;
  language: Lang;
  createdAt: string;
}

export interface Business {
  id: number;
  userId: number;
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
  logoUrl: string | null;
  nextQuoteNumber: number;
}

export interface SessionUser extends User {
  business: Business;
}

export interface Customer {
  id: number;
  businessId: number;
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
  createdAt: string;
}

export interface CustomerWithStats extends Customer {
  quotationCount: number;
  totalValue: number;
}

export interface QuotationItem {
  id: number;
  quotationId: number;
  description: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  sortOrder: number;
}

export interface Quotation {
  id: number;
  businessId: number;
  customerId: number;
  reference: string;
  status: QuoteStatus;
  issueDate: string;
  validUntil: string;
  description: string | null;
  terms: string | null;
  discount: number;
  subtotal: number;
  total: number;
  language: Lang;
  createdAt: string;
  updatedAt: string;
}

export interface QuotationSummary extends Quotation {
  customerName: string;
  customerPhone: string;
  effectiveStatus: QuoteStatus;
}

export interface QuotationDetail extends Quotation {
  customer: Customer;
  items: QuotationItem[];
  effectiveStatus: QuoteStatus;
}

export interface DashboardStats {
  totalQuotations: number;
  thisMonth: number;
  acceptedValue: number;
  pending: number;
  customers: number;
}

export interface QuotationInputItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface QuotationInput {
  customerId?: number | null;
  customer: {
    name: string;
    phone: string;
    email?: string;
    address?: string;
  };
  issueDate: string;
  validUntil: string;
  description?: string;
  terms?: string;
  discount: number;
  language: Lang;
  items: QuotationInputItem[];
}
