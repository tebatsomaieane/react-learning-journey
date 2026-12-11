import PDFDocument from "pdfkit";
import type { Business, Customer, Lang, Quotation, QuotationItem } from "./types";
import { getDictionary } from "./i18n";
import { formatMoney, formatNumber } from "./money";
import { formatDate } from "./status";

const INK = "#0f172a";
const BRAND = "#0a7454";
const MUTED = "#64748b";
const BORDER = "#e2e8f0";
const LIGHT = "#f1f5f9";
const SOFT = "#f8fafc";
const BODY = "#334155";

const LEFT = 50;
const PAGE_W = 595.28;
const RIGHT = PAGE_W - LEFT;
const CONTENT_W = RIGHT - LEFT;
const BOTTOM_LIMIT = 720;

export interface QuotationPdfData {
  business: Business;
  quotation: Quotation;
  customer: Customer;
  items: QuotationItem[];
  lang: Lang;
}

function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "M";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function contactLine(...values: (string | null | undefined)[]): string {
  return values.filter((value) => value && value.trim().length > 0).join("  •  ");
}

function buildFooter(doc: PDFKit.PDFDocument, businessName: string, phone: string): void {
  const y = doc.page.height - doc.page.margins.bottom - 20;
  doc
    .font("Helvetica")
    .fontSize(8)
    .fillColor("#94a3b8")
    .text(`${businessName}  •  ${phone}  •  Meralo`, LEFT, y, {
      width: CONTENT_W,
      align: "center",
      lineBreak: false,
    });
}

