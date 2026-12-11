import Link from "next/link";
import LoginForm from "@/components/LoginForm";
import { getLang } from "@/lib/lang";
import { getDictionary } from "@/lib/i18n";

export default function LoginPage({ searchParams }: { searchParams: { next?: string } }) {
  const lang = getLang();
  const dict = getDictionary(lang);

  return (
    <div className="card p-8">
      <div className="mb-6">
        <div className="mb-4 flex items-center gap-2 lg:hidden">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-sm font-black text-white">
            M
          </span>
          <span className="text-lg font-bold text-slate-900">{dict["app.name"]}</span>
        </div>
        <h2 className="text-2xl font-bold text-slate-900">{dict["auth.loginTitle"]}</h2>
        <p className="mt-1 text-sm text-slate-500">{dict["auth.loginSubtitle"]}</p>
      </div>

      <LoginForm lang={lang} next={searchParams.next} />

      <p className="mt-6 text-center text-sm text-slate-500">
        {dict["auth.noAccount"]}{" "}
        <Link href="/register" className="font-semibold text-brand-700 hover:text-brand-800">
          {dict["auth.register"]}
        </Link>
      </p>
    </div>
  );
}
