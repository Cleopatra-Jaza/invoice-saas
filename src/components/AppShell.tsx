"use client";

import { ReactNode, useCallback, useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import CommandPalette from "@/components/CommandPalette";
import AiAssistantWidget from "@/components/AiAssistantWidget";

type Org = { slug: string; name: string };
type Role = "OWNER" | "MEMBER";
type ClientLite = { id: string; name: string };
type InvoiceLite = { id: string; number: string; clientName: string };

export default function AppShell({
  orgSlug,
  orgName,
  role,
  organizations,
  userName,
  clients,
  invoices,
  children,
}: {
  orgSlug: string;
  orgName: string;
  role: Role;
  organizations: Org[];
  userName: string;
  clients: ClientLite[];
  invoices: InvoiceLite[];
  children: ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const openPalette = useCallback(() => setPaletteOpen(true), []);
  const closePalette = useCallback((open: boolean) => setPaletteOpen(open), []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const isK = event.key.toLowerCase() === "k";
      if (isK && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setPaletteOpen((v) => !v);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-violet-50/40">
      <Sidebar
        orgSlug={orgSlug}
        role={role}
        organizations={organizations}
        userName={userName}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="md:pl-64">
        <Topbar
          orgSlug={orgSlug}
          onOpenMenu={() => setMobileOpen(true)}
          onOpenSearch={openPalette}
        />
        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>

      <CommandPalette
        open={paletteOpen}
        onOpenChange={closePalette}
        orgSlug={orgSlug}
        role={role}
        clients={clients}
        invoices={invoices}
      />

      <AiAssistantWidget orgSlug={orgSlug} orgName={orgName} />
    </div>
  );
}