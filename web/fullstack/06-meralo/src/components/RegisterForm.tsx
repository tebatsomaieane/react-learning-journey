"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export default function RegisterForm({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang);
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    businessName: "",
    phone: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        throw new Error(data.error ?? dict["error.generic"]);
      }
      router.push("/dashboard");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : dict["error.generic"]);
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label" htmlFor="name">
          {dict["auth.name"]}
        </label>
        <input
          id="name"
          className="input"
          required
          autoComplete="name"
          value={form.name}
          onChange={(event) => update("name", event.target.value)}
        />
      </div>

      <div>
        <label className="label" htmlFor="businessName">
          {dict["auth.businessName"]}
        </label>
        <input
          id="businessName"
          className="input"
          required
          value={form.businessName}
          onChange={(event) => update("businessName", event.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="phone">
            {dict["auth.phone"]}
          </label>
          <input
            id="phone"
            type="tel"
            className="input"
            required
            autoComplete="tel"
            placeholder="+266 5xxx xxxx"
            value={form.phone}
            onChange={(event) => update("phone", event.target.value)}
          />
        </div>
        <div>
          <label className="label" htmlFor="email">
            {dict["auth.email"]}
          </label>
          <input
            id="email"
            type="email"
            className="input"
            required
            autoComplete="email"
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
          />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="password">
          {dict["auth.password"]}
        </label>
        <input
          id="password"
          type="password"
          className="input"
          required
          minLength={8}
          autoComplete="new-password"
          value={form.password}
          onChange={(event) => update("password", event.target.value)}
        />
      </div>

      {error ? (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <button type="submit" className="btn btn-primary w-full" disabled={loading}>
        {loading ? dict["auth.registering"] : dict["auth.register"]}
      </button>
    </form>
  );
}
