"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { computeTotals, formatMoney, round2 } from "@/lib/money";
import { getDictionary } from "@/lib/i18n";
import type { Business, Customer, Lang, QuotationDetail } from "@/lib/types";

interface ItemRow {
  key: string;
  description: string;
  quantity: string;
  unitPrice: string;
}

interface Props {
  lang: Lang;
  business: Business;
  customers: Customer[];
  mode: "create" | "edit";
  initial?: QuotationDetail;
  defaultIssueDate: string;
  defaultValidUntil: string;
}

function newKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `item-${Date.now()}-${Math.round(Math.random() * 1000)}`;
}

export default function QuotationForm({
  lang,
  business,
  customers,
  mode,
  initial,
  defaultIssueDate,
  defaultValidUntil,
}: Props) {
  const dict = getDictionary(lang);
  const router = useRouter();

  const [customerId, setCustomerId] = useState(initial ? String(initial.customerId) : "");
  const [customer, setCustomer] = useState({
    name: initial?.customer.name ?? "",
    phone: initial?.customer.phone ?? "",
    email: initial?.customer.email ?? "",
    address: initial?.customer.address ?? "",
  });
  const [items, setItems] = useState<ItemRow[]>(() =>
    initial && initial.items.length > 0
      ? initial.items.map((item, index) => ({
          key: `item-${index}`,
          description: item.description,
          quantity: String(item.quantity),
          unitPrice: String(item.unitPrice),
        }))
      : [{ key: "item-0", description: "", quantity: "1", unitPrice: "" }]
  );
  const [issueDate, setIssueDate] = useState(initial?.issueDate ?? defaultIssueDate);
  const [validUntil, setValidUntil] = useState(initial?.validUntil ?? defaultValidUntil);
  const [description, setDescription] = useState(
    initial?.description ?? dict["quote.defaultDescription"]
  );
  const [terms, setTerms] = useState(initial?.terms ?? dict["quote.defaultTerms"]);
  const [discount, setDiscount] = useState(initial ? String(initial.discount) : "0");
  const [quoteLang, setQuoteLang] = useState<Lang>(initial?.language ?? lang);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const preview = useMemo(() => {
    const parsedItems = items.map((item) => ({
      quantity: Number(item.quantity) || 0,
      unitPrice: Number(item.unitPrice) || 0,
    }));
    return computeTotals(parsedItems, Number(discount) || 0);
  }, [items, discount]);

  function updateCustomer(field: keyof typeof customer, value: string) {
    setCustomer((current) => ({ ...current, [field]: value }));
  }

  function updateItem(key: string, field: "description" | "quantity" | "unitPrice", value: string) {
    setItems((current) =>
      current.map((item) => (item.key === key ? { ...item, [field]: value } : item))
    );
  }

  function addItem() {
    setItems((current) => [
      ...current,
      { key: newKey(), description: "", quantity: "1", unitPrice: "" },
    ]);
  }

  function removeItem(key: string) {
    setItems((current) => (current.length > 1 ? current.filter((item) => item.key !== key) : current));
  }

  function selectSavedCustomer(value: string) {
    setCustomerId(value);
    if (!value) {
      setCustomer({ name: "", phone: "", email: "", address: "" });
      return;
    }
    const saved = customers.find((entry) => String(entry.id) === value);
    if (saved) {
      setCustomer({
        name: saved.name,
        phone: saved.phone,
        email: saved.email ?? "",
        address: saved.address ?? "",
      });
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!customer.name.trim() || !customer.phone.trim()) {
      setError(dict["validation.required"]);
      return;
    }
    if (items.some((item) => !item.description.trim() || !(Number(item.quantity) > 0))) {
      setError(dict["validation.itemsRequired"]);
      return;
    }
    if (validUntil < issueDate) {
      setError(dict["validation.invalidDates"]);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        customerId: customerId ? Number(customerId) : null,
        customer,
        issueDate,
        validUntil,
        description,
        terms,
        discount: Number(discount) || 0,
        language: quoteLang,
        items: items.map((item) => ({
          description: item.description.trim(),
          quantity: Number(item.quantity),
          unitPrice: Number(item.unitPrice) || 0,
        })),
      };

      const url = mode === "edit" && initial ? `/api/quotations/${initial.id}` : "/api/quotations";
      const method = mode === "edit" ? "PUT" : "POST";
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => ({}))) as { id?: number; error?: string };
      if (!response.ok || !data.id) {
        throw new Error(data.error ?? dict["error.generic"]);
      }

      router.push(`/quotations/${data.id}`);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : dict["error.generic"]);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link href="/quotations" className="text-xs font-semibold text-slate-500 hover:text-slate-700">
            ← {dict["nav.quotations"]}
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            {mode === "edit" ? dict["quote.editTitle"] : dict["quote.newTitle"]}
          </h1>
          <p className="text-sm text-slate-500">
            {mode === "edit" ? dict["quote.editSubtitle"] : dict["quote.newSubtitle"]}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <section className="card p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-700 text-sm font-black text-white">
                  {business.name
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((part) => part[0]?.toUpperCase() ?? "")
                    .join("")}
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    {dict["quote.businessSection"]}
                  </p>
                  <p className="text-sm font-semibold text-slate-900">{business.name}</p>
                  <p className="text-xs text-slate-500">
                    {[business.phone, business.email, business.address].filter(Boolean).join(" • ")}
                  </p>
                </div>
              </div>
              <Link href="/business" className="btn btn-secondary px-3 py-1.5 text-xs">
                {dict["quote.editBusiness"]}
              </Link>
            </div>
          </section>

          <section className="card p-5">
            <h2 className="text-sm font-bold text-slate-900">{dict["quote.customerSection"]}</h2>
            <p className="mt-1 text-xs text-slate-500">{dict["quote.newCustomerHint"]}</p>

            {customers.length > 0 ? (
              <div className="mt-4">
                <label className="label" htmlFor="savedCustomer">
                  {dict["quote.selectCustomer"]}
                </label>
                <select
                  id="savedCustomer"
                  className="input"
                  value={customerId}
                  onChange={(event) => selectSavedCustomer(event.target.value)}
                >
                  <option value="">{dict["common.new"]}</option>
                  {customers.map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.name} — {entry.phone}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="customerName">
                  {dict["quote.customerName"]}
                </label>
                <input
                  id="customerName"
                  className="input"
                  required
                  value={customer.name}
                  onChange={(event) => updateCustomer("name", event.target.value)}
                />
              </div>
              <div>
                <label className="label" htmlFor="customerPhone">
                  {dict["quote.customerPhone"]}
                </label>
                <input
                  id="customerPhone"
                  type="tel"
                  autoComplete="tel"
                  className="input"
                  required
                  placeholder="+266 5xxx xxxx"
                  value={customer.phone}
                  onChange={(event) => updateCustomer("phone", event.target.value)}
                />
              </div>
              <div>
                <label className="label" htmlFor="customerEmail">
                  {dict["quote.customerEmail"]}{" "}
                  <span className="font-normal normal-case text-slate-400">
                    ({dict["common.optional"]})
                  </span>
                </label>
                <input
                  id="customerEmail"
                  type="email"
                  className="input"
                  value={customer.email}
                  onChange={(event) => updateCustomer("email", event.target.value)}
                />
              </div>
              <div>
                <label className="label" htmlFor="customerAddress">
                  {dict["quote.customerAddress"]}{" "}
                  <span className="font-normal normal-case text-slate-400">
                    ({dict["common.optional"]})
                  </span>
                </label>
                <input
                  id="customerAddress"
                  className="input"
                  value={customer.address}
                  onChange={(event) => updateCustomer("address", event.target.value)}
                />
              </div>
            </div>
          </section>

          <section className="card p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-bold text-slate-900">{dict["quote.itemsSection"]}</h2>
              <button type="button" onClick={addItem} className="btn btn-secondary px-3 py-1.5 text-xs">
                + {dict["quote.addItem"]}
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div className="hidden grid-cols-[1fr_80px_120px_110px_32px] gap-2 px-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400 sm:grid">
                <span>{dict["common.description"]}</span>
                <span>{dict["common.quantity"]}</span>
                <span>{dict["common.unitPrice"]}</span>
                <span className="text-right">{dict["common.amount"]}</span>
                <span />
              </div>

              {items.map((item, index) => {
                const amount = round2((Number(item.quantity) || 0) * (Number(item.unitPrice) || 0));
                return (
                  <div
                    key={item.key}
                    className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 bg-slate-50/60 p-2 sm:grid-cols-[1fr_80px_120px_110px_32px] sm:items-center sm:border-0 sm:bg-transparent sm:p-0"
                  >
                    <div className="col-span-2 sm:col-span-1">
                      <input
                        className="input"
                        placeholder={dict["quote.itemDescriptionPlaceholder"]}
                        aria-label={`${dict["common.description"]} ${index + 1}`}
                        value={item.description}
                        onChange={(event) => updateItem(item.key, "description", event.target.value)}
                      />
                    </div>
                    <input
                      className="input"
                      type="number"
                      min="0.01"
                      step="0.01"
                      inputMode="decimal"
                      aria-label={`${dict["common.quantity"]} ${index + 1}`}
                      value={item.quantity}
                      onChange={(event) => updateItem(item.key, "quantity", event.target.value)}
                    />
                    <input
                      className="input"
                      type="number"
                      min="0"
                      step="0.01"
                      inputMode="decimal"
                      placeholder="0.00"
                      aria-label={`${dict["common.unitPrice"]} ${index + 1}`}
                      value={item.unitPrice}
                      onChange={(event) => updateItem(item.key, "unitPrice", event.target.value)}
                    />
                    <span className="text-right text-sm font-semibold text-slate-700">
                      {formatMoney(amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      disabled={items.length === 1}
                      className="justify-self-end rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600 disabled:opacity-30"
                      aria-label={dict["quote.removeItem"]}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <path d="M4 7h16M9 7V5h6v2M7 7l1 13h8l1-13" />
                      </svg>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="card p-5">
            <h2 className="text-sm font-bold text-slate-900">{dict["quote.detailsSection"]}</h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <label className="label" htmlFor="issueDate">
                  {dict["quote.issueDate"]}
                </label>
                <input
                  id="issueDate"
                  type="date"
                  className="input"
                  value={issueDate}
                  onChange={(event) => setIssueDate(event.target.value)}
                />
              </div>
              <div>
                <label className="label" htmlFor="validUntil">
                  {dict["quote.validUntil"]}
                </label>
                <input
                  id="validUntil"
                  type="date"
                  className="input"
                  value={validUntil}
                  onChange={(event) => setValidUntil(event.target.value)}
                />
              </div>
              <div>
                <label className="label" htmlFor="quoteLang">
                  {dict["quote.language"]}
                </label>
                <select
                  id="quoteLang"
                  className="input"
                  value={quoteLang}
                  onChange={(event) => setQuoteLang(event.target.value as Lang)}
                >
                  <option value="en">{dict["common.english"]}</option>
                  <option value="st">{dict["common.sesotho"]}</option>
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label className="label" htmlFor="description">
                {dict["quote.workDescription"]}
              </label>
              <textarea
                id="description"
                className="input min-h-[80px]"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </div>

            <div className="mt-4">
              <label className="label" htmlFor="terms">
                {dict["quote.terms"]}
              </label>
              <textarea
                id="terms"
                className="input min-h-[90px]"
                value={terms}
                onChange={(event) => setTerms(event.target.value)}
              />
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-6 lg:h-fit">
          <div className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              {dict["quote.previewTotal"]}
            </p>

            <div className="mt-4 space-y-2 text-sm">
              <div className="flex items-center justify-between text-slate-500">
                <span>{dict["common.subtotal"]}</span>
                <span className="font-medium text-slate-700">{formatMoney(preview.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-slate-500">
                <span>{dict["common.discount"]}</span>
                <span className="font-medium text-slate-700">- {formatMoney(preview.discount)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-base">
                <span className="font-semibold text-slate-900">{dict["common.total"]}</span>
                <span className="text-xl font-bold text-brand-800">{formatMoney(preview.total)}</span>
              </div>
            </div>

            <div className="mt-4">
              <label className="label" htmlFor="discount">
                {dict["common.discount"]} (M)
              </label>
              <input
                id="discount"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                aria-describedby="discount-hint"
                className="input"
                value={discount}
                onChange={(event) => setDiscount(event.target.value)}
              />
              <p id="discount-hint" className="mt-1 text-[11px] text-slate-400">
                {dict["quote.discountHint"]}
              </p>
            </div>

            {error ? (
              <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            ) : null}

            <button type="submit" className="btn btn-primary mt-4 w-full" disabled={saving}>
              {saving
                ? dict["common.saving"]
                : mode === "edit"
                  ? dict["quote.saveChanges"]
                  : dict["quote.generate"]}
            </button>

            <p className="mt-3 text-center text-[11px] text-slate-400">
              {items.length} {dict["quote.itemsCount"]}
            </p>
          </div>
        </aside>
      </div>
    </form>
  );
}
