"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getDictionary, statusLabel } from "@/lib/i18n";
import { QUOTE_STATUSES } from "@/lib/status";
import type { Lang, QuotationDetail, QuoteStatus } from "@/lib/types";

interface Props {
  quotation: QuotationDetail;
  lang: Lang;
  shareUrl: string;
  shareMessage: string;
}

export default function QuotationActions({ quotation, lang, shareUrl, shareMessage }: Props) {
  const dict = getDictionary(lang);
  const router = useRouter();
  const [status, setStatus] = useState<QuoteStatus>(quotation.status);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const downloadUrl = `/api/quotations/${quotation.id}/pdf?download=1&lang=${quotation.language}`;
  const previewUrl = `/api/quotations/${quotation.id}/pdf?lang=${quotation.language}`;

  async function changeStatus(next: QuoteStatus) {
    if (next === status) return;
    setBusy("status");
    setError(null);
    setNotice(null);
    try {
      const response = await fetch(`/api/quotations/${quotation.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? dict["error.generic"]);
      setStatus(next);
      setNotice(dict["quoteDetail.statusUpdated"]);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : dict["error.generic"]);
    } finally {
      setBusy(null);
    }
  }

  async function duplicate() {
    setBusy("duplicate");
    setError(null);
    setNotice(null);
    try {
      const response = await fetch(`/api/quotations/${quotation.id}/duplicate`, { method: "POST" });
      const data = (await response.json().catch(() => ({}))) as { id?: number; error?: string };
      if (!response.ok || !data.id) throw new Error(data.error ?? dict["error.generic"]);
      router.push(`/quotations/${data.id}`);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : dict["error.generic"]);
      setBusy(null);
    }
  }

  async function remove() {
    if (!window.confirm(dict["quoteDetail.confirmDelete"])) return;
    setBusy("delete");
    setError(null);
    try {
      const response = await fetch(`/api/quotations/${quotation.id}`, { method: "DELETE" });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? dict["error.generic"]);
      }
      router.push("/quotations");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : dict["error.generic"]);
      setBusy(null);
    }
  }

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(shareMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError(dict["error.generic"]);
    }
  }

  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <label htmlFor="quote-status" className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            {dict["quoteDetail.status"]}
          </label>
          <select
            id="quote-status"
            className="input w-auto py-1.5 text-xs"
            value={status}
            disabled={busy !== null}
            onChange={(event) => changeStatus(event.target.value as QuoteStatus)}
          >
            {QUOTE_STATUSES.map((value) => (
              <option key={value} value={value}>
                {statusLabel(lang, value)}
              </option>
            ))}
          </select>
        </div>

        <div className="ml-auto flex flex-wrap gap-2">
          <a href={downloadUrl} className="btn btn-primary px-3 py-1.5 text-xs">
            {dict["quoteDetail.download"]}
          </a>
          <a href={previewUrl} target="_blank" rel="noreferrer" className="btn btn-secondary px-3 py-1.5 text-xs">
            {dict["common.view"]} PDF
          </a>
          <a href={shareUrl} target="_blank" rel="noreferrer" className="btn btn-secondary px-3 py-1.5 text-xs">
            {dict["quoteDetail.share"]} (WhatsApp)
          </a>
          <button type="button" onClick={copyMessage} className="btn btn-ghost px-3 py-1.5 text-xs">
            {copied ? dict["common.copied"] : dict["common.copyMessage"]}
          </button>
          <Link href={`/quotations/${quotation.id}/edit`} className="btn btn-secondary px-3 py-1.5 text-xs">
            {dict["common.edit"]}
          </Link>
          <button
            type="button"
            onClick={duplicate}
            disabled={busy !== null}
            className="btn btn-secondary px-3 py-1.5 text-xs"
          >
            {dict["quoteDetail.duplicate"]}
          </button>
          <button
            type="button"
            onClick={remove}
            disabled={busy !== null}
            className="btn btn-danger px-3 py-1.5 text-xs"
          >
            {dict["quoteDetail.delete"]}
          </button>
        </div>
      </div>

      {error ? (
        <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p role="status" className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {notice}
        </p>
      ) : null}
    </div>
  );
}
