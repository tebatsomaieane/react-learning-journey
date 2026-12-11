import { getDictionary } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default function AppLoading() {
  const dict = getDictionary(getLang());

  return (
    <div role="status" aria-live="polite" className="space-y-6">
      <span className="sr-only">{dict["common.loading"]}</span>
      <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="card h-24 animate-pulse bg-slate-100" />
        ))}
      </div>
      <div className="card h-64 animate-pulse bg-slate-100" />
    </div>
  );
}
