import Link from "next/link";
import LoginForm from "@/components/LoginForm";
import { getLang } from "@/lib/lang";
import { getDictionary } from "@/lib/i18n";

export default function LoginPage({ searchParams }: { searchParams: { next?: string } }) {
  const lang = getLang();
  const dict = getDictionary(lang);

  return (
    <div>
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">Welcome back</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">Sign in to your workspace</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-500">
          Manage quotations, customers, and your business details in one place.
        </p>
      </div>

      <div className="mt-2">
        <LoginForm lang={lang} next={searchParams.next} />
      </div>

      <p className="mt-8 text-sm text-slate-500">
        {dict["auth.noAccount"]}{" "}
        <Link href="/register" className="font-medium text-brand-700 hover:text-brand-800">
          {dict["auth.register"]}
        </Link>
      </p>
    </div>
  );
}
