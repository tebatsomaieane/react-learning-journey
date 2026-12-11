import { z } from "zod";

export const langSchema = z.enum(["en", "st"]);
export const statusSchema = z.enum(["draft", "sent", "accepted", "rejected", "expired"]);

const optionalEmail = z.string().trim().email("Enter a valid email address.").max(190).optional().or(z.literal(""));
const optionalText = (max: number) => z.string().trim().max(max).optional().or(z.literal(""));

export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isoDate(message: string) {
  return z.string().refine(isIsoDate, message);
}

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(120),
  businessName: z.string().trim().min(2, "Enter your business name.").max(160),
  phone: z.string().trim().min(6, "Enter a phone number.").max(40),
  email: z.string().trim().email("Enter a valid email address.").max(190),
  password: z.string().min(8, "Password must be at least 8 characters.").max(72),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(190),
  password: z.string().min(1, "Enter your password.").max(72),
});

export const businessSchema = z.object({
  name: z.string().trim().min(2, "Enter your business name.").max(160),
  phone: z.string().trim().min(6, "Enter a phone number.").max(40),
  email: optionalEmail,
  address: optionalText(255),
  logoUrl: optionalText(500),
});

export const customerSchema = z.object({
  name: z.string().trim().min(2, "Enter the customer name.").max(160),
  phone: z.string().trim().min(6, "Enter the customer phone number.").max(40),
  email: optionalEmail,
  address: optionalText(255),
});

export const customerIdSchema = z.object({
  customerId: z.coerce.number().int().positive(),
});

const itemSchema = z.object({
  description: z.string().trim().min(1, "Describe the item.").max(255),
  quantity: z.coerce.number().positive("Quantity must be greater than zero.").max(999999),
  unitPrice: z.coerce.number().min(0, "Unit price cannot be negative.").max(99999999),
});

export const quotationSchema = z
  .object({
    customerId: z.coerce.number().int().positive().optional().nullable(),
    customer: customerSchema,
    issueDate: isoDate("Enter a valid quotation date."),
    validUntil: isoDate("Enter a valid expiry date."),
    description: optionalText(5000),
    terms: optionalText(5000),
    discount: z.coerce.number().min(0, "Discount cannot be negative.").max(99999999).optional().default(0),
    language: langSchema,
    items: z.array(itemSchema).min(1, "Add at least one item.").max(100),
  })
  .refine((value) => value.validUntil >= value.issueDate, {
    message: "Valid until must be on or after the quotation date.",
    path: ["validUntil"],
  });

export const languageSchema = z.object({ language: langSchema });

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type BusinessInput = z.infer<typeof businessSchema>;
export type CustomerInput = z.infer<typeof customerSchema>;
export type QuotationSchemaInput = z.infer<typeof quotationSchema>;
