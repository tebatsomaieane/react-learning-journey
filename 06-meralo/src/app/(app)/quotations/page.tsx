import Link from "next/link";
import { redirect } from "next/navigation";
import StatusBadge from "@/components/StatusBadge";
import { getCurrentUser } from "@/lib/auth";
import { getLang } from "@/lib/lang";
import { getDictionary, statusLabel } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import { listQuotations } from "@/lib/services/quotation.service";
import { formatDate, QUOTE_STATUSES } from "@/lib/status";
import type { QuoteStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function QuotationsPage({
  searchParams,
}: {
  searchParams: { status?: string; q?: string };
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const lang = getLang();
  const dict = getDictionary(lang);

  const statusParam = searchParams.status ?? "all";
  const status: QuoteStatus | "all" =
    statusParam === "all" || QUOTE_STATUSES.includes(statusParam as QuoteStatus)
      ? (statusParam as QuoteStatus | "all")
      : "all";
  const q = searchParams.q ?? "";

  const quotations = await listQuotations(user.business.id, { status, q });

  function href(nextStatus: QuoteStatus | "all"): string {
    const params = new URLSearchParams();
    if (nextStatus !== "all") params.set("status", nextStatus);
    if (q) params.set("q", q);
    const query = params.toString();
    return query ? `/quotations?${query}` : "/quotations";
  }

  const filters: (QuoteStatus | "all")[] = ["all", ...QUOTE_STATUSES];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{dict["quotes.title"]}</h1>
          <p className="text-sm text-slate-500">{dict["quotes.subtitle"]}</p>
        </div>
        <Link href="/quotations/new" className="btn btn-primary">
          + {dict["quotes.new"]}
        </Link>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => {
            const active = status === filter;
            const label = filter === "all" ? dict["quotes.all"] : statusLabel(lang, filter);
            return (
              <Link
                key={filter}
                href={href(filter)}
                aria-current={active ? "page" : undefined}
                className={`chip border ${
                  active
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </div>

        <form action="/quotations" method="get" className="flex gap-2">
          {status !== "all" ? <input type="hidden" name="status" value={status} /> : null}
          <input
            name="q"
            type="search"
            defaultValue={q}
            className="input w-full sm:w-64"
            placeholder={dict["quotes.searchPlaceholder"]}
            aria-label={dict["quotes.searchPlaceholder"]}
          />
          <button type="submit" className="btn btn-secondary">
            {dict["common.search"]}
          </button>
        </form>
      </div>

      <div className="card overflow-hidden">
        {quotations.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <p className="text-sm font-semibold text-slate-700">{dict["quotes.empty"]}</p>
            <Link href="/quotations/new" className="btn btn-primary mt-4">
              {dict["quotes.new"]}
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-400">
                <tr>
                  <th scope="col" className="px-5 py-2.5 font-semibold">{dict["common.reference"]}</th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">{dict["common.customer"]}</th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">{dict["common.date"]}</th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">{dict["common.status"]}</th>
                  <th scope="col" className="px-3 py-2.5 text-right font-semibold">{dict["common.total"]}</th>
                  <th scope="col" className="px-5 py-2.5"><span className="sr-only">{dict["common.actions"]}</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {quotations.map((quote) => (
                  <tr key={quote.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <Link href={`/quotations/${quote.id}`} className="font-semibold text-slate-900 hover:text-brand-700">
                        {quote.reference}
                      </Link>
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-medium text-slate-700">{quote.customerName}</p>
                      <p className="text-xs text-slate-400">{quote.customerPhone}</p>
                    </td>
                    <td className="px-3 py-3 text-slate-500">{formatDate(quote.issueDate)}</td>
                    <td className="px-3 py-3">
                      <StatusBadge status={quote.effectiveStatus} lang={lang} />
                    </td>
                    <td className="px-3 py-3 text-right font-semibold text-slate-900">
                      {formatMoney(quote.total)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link href={`/quotations/${quote.id}`} className="text-xs font-semibold text-brand-700 hover:text-brand-800">
                        {dict["common.view"]}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="text-xs text-slate-400">
        {quotations.length} {dict["quotes.count"]}
      </p>
    </div>
  );
}
