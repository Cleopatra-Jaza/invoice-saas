"use client";

import { useState } from "react";

export default function CopyPublicLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="rounded-lg border border-white/10 bg-slate-900/60 p-4">
      <h2 className="text-sm font-medium text-slate-200">Public link</h2>
      <p className="mt-1 break-all text-sm text-slate-100">{url}</p>
      <button
        type="button"
        onClick={copy}
        className="mt-2 rounded-md border border-white/10 px-3 py-1.5 text-sm text-slate-100 hover:bg-slate-900/50"
      >
        {copied ? "Copied" : "Copy link"}
      </button>
    </div>
  );
}