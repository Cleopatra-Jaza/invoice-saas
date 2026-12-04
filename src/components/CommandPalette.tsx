"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  FileText,
  UsersRound,
  CreditCard,
  Plus,
  Search,
} from "lucide-react";

type Role = "OWNER" | "MEMBER";
type ClientLite = { id: string; name: string };
type InvoiceLite = { id: string; number: string; clientName: string };

type NavigateItem = {
  key: string;
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  ownerOnly?: boolean;
};

const NAV_ITEMS: NavigateItem[] = [
  { key: "dashboard", label: "Dashboard", href: "dashboard", icon: LayoutDashboard },
  { key: "clients", label: "Clients", href: "clients", icon: Users },
  { key: "projects", label: "Projects", href: "projects", icon: FolderKanban },
  { key: "invoices", label: "Invoices", href: "invoices", icon: FileText },
  { key: "team", label: "Team", href: "team", icon: UsersRound, ownerOnly: true },
  { key: "billing", label: "Billing", href: "billing", icon: CreditCard, ownerOnly: true },
];

const QUICK_ACTIONS = [
  { key: "new-invoice", label: "New invoice", href: "invoices/new", icon: Plus },
  { key: "new-client", label: "New client", href: "clients/new", icon: Plus },
  { key: "new-project", label: "New project", href: "projects/new", icon: Plus },
];

export default function CommandPalette({
  open,
  onOpenChange,
  orgSlug,
  role,
  clients,
  invoices,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orgSlug: string;
  role: Role;
  clients: ClientLite[];
  invoices: InvoiceLite[];
}) {
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onOpenChange(false);
      }
    }
    if (open) {
      document.addEventListener("keydown", onKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onOpenChange]);

  function go(href: string) {
    onOpenChange(false);
    router.push(`/${orgSlug}/${href}`);
  }

  const navItems = NAV_ITEMS.filter((item) => !item.ownerOnly || role === "OWNER");

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
          <motion.div
            className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => onOpenChange(false)}
            aria-hidden="true"
          />

          <motion.div
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-slate-900/80 shadow-2xl backdrop-blur-xl"
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
          >
            <Command
              label="Command palette"
              className="[&_[cmdk-input]]:h-12 [&_[cmdk-input]]:w-full [&_[cmdk-input]]:border-0 [&_[cmdk-input]]:bg-transparent [&_[cmdk-input]]:px-4 [&_[cmdk-input]]:text-sm [&_[cmdk-input]]:text-slate-100 [&_[cmdk-input]]:placeholder:text-slate-400 [&_[cmdk-input]]:focus:outline-none [&_[cmdk-list]]:max-h-[52vh] [&_[cmdk-list]]:overflow-y-auto [&_[cmdk-list]]:p-2 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wide [&_[cmdk-group-heading]]:text-slate-400 [&_[cmdk-item]]:flex [&_[cmdk-item]]:cursor-pointer [&_[cmdk-item]]:items-center [&_[cmdk-item]]:gap-2.5 [&_[cmdk-item]]:rounded-lg [&_[cmdk-item]]:px-2.5 [&_[cmdk-item]]:py-2 [&_[cmdk-item]]:text-sm [&_[cmdk-item]]:text-slate-200 [&_[cmdk-item][data-selected=true]]:bg-indigo-500/20 [&_[cmdk-item][data-selected=true]]:text-indigo-100"
            >
              <div className="flex items-center gap-2 border-b border-white/10 px-4">
                <Search className="h-4 w-4 shrink-0 text-slate-400" />
                <Command.Input placeholder="Search clients, invoices, pages..." autoFocus />
              </div>

              <Command.List>
                <Command.Empty className="px-4 py-8 text-center text-sm text-slate-400">
                  No results found.
                </Command.Empty>

                <Command.Group heading="Quick actions">
                  {QUICK_ACTIONS.map((action) => {
                    const Icon = action.icon;
                    return (
                      <Command.Item
                        key={action.key}
                        value={`quick ${action.label}`}
                        onSelect={() => go(action.href)}
                      >
                        <Icon className="h-4 w-4 text-slate-500" />
                        <span>{action.label}</span>
                      </Command.Item>
                    );
                  })}
                </Command.Group>

                <Command.Group heading="Navigate">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Command.Item
                        key={item.key}
                        value={`navigate ${item.label}`}
                        onSelect={() => go(item.href)}
                      >
                        <Icon className="h-4 w-4 text-slate-500" />
                        <span>{item.label}</span>
                      </Command.Item>
                    );
                  })}
                </Command.Group>

                {clients.length > 0 ? (
                  <Command.Group heading="Clients">
                    {clients.map((client) => (
                      <Command.Item
                        key={`client-${client.id}`}
                        value={`client ${client.name}`}
                        onSelect={() => go(`clients/${client.id}/edit`)}
                      >
                        <Users className="h-4 w-4 text-slate-500" />
                        <span className="truncate">{client.name}</span>
                      </Command.Item>
                    ))}
                  </Command.Group>
                ) : null}

                {invoices.length > 0 ? (
                  <Command.Group heading="Invoices">
                    {invoices.map((invoice) => (
                      <Command.Item
                        key={`invoice-${invoice.id}`}
                        value={`invoice ${invoice.number} ${invoice.clientName}`}
                        onSelect={() => go(`invoices/${invoice.id}`)}
                      >
                        <FileText className="h-4 w-4 text-slate-500" />
                        <span className="truncate">
                          {invoice.number}
                          <span className="text-slate-400"> &middot; {invoice.clientName}</span>
                        </span>
                      </Command.Item>
                    ))}
                  </Command.Group>
                ) : null}
              </Command.List>
            </Command>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}