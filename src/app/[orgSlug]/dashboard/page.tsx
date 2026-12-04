import Link from "next/link";
import type { ReactNode } from "react";
import { requireOrg } from "@/lib/session";
import { formatMoney } from "@/lib/money";
import { getDashboardData } from "@/lib/dashboard-data";
import QuickDraftBar from "./QuickDraftBar";
import RevenueChart from "./RevenueChart";
import StatusDonut from "./StatusDonut";
import { DollarSign, Clock, AlertTriangle, ChevronRight } from "lucide-react";
import {
  AnimatedCurrencyNumber,
  FadeInItem,
  FadeInStagger,
  SpotlightCard,
} from "@/components/ui/MotionPrimitives";

export const dynamic = "force-dynamic";

const statusStyles: Record<string, string> = {
  DRAFT: "border-white/15 bg-white/10 text-slate-300",
  SENT: "border-blue-400/30 bg-blue-500/15 text-blue-300",
  PAID: "border-emerald-400/30 bg-emerald-500/15 text-emerald-300",
  OVERDUE: "border-rose-400/30 bg-rose-500/15 text-rose-300",
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function DeltaBadge({
  current,
  previous,
  invert = false,
}: {
  current: number;
  previous: number;
  invert?: boolean;
}) {
  if (previous === 0) {
    return (
      <span className="inline-flex items-center rounded-full bg-indigo-500/20 px-2 py-0.5 text-xs font-medium text-indigo-200">
        This month
      </span>
    );
  }
  const pct = ((current - previous) / previous) * 100;
  const up = pct >= 0;
  const good = invert ? !up : up;
  const tone = good
    ? "bg-emerald-500/15 text-emerald-300"
    : "bg-rose-500/15 text-rose-300";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${tone}`}
    >
      <span aria-hidden="true">{up ? "\u25B2" : "\u25BC"}</span>
      <span className="tabular-nums">{Math.abs(pct).toFixed(1)}%</span>
      <span className="font-normal text-slate-400">vs last month</span>
    </span>
  );
}

function KpiCard({
  label,
  value,
  currency,
  caption,
  icon: Icon,
  tint,
  delta,
}: {
  label: string;
  value: number;
  currency: string;
  caption: string;
  icon: typeof DollarSign;
  tint: string;
  delta: ReactNode;
}) {
  return (
    <SpotlightCard>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-400">{label}</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-slate-100">
            <AnimatedCurrencyNumber value={value} currency={currency} />
          </p>
        </div>
        <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${tint}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {delta}
        <span className="text-xs text-slate-400">{caption}</span>
      </div>
    </SpotlightCard>
  );
}

export default async function OrgDashboardPage({
  params,
  searchParams,
}: {
  params: { orgSlug: string };
  searchParams: { currency?: string };
}) {
  const { organizationId, organization, role } = await requireOrg(params.orgSlug);
  const data = await getDashboardData(organizationId, searchParams.currency);
  const currency = data.selectedCurrency;
  const hasInvoices = data.currencies.length > 0;

  return (
    <div className="space-y-6">
      <QuickDraftBar orgSlug={params.orgSlug} />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100">Welcome to {organization.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-300">
            <span className="inline-flex rounded-full bg-white/10 px-2 py-1 text-xs font-medium text-slate-200">
              {organization.plan}
            </span>
            <span>Role: {role}</span>
          </div>
        </div>
        {hasInvoices ? (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-medium text-slate-300">Currency:</span>
            {data.currencies.map((c) => (
              <Link
                key={c}
                href={`/${params.orgSlug}/dashboard?currency=${c}`}
                className={`rounded-md border px-3 py-1 ${
                  c === currency
                    ? "border-indigo-500 bg-indigo-500 text-white"
                    : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                }`}
              >
                {c}
              </Link>
            ))}
          </div>
        ) : null}
      </div>

      {!hasInvoices ? (
        <div className="rounded-xl border border-dashed border-white/15 bg-slate-900/50 p-10 text-center backdrop-blur-xl">
          <p className="text-sm text-slate-300">No invoices yet.</p>
          <Link
            href={`/${params.orgSlug}/invoices/new`}
            className="mt-4 inline-flex rounded-md bg-indigo-500 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-400"
          >
            Create your first invoice
          </Link>
        </div>
      ) : (
        <>
          <FadeInStagger className="grid gap-4 sm:grid-cols-3">
            <FadeInItem>
              <KpiCard
                label="Total Revenue"
                value={data.totalRevenue}
                currency={currency}
                caption="paid invoices"
                icon={DollarSign}
                tint="bg-emerald-500/15 text-emerald-300"
                delta={
                  <DeltaBadge
                    current={data.comparisons.revenue.current}
                    previous={data.comparisons.revenue.previous}
                  />
                }
              />
            </FadeInItem>
            <FadeInItem>
              <KpiCard
                label="Pending"
                value={data.pendingTotal}
                currency={currency}
                caption={`${data.pendingCount} invoice(s)`}
                icon={Clock}
                tint="bg-amber-500/15 text-amber-300"
                delta={
                  <DeltaBadge
                    current={data.comparisons.pending.current}
                    previous={data.comparisons.pending.previous}
                    invert
                  />
                }
              />
            </FadeInItem>
            <FadeInItem>
              <KpiCard
                label="Overdue"
                value={data.overdueTotal}
                currency={currency}
                caption={`${data.overdueCount} invoice(s)`}
                icon={AlertTriangle}
                tint="bg-rose-500/15 text-rose-300"
                delta={
                  <DeltaBadge
                    current={data.comparisons.overdue.current}
                    previous={data.comparisons.overdue.previous}
                    invert
                  />
                }
              />
            </FadeInItem>
          </FadeInStagger>

          <FadeInStagger className="grid gap-4 lg:grid-cols-12">
            <FadeInItem className="lg:col-span-8">
              <SpotlightCard>
                <h2 className="text-sm font-semibold text-slate-100">Revenue last 6 months</h2>
                <div className="mt-3">
                  <RevenueChart data={data.monthlyRevenue} currency={currency} />
                </div>
              </SpotlightCard>
            </FadeInItem>
            <FadeInItem className="lg:col-span-4">
              <SpotlightCard>
                <h2 className="text-sm font-semibold text-slate-100">Invoice status</h2>
                <div className="mt-3">
                  <StatusDonut data={data.statusBreakdown} currency={currency} />
                </div>
              </SpotlightCard>
            </FadeInItem>
          </FadeInStagger>

          <SpotlightCard>
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <h2 className="text-sm font-semibold text-slate-100">Recent invoices</h2>
              <Link
                href={`/${params.orgSlug}/invoices`}
                className="text-sm font-medium text-indigo-300 hover:text-indigo-200"
              >
                View all
              </Link>
            </div>
            {data.recentInvoices.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-slate-600">No invoices yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-white/5 text-slate-300">
                    <tr>
                      <th className="px-5 py-2.5 font-medium">Invoice</th>
                      <th className="px-5 py-2.5 font-medium">Project</th>
                      <th className="px-5 py-2.5 font-medium">Amount</th>
                      <th className="px-5 py-2.5 font-medium">Status</th>
                      <th className="px-5 py-2.5" />
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentInvoices.map((inv) => (
                      <tr key={inv.id} className="border-t border-white/10">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-semibold text-indigo-200">
                              {initials(inv.clientName)}
                            </span>
                            <div className="min-w-0">
                              <Link
                                href={`/${params.orgSlug}/invoices/${inv.id}`}
                                className="block truncate font-medium text-slate-100 hover:text-indigo-300"
                              >
                                {inv.number}
                              </Link>
                              <span className="block truncate text-xs text-slate-400">
                                {inv.clientName}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-slate-300">{inv.projectName ?? "—"}</td>
                        <td className="px-5 py-3 font-medium tabular-nums text-slate-100">
                          {formatMoney(inv.total, inv.currency)}
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${
                              statusStyles[inv.status] ?? "border-white/15 bg-white/10 text-slate-300"
                            }`}
                          >
                            {inv.status}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <Link
                            href={`/${params.orgSlug}/invoices/${inv.id}`}
                            className="inline-flex items-center text-slate-400 hover:text-indigo-300"
                            aria-label={`View invoice ${inv.number}`}
                          >
                            <ChevronRight className="h-4 w-4" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </SpotlightCard>
        </>
      )}
    </div>
  );
}
