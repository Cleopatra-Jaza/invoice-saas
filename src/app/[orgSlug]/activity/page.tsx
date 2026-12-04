import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireOwner } from "@/lib/permissions";

export const dynamic = "force-dynamic";

const ACTION_STYLES: Record<string, string> = {
  INVOICE_CREATED: "border-indigo-200 bg-indigo-50 text-indigo-700",
  INVOICE_SENT: "border-blue-200 bg-blue-50 text-blue-300",
  INVOICE_PAID: "border-emerald-200 bg-emerald-50 text-emerald-700",
  INVOICE_DELETED: "border-rose-200 bg-rose-50 text-rose-700",
  MEMBER_INVITED: "border-violet-200 bg-violet-50 text-violet-700",
  INVITE_REVOKED: "border-amber-200 bg-amber-50 text-amber-700",
  SUBSCRIPTION_ACTIVATED: "border-emerald-200 bg-emerald-50 text-emerald-700",
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function relativeTime(date: Date): string {
  const seconds = Math.round((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

export default async function ActivityPage({ params }: { params: { orgSlug: string } }) {
  const ctx = await requireOwner(params.orgSlug);
  if (!ctx.isOwner) notFound();

  const events = await prisma.auditLog.findMany({
    where: { organizationId: ctx.organizationId },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100">Activity</h1>
        <p className="mt-1 text-sm text-slate-600">
          Latest 50 audit events for {ctx.organization.name}.
        </p>
      </div>

      {events.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/10 bg-slate-900/60 p-10 text-center text-sm text-slate-600">
          No activity recorded yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-white/10/80 bg-slate-900/60 shadow-sm">
          <ul className="divide-y divide-slate-100">
            {events.map((event) => (
              <li key={event.id} className="flex items-start gap-3 px-5 py-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-semibold text-slate-700">
                  {initials(event.actorName)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-slate-100">{event.actorName}</span>
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${
                        ACTION_STYLES[event.action] ?? "border-white/10 bg-white/10 text-slate-700"
                      }`}
                    >
                      {event.action}
                    </span>
                    <span className="text-xs text-slate-500">
                      {event.entityType.toLowerCase()} · {event.entityId.slice(0, 8)}
                    </span>
                  </div>
                  {event.metadata ? (
                    <p className="mt-1 truncate text-xs text-slate-500">{event.metadata}</p>
                  ) : null}
                </div>
                <span className="shrink-0 text-xs text-slate-500">
                  {relativeTime(event.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}