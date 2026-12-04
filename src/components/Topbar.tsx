"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, Search, Plus } from "lucide-react";

export default function Topbar({
  orgSlug,
  onOpenMenu,
  onOpenSearch,
}: {
  orgSlug: string;
  onOpenMenu: () => void;
  onOpenSearch: () => void;
}) {
  const [shortcut, setShortcut] = useState("Ctrl K");

  useEffect(() => {
    const isMac =
      typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/.test(navigator.platform);
    setShortcut(isMac ? "\u2318 K" : "Ctrl K");
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-900/60 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onOpenMenu}
          className="rounded-md p-2 text-slate-300 hover:bg-white/10 md:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={onOpenSearch}
          className="group flex h-10 flex-1 items-center gap-2.5 rounded-lg border border-white/10 bg-white/5 px-3 text-left text-sm text-slate-300 transition hover:border-indigo-400/50 hover:bg-white/10 sm:max-w-md"
          aria-label="Search clients, invoices and pages"
        >
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <span className="min-w-0 flex-1 truncate">Search clients, invoices...</span>
          <kbd className="hidden shrink-0 rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[11px] font-medium text-slate-300 sm:inline-block">
            {shortcut}
          </kbd>
        </button>

        <div className="ml-auto flex items-center">
          <Link
            href={`/${orgSlug}/invoices/new`}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-indigo-500 px-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-400"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">New invoice</span>
          </Link>
        </div>
      </div>
    </header>
  );
}