import { statusLabel } from "@/lib/i18n";
import type { Lang, QuoteStatus } from "@/lib/types";

const STYLES: Record<QuoteStatus, string> = {
  draft: "bg-slate-100 text-slate-600",
  sent: "bg-blue-50 text-blue-700",
  accepted: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
  expired: "bg-amber-50 text-amber-700",
};

export default function StatusBadge({ status, lang }: { status: QuoteStatus; lang: Lang }) {
  return <span className={`chip ${STYLES[status]}`}>{statusLabel(lang, status)}</span>;
}