function render(doc: PDFKit.PDFDocument, data: QuotationPdfData): void {
  const { business, quotation, customer, items, lang } = data;
  const dict = getDictionary(lang);
  let y = 50;

  buildFooter(doc, business.name, business.phone);
  doc.on("pageAdded", () => buildFooter(doc, business.name, business.phone));

  doc.roundedRect(LEFT, y, 48, 48, 10).fill(BRAND);
  doc
    .fillColor("#ffffff")
    .font("Helvetica-Bold")
    .fontSize(18)
    .text(initials(business.name), LEFT, y + 15, { width: 48, align: "center" });

  doc
    .fillColor(INK)
    .font("Helvetica-Bold")
    .fontSize(19)
    .text(business.name, LEFT + 60, y + 1, { width: CONTENT_W - 60 - 170 });

  doc
    .font("Helvetica")
    .fontSize(9)
    .fillColor(MUTED)
    .text(contactLine(business.phone, business.email, business.address), LEFT + 60, y + 27, {
      width: CONTENT_W - 60 - 170,
    });

  doc
    .font("Helvetica-Bold")
    .fontSize(22)
    .fillColor(BRAND)
    .text(dict["pdf.quotation"], RIGHT - 180, y, { width: 180, align: "right" });

  doc
    .font("Helvetica")
    .fontSize(9)
    .fillColor(MUTED)
    .text(`${dict["pdf.quoteNo"]} ${quotation.reference}`, RIGHT - 180, y + 30, {
      width: 180,
      align: "right",
    });

  y += 66;
  doc.moveTo(LEFT, y).lineTo(RIGHT, y).lineWidth(1).strokeColor(BORDER).stroke();
  y += 20;

  const customerLines = [customer.phone, customer.email, customer.address]
    .filter((value) => value && value.trim().length > 0)
    .join("\n");

  doc.font("Helvetica-Bold").fontSize(8).fillColor(MUTED).text(dict["pdf.billTo"].toUpperCase(), LEFT, y);
  doc.font("Helvetica-Bold").fontSize(11).fillColor(INK).text(customer.name, LEFT, y + 14, { width: 260 });
  doc.font("Helvetica").fontSize(9).fillColor(MUTED).text(customerLines, LEFT, y + 31, { width: 260 });

  doc.font("Helvetica").fontSize(9).fillColor(MUTED);
  doc.text(`${dict["pdf.issued"]}: ${formatDate(quotation.issueDate)}`, RIGHT - 200, y, {
    width: 200,
    align: "right",
  });
  doc.text(`${dict["pdf.validUntil"]}: ${formatDate(quotation.validUntil)}`, RIGHT - 200, y + 16, {
    width: 200,
    align: "right",
  });

  const customerHeight = doc.heightOfString(customerLines, { width: 260 });
  y += Math.max(70, 46 + customerHeight);

  if (quotation.description && quotation.description.trim().length > 0) {
    const textHeight = doc.font("Helvetica").fontSize(9).heightOfString(quotation.description, {
      width: CONTENT_W - 24,
    });
    const boxHeight = textHeight + 34;
    if (y + boxHeight + 16 > BOTTOM_LIMIT) {
      doc.addPage();
      y = 50;
    }
    doc.roundedRect(LEFT, y, CONTENT_W, boxHeight, 6).fill(LIGHT);
    doc
      .font("Helvetica-Bold")
      .fontSize(8)
      .fillColor(MUTED)
      .text(dict["pdf.notes"].toUpperCase(), LEFT + 12, y + 10);
    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor(INK)
      .text(quotation.description, LEFT + 12, y + 24, { width: CONTENT_W - 24 });
    y += boxHeight + 18;
  }

  function drawTableHeader(): void {
    doc.rect(LEFT, y, CONTENT_W, 24).fill(INK);
    doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(8);
    doc.text(dict["pdf.description"].toUpperCase(), LEFT + 6, y + 8, { width: 255 });
    doc.text(dict["pdf.qty"].toUpperCase(), 330, y + 8, { width: 45, align: "right" });
    doc.text(dict["pdf.unitPrice"].toUpperCase(), 380, y + 8, { width: 80, align: "right" });
    doc.text(dict["pdf.amount"].toUpperCase(), 465, y + 8, { width: 80, align: "right" });
    y += 24;
  }

  drawTableHeader();

  items.forEach((item, index) => {
    doc.font("Helvetica").fontSize(9);
    const descriptionHeight = doc.heightOfString(item.description, { width: 255 });
    const rowHeight = Math.max(27, descriptionHeight + 14);

    if (y + rowHeight > BOTTOM_LIMIT) {
      doc.addPage();
      y = 50;
      drawTableHeader();
    }

    if (index % 2 === 1) {
      doc.rect(LEFT, y, CONTENT_W, rowHeight).fill(SOFT);
    }

    doc.fillColor(INK).font("Helvetica").fontSize(9);
    doc.text(item.description, LEFT + 6, y + 7, { width: 255 });
    doc.text(formatNumber(item.quantity), 330, y + 7, { width: 45, align: "right" });
    doc.text(formatMoney(item.unitPrice), 380, y + 7, { width: 80, align: "right" });
    doc.text(formatMoney(item.lineTotal), 465, y + 7, { width: 80, align: "right" });

    y += rowHeight;
    doc.moveTo(LEFT, y).lineTo(RIGHT, y).lineWidth(0.5).strokeColor(BORDER).stroke();
  });

  y += 14;
  if (y > 560) {
    doc.addPage();
    y = 50;
  }

  const totalsX = RIGHT - 210;
  if (quotation.discount > 0) {
    doc.font("Helvetica").fontSize(9).fillColor(MUTED).text(dict["pdf.subtotal"], totalsX, y, {
      width: 110,
    });
    doc.fillColor(INK).text(formatMoney(quotation.subtotal), totalsX + 110, y, {
      width: 100,
      align: "right",
    });
    y += 18;
    doc.fillColor(MUTED).font("Helvetica").fontSize(9).text(dict["pdf.discount"], totalsX, y, {
      width: 110,
    });
    doc.fillColor(INK).text(`- ${formatMoney(quotation.discount)}`, totalsX + 110, y, {
      width: 100,
      align: "right",
    });
    y += 18;
  }

  doc.rect(totalsX, y + 4, 210, 32).fill(BRAND);
  doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(10).text(dict["pdf.total"], totalsX + 12, y + 13, {
    width: 100,
  });
  doc
    .font("Helvetica-Bold")
    .fontSize(13)
    .text(formatMoney(quotation.total), totalsX + 110, y + 10, { width: 88, align: "right" });
  y += 48;

  if (quotation.terms && quotation.terms.trim().length > 0) {
    const termsHeight = doc.font("Helvetica").fontSize(8).heightOfString(quotation.terms, {
      width: CONTENT_W,
    });
    if (y + termsHeight + 40 > BOTTOM_LIMIT) {
      doc.addPage();
      y = 50;
    }
    doc
      .font("Helvetica-Bold")
      .fontSize(8)
      .fillColor(MUTED)
      .text(dict["pdf.terms"].toUpperCase(), LEFT, y);
    doc
      .font("Helvetica")
      .fontSize(8)
      .fillColor(BODY)
      .text(quotation.terms, LEFT, y + 14, { width: CONTENT_W });
    y += 14 + termsHeight + 14;
  }

  doc
    .font("Helvetica")
    .fontSize(8)
    .fillColor(MUTED)
    .text(`${dict["pdf.validity"]} ${formatDate(quotation.validUntil)}.`, LEFT, y);
  y += 16;

  doc.font("Helvetica-Bold").fontSize(9).fillColor(BRAND).text(dict["pdf.thankYou"], LEFT, y);
}

export function buildQuotationPdf(data: QuotationPdfData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: LEFT,
      info: {
        Title: `Quotation ${data.quotation.reference}`,
        Author: data.business.name,
        Subject: "Quotation",
      },
    });

    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    try {
      render(doc, data);
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}
