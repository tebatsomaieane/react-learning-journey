"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { formatMoney } from "@/lib/money";
import { getDictionary } from "@/lib/i18n";
import type { CustomerWithStats, Lang } from "@/lib/types";

interface CustomerForm {
  name: string;
  phone: string;
  email: string;
  address: string;
}

const EMPTY: CustomerForm = { name: "", phone: "", email: "", address: "" };

export default function CustomersClient({
  lang,
  initial,
}: {
  lang: Lang;
  initial: CustomerWithStats[];
}) {
  const dict = getDictionary(lang);
  const router = useRouter();
  const [list, setList] = useState<CustomerWithStats[]>(initial);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<CustomerForm>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return list;
    return list.filter((customer) =>
      [customer.name, customer.phone, customer.email ?? "", customer.address ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [list, search]);

  function update(field: keyof CustomerForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function openAdd() {
    setEditingId(null);
    setForm(EMPTY);
    setError(null);
    setOpen(true);
  }

  function openEdit(customer: CustomerWithStats) {
    setEditingId(customer.id);
    setForm({
      name: customer.name,
      phone: customer.phone,
      email: customer.email ?? "",
      address: customer.address ?? "",
    });
    setError(null);
    setOpen(true);
  }

  function closeForm() {
    setOpen(false);
    setEditingId(null);
    setError(null);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const url = editingId ? `/api/customers/${editingId}` : "/api/customers";
      const method = editingId ? "PUT" : "POST";
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        id?: number;
        name?: string;
        phone?: string;
        email?: string | null;
        address?: string | null;
      };
      if (!response.ok || !data.id) throw new Error(data.error ?? dict["error.generic"]);

      if (editingId) {
        setList((current) =>
          current.map((customer) =>
            customer.id === editingId
              ? {
                  ...customer,
                  name: data.name ?? form.name,
                  phone: data.phone ?? form.phone,
                  email: data.email ?? null,
                  address: data.address ?? null,
                }
              : customer
          )
        );
      } else {
        setList((current) =>
          [
            ...current,
            {
              id: data.id as number,
              businessId: 0,
              name: data.name ?? form.name,
              phone: data.phone ?? form.phone,
              email: data.email ?? null,
              address: data.address ?? null,
              createdAt: "",
              quotationCount: 0,
              totalValue: 0,
            },
          ].sort((a, b) => a.name.localeCompare(b.name))
        );
      }

      closeForm();
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : dict["error.generic"]);
    } finally {
      setSaving(false);
    }
  }

  async function remove(customer: CustomerWithStats) {
    if (!window.confirm(dict["customers.confirmDelete"])) return;
    setDeletingId(customer.id);
    setError(null);
    try {
      const response = await fetch(`/api/customers/${customer.id}`, { method: "DELETE" });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? dict["error.generic"]);
      }
      setList((current) => current.filter((entry) => entry.id !== customer.id));
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : dict["error.generic"]);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{dict["customers.title"]}</h1>
          <p className="text-sm text-slate-500">{dict["customers.subtitle"]}</p>
        </div>
        <button type="button" onClick={openAdd} className="btn btn-primary">
          + {dict["customers.new"]}
        </button>
      </div>

      {error ? (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      {open ? (
        <form onSubmit={submit} className="card p-5">
          <h2 className="text-sm font-bold text-slate-900">
            {editingId ? dict["customers.editTitle"] : dict["customers.addTitle"]}
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="customer-name">
                {dict["customers.name"]}
              </label>
              <input
                id="customer-name"
                className="input"
                required
                value={form.name}
                onChange={(event) => update("name", event.target.value)}
              />
            </div>
            <div>
              <label className="label" htmlFor="customer-phone">
                {dict["customers.phone"]}
              </label>
              <input
                id="customer-phone"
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
              <label className="label" htmlFor="customer-email">
                {dict["customers.email"]}{" "}
                <span className="font-normal normal-case text-slate-400">({dict["common.optional"]})</span>
              </label>
              <input
                id="customer-email"
                type="email"
                className="input"
                value={form.email}
                onChange={(event) => update("email", event.target.value)}
              />
            </div>
            <div>
              <label className="label" htmlFor="customer-address">
                {dict["customers.address"]}{" "}
                <span className="font-normal normal-case text-slate-400">({dict["common.optional"]})</span>
              </label>
              <input
                id="customer-address"
                className="input"
                value={form.address}
                onChange={(event) => update("address", event.target.value)}
              />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? dict["common.saving"] : dict["common.save"]}
            </button>
            <button type="button" onClick={closeForm} className="btn btn-secondary">
              {dict["common.cancel"]}
            </button>
          </div>
        </form>
      ) : null}

      <div className="card overflow-hidden">
        <div className="border-b border-slate-100 p-4">
          <input
            type="search"
            className="input sm:max-w-xs"
            placeholder={dict["customers.searchPlaceholder"]}
            aria-label={dict["customers.searchPlaceholder"]}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {filtered.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <p className="text-sm font-semibold text-slate-700">{dict["customers.empty"]}</p>
            <p className="mt-1 text-sm text-slate-500">{dict["customers.emptyHint"]}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-400">
                <tr>
                  <th scope="col" className="px-5 py-2.5 font-semibold">{dict["customers.name"]}</th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">{dict["customers.phone"]}</th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">{dict["customers.address"]}</th>
                  <th scope="col" className="px-3 py-2.5 text-right font-semibold">{dict["customers.quoteCount"]}</th>
                  <th scope="col" className="px-3 py-2.5 text-right font-semibold">{dict["customers.totalValue"]}</th>
                  <th scope="col" className="px-5 py-2.5"><span className="sr-only">{dict["common.actions"]}</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((customer) => (
                  <tr key={customer.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <p className="font-medium text-slate-900">{customer.name}</p>
                      {customer.email ? <p className="text-xs text-slate-400">{customer.email}</p> : null}
                    </td>
                    <td className="px-3 py-3 text-slate-600">{customer.phone}</td>
                    <td className="px-3 py-3 text-slate-500">{customer.address ?? "—"}</td>
                    <td className="px-3 py-3 text-right text-slate-600">{customer.quotationCount}</td>
                    <td className="px-3 py-3 text-right font-semibold text-slate-900">
                      {formatMoney(customer.totalValue)}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(customer)}
                          className="text-xs font-semibold text-brand-700 hover:text-brand-800"
                        >
                          {dict["common.edit"]}
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(customer)}
                          disabled={deletingId === customer.id}
                          className="text-xs font-semibold text-red-600 hover:text-red-700 disabled:opacity-40"
                        >
                          {dict["customers.delete"]}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
