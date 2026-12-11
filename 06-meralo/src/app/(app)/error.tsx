"use client";

import { useEffect } from "react";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="card p-8 text-center">
      <h1 className="text-xl font-bold text-slate-900">Something went wrong</h1>
      <p className="mt-1 text-sm text-slate-500">Ho na le phoso. Leka hape.</p>
      <button type="button" onClick={reset} className="btn btn-primary mt-4">
        Try again / Leka hape
      </button>
    </div>
  );
}
