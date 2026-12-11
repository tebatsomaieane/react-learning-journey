"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { safeNextPath } from "@/lib/redirect";
import type { Lang } from "@/lib/types";

export default function LoginForm({ lang, next }: { lang: Lang; next?: string }) {
  const dict = getDictionary(lang);
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        throw new Error(data.error ?? dict["error.generic"]);
      }
      router.push(safeNextPath(next));
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : dict["error.generic"]);
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label" htmlFor="email">
          {dict["auth.email"]}
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          required
          aria-describedby={error ? "login-error" : undefined}
          className="input"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>

      <div>
        <label className="label" htmlFor="password">
          {dict["auth.password"]}
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          aria-describedby={error ? "login-error" : undefined}
          className="input"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </div>

      {error ? (
        <p id="login-error" role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <button type="submit" className="btn btn-primary w-full" disabled={loading}>
        {loading ? dict["auth.loggingIn"] : dict["auth.login"]}
      </button>

      <p className="rounded-lg bg-slate-50 px-3 py-2 text-center text-xs text-slate-500">
        {dict["auth.demoHint"]}
      </p>
    </form>
  );
}
