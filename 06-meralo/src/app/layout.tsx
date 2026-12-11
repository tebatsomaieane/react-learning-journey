import type { Metadata } from "next";
import "./globals.css";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = {
  title: "Meralo — Quotations for Basotho businesses",
  description:
    "Meralo helps small businesses in Lesotho create professional quotations in minutes and share them on WhatsApp.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = getLang();
  return (
    <html lang={lang === "st" ? "st" : "en"}>
      <body>{children}</body>
    </html>
  );
}
