import { getLang } from "@/lib/lang";
import { getDictionary } from "@/lib/i18n";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const lang = getLang();
  const dict = getDictionary(lang);

  return (
    <div className="min-h-screen bg-slate-950 lg:grid lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-slate-950 via-brand-900 to-slate-900 p-12 lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="relative">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500 text-lg font-black text-white">
              M
            </span>
            <span className="text-xl font-bold text-white">{dict["app.name"]}</span>
          </div>
          <h1 className="mt-12 max-w-md text-3xl font-bold leading-tight text-white">
            {dict["app.tagline"]}
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
            {dict["app.description"]}
          </p>
        </div>

        <div className="relative space-y-3">
          <div className="flex flex-wrap gap-2 text-xs font-semibold text-emerald-100">
            <span className="rounded-full bg-white/10 px-3 py-1">Maloti (M)</span>
            <span className="rounded-full bg-white/10 px-3 py-1">WhatsApp</span>
            <span className="rounded-full bg-white/10 px-3 py-1">PDF</span>
            <span className="rounded-full bg-white/10 px-3 py-1">English + Sesotho</span>
          </div>
          <p className="text-xs text-slate-400">Built for plumbers, builders, mechanics and caterers across Lesotho.</p>
        </div>
      </div>

      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
