import { describe, expect, it } from "vitest";
import { buildShareMessage, toWhatsAppNumber, whatsappShareUrl } from "@/lib/whatsapp";

describe("toWhatsAppNumber", () => {
  it("normalises Lesotho numbers", () => {
    expect(toWhatsAppNumber("+266 5811 2044")).toBe("26658112044");
    expect(toWhatsAppNumber("58112044")).toBe("26658112044");
    expect(toWhatsAppNumber("058112044")).toBe("26658112044");
  });

  it("leaves other numbers alone", () => {
    expect(toWhatsAppNumber("27821234567")).toBe("27821234567");
    expect(toWhatsAppNumber("")).toBe("");
  });
});

describe("buildShareMessage", () => {
  const base = {
    businessName: "Thabo Plumbing & Repairs",
    reference: "QT-0001",
    total: 850,
    validUntil: "2026-12-15",
    customerName: "John M.",
  };

  it("builds an English message", () => {
    const message = buildShareMessage({ ...base, lang: "en" });
    expect(message).toContain("Hello John M.");
    expect(message).toContain("QT-0001");
    expect(message).toContain("M850.00");
    expect(message).toContain("15 Dec 2026");
  });

  it("builds a Sesotho message", () => {
    const message = buildShareMessage({ ...base, lang: "st" });
    expect(message).toContain("Dumelang John M.");
    expect(message).toContain("QT-0001");
    expect(message).toContain("M850.00");
  });
});

describe("whatsappShareUrl", () => {
  it("creates a wa.me link with an encoded message", () => {
    const url = whatsappShareUrl("+266 5811 2044", "Hello there");
    expect(url.startsWith("https://wa.me/26658112044?text=")).toBe(true);
    expect(url).toContain("Hello%20there");
  });
});
