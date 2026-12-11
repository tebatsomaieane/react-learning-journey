"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { getDictionary } from "@/lib/i18n";
import type { Business, Lang } from "@/lib/types";

export default function BusinessForm({ lang, initial }: { lang: Lang; initial: Business }) {
  const dict = getDictionary(lang);
  const router = useRouter();
  const [form, setForm] = useState({
    name: initial.name,
    phone: initial.phone,
    email: initial.email ?? "",
    address: initial.address ?? "",
    logoUrl: initial.logoUrl ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setSaved(false);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const response = await fetch("/api/business", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? dict["error.generic"]);
      setSaved(true);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : dict["error.generic"]);
    } finally {
      setSaving(false);
    }
  }

  const monogram = form.name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <form onSubmit={submit} className="card p-5">
      <div className="flex items-center gap-3 rounded-lg bg-slate-950 p-4 text-white">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500 text-base font-black text-white">
          {monogram || "M"}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold">{form.name || dict["business.name"]}</p>
          <p className="truncate text-xs text-slate-300">
            {[form.phone, form.email, form.address].filter(Boolean).join(" • ") || dict["business.previewHint"]}
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="business-name">
            {dict["business.name"]}
          </label>
          <input
            id="business-name"
            className="input"
            required
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
          />
        </div>
        <div>
          <label className="label" htmlFor="business-phone">
            {dict["business.phone"]}
          </label>
          <input
            id="business-phone"
            type="tel"
            autoComplete="tel"
            className="input"
            required
            placeholder="+266 5xxx xxxx"
            value={form.phone}
            onChange={(event) => update("phone", event.target.value)}
          />
        </div>
        <div>
          <label className="label" htmlFor="business-email">
            {dict["business.email"]}{" "}
            <span className="font-normal normal-case text-slate-400">({dict["common.optional"]})</span>
          </label>
          <input
            id="business-email"
            type="email"
            className="input"
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
          />
        </div>
        <div>
          <label className="label" htmlFor="business-address">
            {dict["business.address"]}
          </label>
          <input
            id="business-address"
            className="input"
            value={form.address}
            onChange={(event) => update("address", event.target.value)}
          />
        </div>
      </div>

      <div className="mt-4">
        <label className="label" htmlFor="business-logo">
          {dict["business.logoUrl"]}{" "}
          <span className="font-normal normal-case text-slate-400">({dict["common.optional"]})</span>
        </label>
          <input
            id="business-logo"
            type="url"
            className="input"
            placeholder="https://..."
          value={form.logoUrl}
          onChange={(event) => update("logoUrl", event.target.value)}
        />
        <p className="mt-1 text-[11px] text-slate-400">{dict["business.logoHint"]}</p>
      </div>

      {error ? (
        <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      {saved ? (
        <p role="status" className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {dict["business.saved"]}
        </p>
      ) : null}

      <button type="submit" className="btn btn-primary mt-5" disabled={saving}>
        {saving ? dict["common.saving"] : dict["business.save"]}
      </button>
    </form>
  );
}
