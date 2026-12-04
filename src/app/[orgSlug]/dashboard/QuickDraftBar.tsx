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
      className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 shadow-[0_8px_32px_rgba(0,0,0,0.4)] backdrop-blur-xl"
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
          className="h-11 flex-1 rounded-lg border border-white/10 bg-white/5 px-3.5 text-sm text-slate-100 placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none"
          aria-label="Quick invoice draft"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg bg-indigo-500 px-4 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-400 disabled:opacity-70"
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