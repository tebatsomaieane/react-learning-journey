import Link from "next/link";
import { getDictionary } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default function NotFound() {
  const dict = getDictionary(getLang());

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4 text-center">
      <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">404</p>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">{dict["notFound.title"]}</h1>
      <p className="mt-2 text-sm text-slate-500">{dict["notFound.hint"]}</p>
      <Link href="/dashboard" className="btn btn-primary mt-5">
        {dict["nav.dashboard"]}
      </Link>
    </div>
  );
}
