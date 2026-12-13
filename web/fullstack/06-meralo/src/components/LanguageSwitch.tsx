"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { getDictionary } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export default function LanguageSwitch({
  lang,
  variant = "dark",
}: {
  lang: Lang;
  variant?: "dark" | "light";
}) {
  const dict = getDictionary(lang);
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [busy, setBusy] = useState(false);

  async function change(next: Lang) {
    if (next === lang || busy) return;
    setBusy(true);
    try {
      await fetch("/api/settings/language", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: next }),
      });
      startTransition(() => router.refresh());
    } finally {
      setBusy(false);
    }
  }

  const disabled = busy || pending;
  const container =
    variant === "light" ? "border border-slate-200 bg-white" : "bg-white/5";
  const active =
    variant === "light" ? "bg-brand-700 text-white" : "bg-white text-slate-900";
  const inactive =
    variant === "light" ? "text-slate-500 hover:text-slate-800" : "text-slate-400 hover:text-white";

  return (
    <div role="group" aria-label={dict["common.language"]} className={`flex items-center rounded-lg p-1 ${container}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => change("en")}
        aria-pressed={lang === "en"}
        className={`flex-1 rounded-md px-2 py-1.5 text-xs font-semibold transition ${
          lang === "en" ? active : inactive
        }`}
      >
        {dict["common.english"]}
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={() => change("st")}
        aria-pressed={lang === "st"}
        className={`flex-1 rounded-md px-2 py-1.5 text-xs font-semibold transition ${
          lang === "st" ? active : inactive
        }`}
      >
        {dict["common.sesotho"]}
      </button>
    </div>
  );
}
