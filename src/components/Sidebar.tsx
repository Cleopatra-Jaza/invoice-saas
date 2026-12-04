"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  FileText,
  UsersRound,
  CreditCard,
  History,
  ChevronsUpDown,
  Check,
  X,
} from "lucide-react";
import BrandMark from "@/components/BrandMark";
import SignOutButton from "@/app/[orgSlug]/SignOutButton";

type Org = { slug: string; name: string };
type Role = "OWNER" | "MEMBER";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  ownerOnly?: boolean;
};

const NAV_ITEMS: NavItem[] = [
  { href: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "clients", label: "Clients", icon: Users },
  { href: "projects", label: "Projects", icon: FolderKanban },
  { href: "invoices", label: "Invoices", icon: FileText },
  { href: "team", label: "Team", icon: UsersRound, ownerOnly: true },
  { href: "billing", label: "Billing", icon: CreditCard, ownerOnly: true },
  { href: "activity", label: "Activity", icon: History, ownerOnly: true },
];

export default function Sidebar({
  orgSlug,
  role,
  organizations,
  userName,
  mobileOpen,
  onClose,
}: {
  orgSlug: string;
  role: Role;
  organizations: Org[];
  userName: string;
  mobileOpen: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const currentOrg = organizations.find((o) => o.slug === orgSlug);
  const orgName = currentOrg?.name ?? orgSlug;
  const orgInitial = orgName.trim().charAt(0).toUpperCase() || "?";

  const items = NAV_ITEMS.filter((item) => !item.ownerOnly || role === "OWNER");

  function switchOrg(slug: string) {
    setSwitcherOpen(false);
    onClose();
    if (slug !== orgSlug) {
      router.push(`/${slug}/dashboard`);
    }
  }

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm transition-opacity md:hidden ${
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/10 bg-slate-900/60 backdrop-blur-xl transition-transform duration-200 md:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Primary"
      >
        <div className="flex h-16 items-center justify-between px-4">
          <Link href={`/${orgSlug}/dashboard`} onClick={onClose} className="shrink-0">
            <BrandMark />
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-300 hover:bg-white/10 md:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Workspace switcher */}
        <div className="relative px-3 pb-3">
          <button
            type="button"
            onClick={() => setSwitcherOpen((v) => !v)}
            className="flex w-full items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-left shadow-sm backdrop-blur-md transition hover:border-indigo-400/50"
            aria-haspopup="listbox"
            aria-expanded={switcherOpen}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500 text-sm font-semibold text-white">
              {orgInitial}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-slate-100">{orgName}</span>
              <span className="block truncate text-xs text-slate-400">Workspace</span>
            </span>
            <ChevronsUpDown className="h-4 w-4 shrink-0 text-slate-400" />
          </button>

          {switcherOpen ? (
            <div
              role="listbox"
              className="absolute left-3 right-3 top-full z-10 mt-1 overflow-hidden rounded-xl border border-white/10 bg-slate-900/90 p-1 shadow-2xl backdrop-blur-xl"
            >
              {organizations.map((org) => {
                const active = org.slug === orgSlug;
                return (
                  <button
                    key={org.slug}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => switchOrg(org.slug)}
                    className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm ${
                      active
                        ? "bg-indigo-500/20 text-indigo-200"
                        : "text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/10 text-xs font-semibold text-slate-200">
                      {org.name.trim().charAt(0).toUpperCase() || "?"}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{org.name}</span>
                    {active ? <Check className="h-4 w-4 shrink-0" /> : null}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
          {items.map((item) => {
            const href = `/${orgSlug}/${item.href}`;
            const active = pathname === href || pathname.startsWith(`${href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={href}
                onClick={onClose}
                className={`relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-indigo-500/20 text-indigo-100 shadow-sm"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                {active ? (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-full bg-indigo-400" />
                ) : null}
                <Icon
                  className={`h-4 w-4 ${active ? "text-indigo-300" : "text-slate-400"}`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div className="border-t border-white/10 p-3">
          <div className="mb-2 flex items-center gap-2.5 px-1">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm font-semibold text-slate-200">
              {userName.trim().charAt(0).toUpperCase() || "?"}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-slate-100">{userName}</span>
              <span className="block text-xs text-slate-400">{role}</span>
            </span>
          </div>
          <SignOutButton />
        </div>
      </aside>
    </>
  );
}