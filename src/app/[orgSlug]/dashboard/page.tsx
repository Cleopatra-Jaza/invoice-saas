import Link from "next/link";
import type { ReactNode } from "react";
import { requireOrg } from "@/lib/session";
import { formatMoney } from "@/lib/money";
import { getDashboardData } from "@/lib/dashboard-data";
import QuickDraftBar from "./QuickDraftBar";
import RevenueChart from "./RevenueChart";
import StatusDonut from "./StatusDonut";
import { DollarSign, Clock, AlertTriangle, ChevronRight } from "lucide-react";
import { AnimatedCounter, FadeInItem, FadeInStagger } from "@/components/MotionPrimitives";

export const dynamic = "force-dynamic";

const statusStyles: Record<string, string> = {
  DRAFT: "border-slate-200 bg-slate-100 text-slate-700",
  SENT: "border-blue-200 bg-blue-50 text-blue-700",
  PAID: "border-emerald-200 bg-emerald-50 text-emerald-700",
  OVERDUE: "border-rose-200 bg-rose-50 text-rose-700",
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
      <span className="inline-flex items-center rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
        This month
      </span>
    );
  }
  const pct = ((current - previous) / previous) * 100;
  const up = pct >= 0;
  const good = invert ? !up : up;
  const tone = good ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${tone}`}
    >
      <span aria-hidden="true">{up ? "\u25B2" : "\u25BC"}</span>
      <span className="tabular-nums">{Math.abs(pct).toFixed(1)}%</span>
      <span className="font-normal text-slate-500">vs last month</span>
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
    <div className="rounded-xl border border-white/60 bg-white/75 p-5 shadow-sm backdrop-blur-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-600">{label}</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-slate-900">
            <AnimatedCounter value={value} currency={currency} />
          </p>
        </div>
        <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${tint}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {delta}
        <span className="text-xs text-slate-500">{caption}</span>
      </div>
    </div>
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
          <h1 className="text-2xl font-semibold text-slate-900">Welcome to {organization.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-600">
            <span className="inline-flex rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
              {organization.plan}
            </span>
            <span>Role: {role}</span>
          </div>
        </div>
        {hasInvoices ? (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-medium text-slate-600">Currency:</span>
            {data.currencies.map((c) => (
              <Link
                key={c}
                href={`/${params.orgSlug}/dashboard?currency=${c}`}
                className={`rounded-md border px-3 py-1 ${
                  c === currency
                    ? "border-indigo-600 bg-indigo-600 text-white"
                    : "border-slate-300 text-slate-700 hover:bg-slate-50"
                }`}
              >
                {c}
              </Link>
            ))}
          </div>
        ) : null}
      </div>

      {!hasInvoices ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm text-slate-600">No invoices yet.</p>
          <Link
            href={`/${params.orgSlug}/invoices/new`}
            className="mt-4 inline-flex rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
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
                tint="bg-emerald-50 text-emerald-600"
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
                tint="bg-amber-50 text-amber-600"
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
                tint="bg-rose-50 text-rose-600"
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
            <FadeInItem className="rounded-xl border border-white/60 bg-white/75 p-5 shadow-sm backdrop-blur-md lg:col-span-8">
              <h2 className="text-sm font-semibold text-slate-800">Revenue last 6 months</h2>
              <div className="mt-3">
                <RevenueChart data={data.monthlyRevenue} currency={currency} />
              </div>
            </FadeInItem>
            <FadeInItem className="rounded-xl border border-white/60 bg-white/75 p-5 shadow-sm backdrop-blur-md lg:col-span-4">
              <h2 className="text-sm font-semibold text-slate-800">Invoice status</h2>
              <div className="mt-3">
                <StatusDonut data={data.statusBreakdown} currency={currency} />
              </div>
            </FadeInItem>
          </FadeInStagger>

          <div className="rounded-xl border border-white/60 bg-white/75 shadow-sm backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2 className="text-sm font-semibold text-slate-800">Recent invoices</h2>
              <Link
                href={`/${params.orgSlug}/invoices`}
                className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
              >
                View all
              </Link>
            </div>
            {data.recentInvoices.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-slate-600">No invoices yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600">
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
                      <tr key={inv.id} className="border-t border-slate-100">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">
                              {initials(inv.clientName)}
                            </span>
                            <div className="min-w-0">
                              <Link
                                href={`/${params.orgSlug}/invoices/${inv.id}`}
                                className="block truncate font-medium text-slate-900 hover:text-indigo-600"
                              >
                                {inv.number}
                              </Link>
                              <span className="block truncate text-xs text-slate-500">
                                {inv.clientName}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-slate-700">{inv.projectName ?? "—"}</td>
                        <td className="px-5 py-3 font-medium tabular-nums text-slate-900">
                          {formatMoney(inv.total, inv.currency)}
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${
                              statusStyles[inv.status] ?? "border-slate-200 bg-slate-100 text-slate-700"
                            }`}
                          >
                            {inv.status}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <Link
                            href={`/${params.orgSlug}/invoices/${inv.id}`}
                            className="inline-flex items-center text-slate-500 hover:text-indigo-600"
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
          </div>
        </>
      )}
    </div>
  );
}