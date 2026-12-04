"use client";

import { useMemo, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import Link from "next/link";
import { Loader2, Sparkles } from "lucide-react";
import { calcTotals, formatMoney } from "@/lib/money";
import type { InvoiceFormState } from "./actions";
import { generateInvoiceDraft } from "./ai-draft-action";

type ClientOption = {
  id: string;
  name: string;
  email?: string;
  company?: string | null;
  address?: string | null;
};
type ProjectOption = { id: string; name: string; clientId?: string | null };
type Item = { description: string; quantity: number; unitPrice: number };
type Initial = {
  clientId: string;
  projectId: string;
  dueDate: string;
  currency: string;
  taxRate: number;
  notes: string;
  items: Item[];
};

const ACCENTS = [
  { name: "Indigo", value: "#4F46E5" },
  { name: "Emerald", value: "#059669" },
  { name: "Slate", value: "#0F172A" },
  { name: "Rose", value: "#E11D48" },
];

const initialState: InvoiceFormState = {};

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
    >
      {pending ? "Saving..." : label}
    </button>
  );
}

function InvoicePreview({
  organizationName,
  client,
  items,
  totals,
  currency,
  taxRate,
  dueDate,
  notes,
  accentColor,
}: {
  organizationName: string;
  client?: ClientOption;
  items: Item[];
  totals: { subtotal: number; tax: number; total: number };
  currency: string;
  taxRate: number;
  dueDate: string;
  notes: string;
  accentColor: string;
}) {
  const issueDate = new Date().toISOString().slice(0, 10);

  return (
    <div className="rounded-xl border border-white/10 bg-slate-900/60 p-8 shadow-lg">
      <div className="mb-5 h-1.5 w-full rounded-full" style={{ backgroundColor: accentColor }} />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-lg font-semibold" style={{ color: accentColor }}>
            {organizationName}
          </p>
          <p className="text-xs uppercase tracking-wide text-slate-400">Invoice</p>
        </div>
        <div className="text-right">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Draft</p>
          <p className="text-sm text-slate-700">{issueDate}</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Bill to</p>
          <p className="mt-1 font-medium text-slate-100">{client?.name ?? "Select a client"}</p>
          {client?.company ? <p className="text-slate-600">{client.company}</p> : null}
          {client?.email ? <p className="text-slate-600">{client.email}</p> : null}
          {client?.address ? (
            <p className="whitespace-pre-line text-slate-600">{client.address}</p>
          ) : null}
        </div>
        <div className="text-right">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Due date</p>
          <p className="mt-1 text-slate-700">{dueDate || "—"}</p>
        </div>
      </div>

      <table className="mt-6 w-full text-left text-sm">
        <thead className="border-b border-white/10 text-slate-500">
          <tr>
            <th className="py-2 font-medium">Description</th>
            <th className="py-2 text-right font-medium">Qty</th>
            <th className="py-2 text-right font-medium">Unit</th>
            <th className="py-2 text-right font-medium">Amount</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, idx) => (
            <tr key={idx} className="border-b border-slate-100">
              <td className="py-2 text-slate-700">{item.description || "—"}</td>
              <td className="py-2 text-right tabular-nums text-slate-600">{item.quantity}</td>
              <td className="py-2 text-right tabular-nums text-slate-600">
                {formatMoney(item.unitPrice, currency)}
              </td>
              <td className="py-2 text-right tabular-nums text-slate-100">
                {formatMoney(item.quantity * item.unitPrice, currency)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="ml-auto mt-4 w-full max-w-xs space-y-1 text-sm">
        <div className="flex justify-between text-slate-600">
          <span>Subtotal</span>
          <span className="tabular-nums">{formatMoney(totals.subtotal, currency)}</span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>VAT ({Number(taxRate) || 0}%)</span>
          <span className="tabular-nums">{formatMoney(totals.tax, currency)}</span>
        </div>
        <div className="flex justify-between border-t border-white/10 pt-1 text-base font-semibold text-slate-100">
          <span>Total</span>
          <span className="tabular-nums">{formatMoney(totals.total, currency)}</span>
        </div>
      </div>

      {notes ? <p className="mt-6 whitespace-pre-line text-xs text-slate-500">{notes}</p> : null}
    </div>
  );
}

export default function InvoiceForm({
  orgSlug,
  clients,
  projects,
  action,
  initialValues,
  submitLabel,
  organizationName,
  invoiceId,
}: {
  orgSlug: string;
  clients: ClientOption[];
  projects: ProjectOption[];
  action: (state: InvoiceFormState, formData: FormData) => Promise<InvoiceFormState>;
  initialValues?: Partial<Initial>;
  submitLabel: string;
  organizationName?: string;
  invoiceId?: string;
}) {
  const [state, formAction] = useFormState(action, initialState);
  const [clientId, setClientId] = useState(initialValues?.clientId ?? clients[0]?.id ?? "");
  const [projectId, setProjectId] = useState(initialValues?.projectId ?? "");
  const [dueDate, setDueDate] = useState(initialValues?.dueDate ?? "");
  const [currency, setCurrency] = useState(initialValues?.currency ?? "GBP");
  const [taxRate, setTaxRate] = useState<number>(initialValues?.taxRate ?? 20);
  const [vatEnabled, setVatEnabled] = useState((initialValues?.taxRate ?? 20) > 0);
  const [notes, setNotes] = useState(initialValues?.notes ?? "");
  const [items, setItems] = useState<Item[]>(
    initialValues?.items?.length
      ? initialValues.items
      : [{ description: "", quantity: 1, unitPrice: 0 }]
  );
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [accentColor, setAccentColor] = useState(ACCENTS[0].value);

  const totals = useMemo(() => calcTotals(items, Number(taxRate) || 0), [items, taxRate]);
  const selectedClient = clients.find((c) => c.id === clientId);
  const visibleProjects = projects.filter((p) => !p.clientId || p.clientId === clientId);

  if (clients.length === 0) {
    return (
      <div className="rounded-lg border border-white/10 bg-slate-900/60 p-6 text-sm text-slate-100">
        No clients yet.{" "}
        <Link href={`/${orgSlug}/clients/new`} className="font-medium text-slate-100 underline">
          Create a client first
        </Link>
        .
      </div>
    );
  }

  function updateItem(index: number, patch: Partial<Item>) {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, ...patch } : it)));
  }
  function addItem() {
    setItems((prev) => [...prev, { description: "", quantity: 1, unitPrice: 0 }]);
  }
  function removeItem(index: number) {
    setItems((prev) => (prev.length === 1 ? prev : prev.filter((_, i) => i !== index)));
  }
  function onClientChange(id: string) {
    setClientId(id);
    setProjectId((prev) => {
      if (!prev) return prev;
      const project = projects.find((p) => p.id === prev);
      if (project && (!project.clientId || project.clientId === id)) return prev;
      return "";
    });
  }
  function toggleVat() {
    const next = !vatEnabled;
    setVatEnabled(next);
    setTaxRate(next ? 20 : 0);
  }
  async function generateWithAi() {
    if (aiLoading || !aiPrompt.trim()) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const draft = await generateInvoiceDraft(orgSlug, aiPrompt);
      if (draft.matchedClientId) {
        setClientId(draft.matchedClientId);
        setProjectId("");
      }
      setCurrency(draft.currency);
      setTaxRate(draft.vatRate);
      setVatEnabled(draft.vatRate > 0);
      setNotes(draft.notes);
      if (draft.items.length > 0) setItems(draft.items);
    } catch {
      setAiError("AI generation failed. Please try again or enter the items manually.");
    } finally {
      setAiLoading(false);
    }
  }

  const payload = JSON.stringify({
    clientId,
    projectId,
    dueDate,
    currency,
    taxRate: Number(taxRate),
    notes,
    items,
  });

  const messages = (
    <>
      {state.error === "LIMIT_REACHED" ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-lg bg-slate-900/60 p-6 shadow-lg">
            <h2 className="text-lg font-semibold text-slate-100">Upgrade to PRO</h2>
            <p className="mt-2 text-sm text-slate-700">
              The FREE plan includes 5 invoices per month. Upgrade to PRO for unlimited invoices.
            </p>
            {state.message ? <p className="mt-2 text-sm text-slate-700">{state.message}</p> : null}
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-md border border-white/10 px-3 py-2 text-sm text-slate-100 hover:bg-slate-900/50"
              >
                Close
              </button>
              <Link
                href={`/${orgSlug}/billing`}
                className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800"
              >
                Go to billing
              </Link>
            </div>
          </div>
        </div>
      ) : null}
      {state.message && state.error !== "LIMIT_REACHED" ? (
        <p className="text-sm text-rose-300">{state.message}</p>
      ) : null}
    </>
  );

  const sections = (
    <>
      <div className="rounded-lg border border-indigo-200 bg-indigo-50/60 p-4">
        <label className="block text-sm font-medium text-slate-800">
          Describe the invoice (AI)
        </label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder="Acme Corp - 10 hours React dev at $90/hr and UI audit $500, 20% VAT"
            className="h-10 flex-1 rounded-md border border-white/10 px-3 text-sm"
          />
          <button
            type="button"
            onClick={generateWithAi}
            disabled={aiLoading}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-70"
          >
            {aiLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {aiLoading ? "Generating..." : "Generate with AI"}
          </button>
        </div>
        {aiError ? <p className="mt-2 text-sm text-rose-300">{aiError}</p> : null}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-800">Brand Accent Color</label>
        <div className="mt-2 flex flex-wrap gap-2">
          {ACCENTS.map((accent) => {
            const active = accent.value.toLowerCase() === accentColor.toLowerCase();
            return (
              <button
                key={accent.value}
                type="button"
                onClick={() => setAccentColor(accent.value)}
                aria-pressed={active}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition ${
                  active
                    ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                    : "border-white/10 text-slate-700 hover:bg-slate-900/50"
                }`}
              >
                <span
                  className="h-4 w-4 rounded-full"
                  style={{ backgroundColor: accent.value }}
                />
                {accent.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-800">Client *</label>
          <select
            value={clientId}
            onChange={(e) => onClientChange(e.target.value)}
            className="mt-1 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400"
            required
          >
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {state.errors?.clientId ? (
            <p className="mt-1 text-sm text-rose-300">{state.errors.clientId[0]}</p>
          ) : null}
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-800">Project (optional)</label>
          <select
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="mt-1 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400"
          >
            <option value="">No project</option>
            {visibleProjects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          {state.errors?.projectId ? (
            <p className="mt-1 text-sm text-rose-300">{state.errors.projectId[0]}</p>
          ) : null}
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-800">Due date *</label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="mt-1 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400"
            required
          />
          {state.errors?.dueDate ? (
            <p className="mt-1 text-sm text-rose-300">{state.errors.dueDate[0]}</p>
          ) : null}
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-800">Currency</label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="mt-1 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400"
          >
            <option value="USD">USD</option>
            <option value="GBP">GBP</option>
            <option value="EUR">EUR</option>
          </select>
        </div>
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-800">
            <input
              type="checkbox"
              checked={vatEnabled}
              onChange={toggleVat}
              className="h-4 w-4 rounded border-white/10"
            />
            Apply VAT
          </label>
          <input
            type="number"
            min={0}
            max={100}
            step="0.01"
            value={taxRate}
            onChange={(e) => setTaxRate(Number(e.target.value))}
            disabled={!vatEnabled}
            className="mt-1 w-full rounded-md border border-white/10 px-3 py-2 text-sm disabled:bg-white/10 disabled:text-slate-400"
          />
          {state.errors?.taxRate ? (
            <p className="mt-1 text-sm text-rose-300">{state.errors.taxRate[0]}</p>
          ) : null}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium text-slate-800">Line items</h2>
          <button
            type="button"
            onClick={addItem}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            Add row
          </button>
        </div>
        {state.errors?.items ? (
          <p className="mt-1 text-sm text-rose-300">{state.errors.items[0]}</p>
        ) : null}
        <div className="mt-2 space-y-3">
          {items.map((item, idx) => {
            const line = Math.round(item.quantity * item.unitPrice * 100) / 100;
            return (
              <div
                key={idx}
                className="grid gap-2 rounded-md border border-white/10 p-3 sm:grid-cols-12"
              >
                <div className="sm:col-span-5">
                  <label className="block text-xs text-slate-600">Description</label>
                  <input
                    value={item.description}
                    onChange={(e) => updateItem(idx, { description: e.target.value })}
                    className="mt-1 w-full rounded-md border border-white/10 px-2 py-1.5 text-sm"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-slate-600">Qty</label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={item.quantity}
                    onChange={(e) => updateItem(idx, { quantity: Number(e.target.value) })}
                    className="mt-1 w-full rounded-md border border-white/10 px-2 py-1.5 text-sm"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-slate-600">Unit price</label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={item.unitPrice}
                    onChange={(e) => updateItem(idx, { unitPrice: Number(e.target.value) })}
                    className="mt-1 w-full rounded-md border border-white/10 px-2 py-1.5 text-sm"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-slate-600">Amount</label>
                  <div className="mt-1 rounded-md bg-slate-900/50 px-2 py-1.5 text-sm tabular-nums text-slate-800">
                    {formatMoney(line, currency)}
                  </div>
                </div>
                <div className="flex items-end sm:col-span-1">
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    className="text-sm text-rose-300 hover:underline disabled:opacity-40"
                    disabled={items.length === 1}
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-800">Notes</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          className="mt-1 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400"
        />
      </div>

      <div className="rounded-md border border-white/10 bg-slate-900/50 p-4 text-sm">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span className="tabular-nums">{formatMoney(totals.subtotal, currency)}</span>
        </div>
        <div className="mt-1 flex justify-between">
          <span>VAT ({Number(taxRate) || 0}%)</span>
          <span className="tabular-nums">{formatMoney(totals.tax, currency)}</span>
        </div>
        <div className="mt-2 flex justify-between font-semibold text-slate-100">
          <span>Total</span>
          <span className="tabular-nums">{formatMoney(totals.total, currency)}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <SubmitButton label={submitLabel} />
        {invoiceId ? (
          <a
            href={`/api/invoices/${invoiceId}/pdf?org=${orgSlug}&color=${encodeURIComponent(accentColor)}`}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            Download PDF
          </a>
        ) : null}
        <Link
          href={`/${orgSlug}/invoices`}
          className="text-sm text-slate-600 hover:text-slate-100"
        >
          Cancel
        </Link>
      </div>
    </>
  );

  if (!organizationName) {
    return (
      <form action={formAction} className="space-y-6 rounded-lg border border-white/10 bg-slate-900/60 p-6">
        <input type="hidden" name="payload" value={payload} />
        {messages}
        {sections}
      </form>
    );
  }

  return (
    <form action={formAction} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <input type="hidden" name="payload" value={payload} />
      {messages}
      <div className="space-y-6 rounded-xl border border-white/10 bg-slate-900/60 p-6 lg:col-span-6">
        {sections}
      </div>
      <div className="lg:col-span-6">
        <div className="sticky top-24">
          <InvoicePreview
            organizationName={organizationName}
            client={selectedClient}
            items={items}
            totals={totals}
            currency={currency}
            taxRate={taxRate}
            dueDate={dueDate}
            notes={notes}
            accentColor={accentColor}
          />
        </div>
      </div>
    </form>
  );
}