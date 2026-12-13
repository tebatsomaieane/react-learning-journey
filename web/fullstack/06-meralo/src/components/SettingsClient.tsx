"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import LanguageSwitch from "./LanguageSwitch";
import { getDictionary } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export default function SettingsClient({
  lang,
  name,
  email,
}: {
  lang: Lang;
  name: string;
  email: string;
}) {
  const dict = getDictionary(lang);
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function logout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{dict["settings.title"]}</h1>
        <p className="text-sm text-slate-500">{dict["settings.subtitle"]}</p>
      </div>

      <div className="card p-5">
        <h2 className="text-sm font-bold text-slate-900">{dict["settings.language"]}</h2>
        <p className="mt-1 text-xs text-slate-500">{dict["settings.languageHint"]}</p>
        <div className="mt-3 max-w-xs">
          <LanguageSwitch lang={lang} variant="light" />
        </div>
      </div>

      <div className="card p-5">
        <h2 className="text-sm font-bold text-slate-900">{dict["settings.account"]}</h2>
        <p className="mt-1 text-sm text-slate-600">
          {dict["settings.accountHint"]} <span className="font-semibold">{name}</span> ({email})
        </p>
        <button type="button" onClick={logout} disabled={loggingOut} className="btn btn-secondary mt-4">
          {loggingOut ? dict["common.loading"] : dict["settings.logout"]}
        </button>
      </div>
    </div>
  );
}
