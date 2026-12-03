"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight, Loader2 } from "lucide-react";
import { generateInvoiceDraft } from "@/app/[orgSlug]/invoices/ai-draft-action";

export default function QuickDraftBar({ orgSlug }: { orgSlug: string }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (loading || !value.trim()) return;
    setLoading(true);
    try {
      const draft = await generateInvoiceDraft(orgSlug, value);
      const params = new URLSearchParams();
      params.set("prefill", JSON.stringify(draft));
      router.push(`/${orgSlug}/invoices/new?${params.toString()}`);
    } finally {
      setLoading(false);
    }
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
          disabled={loading}
          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg bg-white px-4 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50 disabled:opacity-70"
        >
          {loading ? "Generating..." : "Create Draft"}
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ArrowRight className="h-4 w-4" />
          )}
        </button>
      </div>
    </form>
  );
}