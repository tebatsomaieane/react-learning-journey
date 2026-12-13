import Link from "next/link";
import RegisterForm from "@/components/RegisterForm";
import { getLang } from "@/lib/lang";
import { getDictionary } from "@/lib/i18n";

export default function RegisterPage() {
  const lang = getLang();
  const dict = getDictionary(lang);

  return (
    <div>
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">Get started</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">Create your workspace</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-500">
          Set up your business and start sending professional quotations in minutes.
        </p>
      </div>

      <div className="mt-2">
        <RegisterForm lang={lang} />
      </div>

      <p className="mt-8 text-sm text-slate-500">
        {dict["auth.haveAccount"]}{" "}
        <Link href="/login" className="font-medium text-brand-700 hover:text-brand-800">
          {dict["auth.login"]}
        </Link>
      </p>
    </div>
  );
}
