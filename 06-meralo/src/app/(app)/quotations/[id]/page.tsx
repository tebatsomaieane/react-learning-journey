import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import QuotationActions from "@/components/QuotationActions";
import StatusBadge from "@/components/StatusBadge";
import { getCurrentUser } from "@/lib/auth";
import { getLang } from "@/lib/lang";
import { getDictionary } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import { getQuotation } from "@/lib/services/quotation.service";
import { formatDate } from "@/lib/status";
import { buildShareMessage, whatsappShareUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export default async function QuotationDetailPage({ params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const quotation = await getQuotation(user.business.id, id);
  if (!quotation) notFound();

  const lang = getLang();
  const dict = getDictionary(lang);
  const business = user.business;

  const shareMessage = buildShareMessage({
    businessName: business.name,
    reference: quotation.reference,
    total: quotation.total,
    validUntil: quotation.validUntil,
    customerName: quotation.customer.name,
    lang: quotation.language,
  });
  const shareUrl = whatsappShareUrl(quotation.customer.phone, shareMessage);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/quotations" className="text-xs font-semibold text-slate-500 hover:text-slate-700">
          ← {dict["nav.quotations"]}
        </Link>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-slate-900">{quotation.reference}</h1>
          <StatusBadge status={quotation.effectiveStatus} lang={lang} />
        </div>
        <p className="text-sm text-slate-500">
          {quotation.customer.name} • {formatMoney(quotation.total)} • {formatDate(quotation.issueDate)}
        </p>
        {quotation.effectiveStatus === "expired" ? (
          <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
            {dict["quoteDetail.expiredHint"]}
          </p>
        ) : null}
      </div>

      <QuotationActions
        quotation={quotation}
        lang={lang}
        shareUrl={shareUrl}
        shareMessage={shareMessage}
      />

      <div className="card overflow-hidden">
        <div className="bg-slate-950 px-6 py-6 text-white sm:px-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500 text-base font-black text-white">
                {business.name
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((part) => part[0]?.toUpperCase() ?? "")
                  .join("")}
              </span>
              <div>
                <p className="text-lg font-bold">{business.name}</p>
                <p className="mt-0.5 text-xs text-slate-300">
                  {[business.phone, business.email, business.address].filter(Boolean).join(" • ")}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-brand-300">
                {dict["pdf.quotation"]}
              </p>
              <p className="mt-1 text-xs text-slate-300">
                {dict["pdf.quoteNo"]} {quotation.reference}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-8 p-6 sm:p-8">
          <div className="flex flex-wrap justify-between gap-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                {dict["pdf.billTo"]}
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">{quotation.customer.name}</p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
                {[quotation.customer.phone, quotation.customer.email, quotation.customer.address]
                  .filter(Boolean)
                  .join(" • ")}
              </p>
            </div>
            <div className="text-right text-xs text-slate-500">
              <p>
                <span className="font-semibold text-slate-700">{dict["pdf.issued"]}:</span>{" "}
                {formatDate(quotation.issueDate)}
              </p>
              <p className="mt-1">
                <span className="font-semibold text-slate-700">{dict["pdf.validUntil"]}:</span>{" "}
                {formatDate(quotation.validUntil)}
              </p>
            </div>
          </div>

          {quotation.description ? (
            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                {dict["pdf.notes"]}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">{quotation.description}</p>
            </div>
          ) : null}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead className="bg-slate-950 text-left text-[11px] uppercase tracking-wide text-slate-300">
                <tr>
                  <th scope="col" className="rounded-l-md px-3 py-2 font-semibold">{dict["pdf.description"]}</th>
                  <th scope="col" className="px-3 py-2 text-right font-semibold">{dict["pdf.qty"]}</th>
                  <th scope="col" className="px-3 py-2 text-right font-semibold">{dict["pdf.unitPrice"]}</th>
                  <th scope="col" className="rounded-r-md px-3 py-2 text-right font-semibold">{dict["pdf.amount"]}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {quotation.items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-3 py-3 text-slate-800">{item.description}</td>
                    <td className="px-3 py-3 text-right text-slate-500">{item.quantity}</td>
                    <td className="px-3 py-3 text-right text-slate-500">{formatMoney(item.unitPrice)}</td>
                    <td className="px-3 py-3 text-right font-semibold text-slate-900">
                      {formatMoney(item.lineTotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end">
            <div className="w-full max-w-xs space-y-2 text-sm">
              <div className="flex justify-between text-slate-500">
                <span>{dict["pdf.subtotal"]}</span>
                <span className="font-medium text-slate-700">{formatMoney(quotation.subtotal)}</span>
              </div>
              {quotation.discount > 0 ? (
                <div className="flex justify-between text-slate-500">
                  <span>{dict["pdf.discount"]}</span>
                  <span className="font-medium text-slate-700">- {formatMoney(quotation.discount)}</span>
                </div>
              ) : null}
              <div className="flex items-center justify-between rounded-lg bg-brand-800 px-4 py-3 text-white">
                <span className="text-xs font-bold uppercase tracking-wide">{dict["pdf.total"]}</span>
                <span className="text-lg font-bold">{formatMoney(quotation.total)}</span>
              </div>
            </div>
          </div>

          {quotation.terms ? (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                {dict["pdf.terms"]}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{quotation.terms}</p>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-400">
            <span>
              {dict["pdf.validity"]} {formatDate(quotation.validUntil)}.
            </span>
            <span>{dict["pdf.generatedBy"]}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
