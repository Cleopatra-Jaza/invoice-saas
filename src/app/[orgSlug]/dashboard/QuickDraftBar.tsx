"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight } from "lucide-react";

type Draft = { clientText: string; description: string; amount?: number };

function parseDraft(raw: string): Draft {
  const text = raw.trim();
  let rest = text;
  let amount: number | undefined;

  const amountMatch = rest.match(/(?:[$£€]\s*|\b)(\d{1,3}(?:,\d{3})*(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)/);
  if (amountMatch && amountMatch.index !== undefined) {
    const parsed = Number(amountMatch[1].replace(/,/g, ""));
    if (Number.isFinite(parsed)) {
      amount = parsed;
      rest = `${rest.slice(0, amountMatch.index)} ${rest.slice(amountMatch.index + amountMatch[0].length)}`;
    }
  }

  rest = rest.replace(/\s+/g, " ").replace(/^[\s\-–—]+|[\s\-–—]+$/g, "").trim();

  const parts = rest
    .split(/\s+[-–—]\s+/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length >= 2) {
    return { clientText: parts[0], description: parts.slice(1).join(" - "), amount };
  }
  return { clientText: "", description: parts[0] ?? "", amount };
}

export default function QuickDraftBar({ orgSlug }: { orgSlug: string }) {
  const router = useRouter();
  const [value, setValue] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    const draft = parseDraft(value);
    const params = new URLSearchParams();
    if (draft.clientText) params.set("client", draft.clientText);
    if (draft.description) params.set("desc", draft.description);
    if (typeof draft.amount === "number" && Number.isFinite(draft.amount)) {
      params.set("amount", String(draft.amount));
    }
    router.push(`/${orgSlug}/invoices/new?${params.toString()}`);
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-700 p-5 shadow-sm"
    >
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-indigo-300" />
        <h2 className="text-sm font-semibold text-white">Quick Invoice Draft</h2>
      </div>
      <p className="mt-1 text-xs text-slate-300">
        Describe the work with an amount and we&apos;ll pre-fill the invoice for you.
      </p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Acme Corp - Website Redesign $2500"
          className="h-11 flex-1 rounded-lg border border-white/20 bg-white/10 px-3.5 text-sm text-white placeholder:text-slate-300 focus:border-indigo-300 focus:outline-none"
          aria-label="Quick invoice draft"
        />
        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg bg-white px-4 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
        >
          Create Draft
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}