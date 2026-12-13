import Link from "next/link";
import { redirect } from "next/navigation";
import StatusBadge from "@/components/StatusBadge";
import { getCurrentUser } from "@/lib/auth";
import { getLang } from "@/lib/lang";
import { getDictionary } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import { getDashboard } from "@/lib/services/dashboard.service";
import { formatDate } from "@/lib/status";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const lang = getLang();
  const dict = getDictionary(lang);
  const { stats, recent } = await getDashboard(user.business.id);

  const cards = [
    { label: dict["dashboard.thisMonth"], value: String(stats.thisMonth) },
    { label: dict["dashboard.acceptedValue"], value: formatMoney(stats.acceptedValue) },
    { label: dict["dashboard.pending"], value: String(stats.pending) },
    { label: dict["dashboard.customers"], value: String(stats.customers) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">{dict["app.name"]}</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">{dict["dashboard.title"]}</h1>
          <p className="text-sm text-slate-500">{dict["dashboard.subtitle"]}</p>
        </div>
        <Link href="/quotations/new" className="btn btn-primary">
          + {dict["dashboard.newQuote"]}
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{card.label}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4">
            <h2 className="text-sm font-bold text-slate-900">{dict["dashboard.recent"]}</h2>
            <Link href="/quotations" className="text-xs font-semibold text-brand-700 hover:text-brand-800">
              {dict["dashboard.viewAll"]} →
            </Link>
          </div>

          {recent.length === 0 ? (
            <div className="px-5 pb-8 pt-2 text-center">
              <p className="text-sm font-semibold text-slate-700">{dict["dashboard.empty"]}</p>
              <p className="mt-1 text-sm text-slate-500">{dict["dashboard.emptyHint"]}</p>
              <Link href="/quotations/new" className="btn btn-primary mt-4">
                {dict["dashboard.newQuote"]}
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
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
                  {recent.map((quote) => (
                    <tr key={quote.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3">
                        <Link href={`/quotations/${quote.id}`} className="font-semibold text-slate-900 hover:text-brand-700">
                          {quote.reference}
                        </Link>
                      </td>
                      <td className="px-3 py-3 text-slate-600">{quote.customerName}</td>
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

        <div className="card h-fit p-5">
          <h2 className="text-sm font-bold text-slate-900">{dict["dashboard.quickStart"]}</h2>
          <p className="mt-1 text-xs text-slate-500">{dict["dashboard.quickStartHint"]}</p>
          <ol className="mt-4 space-y-3 text-sm text-slate-600">
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">
                1
              </span>
              {dict["quote.customerSection"]}
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">
                2
              </span>
              {dict["quote.itemsSection"]}
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">
                3
              </span>
              {dict["common.downloadPdf"]} + {dict["common.shareWhatsApp"]}
            </li>
          </ol>
          <Link href="/quotations/new" className="btn btn-primary mt-5 w-full">
            {dict["quote.generate"]}
          </Link>
        </div>
      </div>
    </div>
  );
}
