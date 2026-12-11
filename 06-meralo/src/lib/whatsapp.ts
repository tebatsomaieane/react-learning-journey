import type { Lang } from "./types";
import { formatDate } from "./status";
import { formatMoney } from "./money";

export function toWhatsAppNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("266")) return digits;
  if (digits.length === 8) return `266${digits}`;
  if (digits.startsWith("0") && digits.length === 9) return `266${digits.slice(1)}`;
  return digits;
}

export interface ShareMessageInput {
  businessName: string;
  reference: string;
  total: number;
  validUntil: string;
  customerName: string;
  lang: Lang;
}

export function buildShareMessage(input: ShareMessageInput): string {
  const amount = formatMoney(input.total);
  const valid = formatDate(input.validUntil);
  if (input.lang === "st") {
    return [
      `Dumelang ${input.customerName},`,
      "",
      `Ke romela theko ea hau ho tsoa ho ${input.businessName}.`,
      `Nomoro: ${input.reference}`,
      `Kakaretso: ${amount}`,
      `E sebetsa ho fihlela: ${valid}`,
      "",
      "Ke rometse PDF e le hore u e bone. Kea leboha.",
    ].join("\n");
  }
  return [
    `Hello ${input.customerName},`,
    "",
    `Here is your quotation from ${input.businessName}.`,
    `Reference: ${input.reference}`,
    `Total: ${amount}`,
    `Valid until: ${valid}`,
    "",
    "I have sent the PDF for you to review. Thank you.",
  ].join("\n");
}

export function whatsappShareUrl(phone: string, message: string): string {
  const number = toWhatsAppNumber(phone);
  const base = number ? `https://wa.me/${number}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(message)}`;
}
