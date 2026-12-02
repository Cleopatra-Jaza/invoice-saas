import { prisma } from "@/lib/prisma";
import { syncOverdueInvoices } from "@/lib/invoice-status";

export type Comparison = { current: number; previous: number };

export type StatusSlice = { status: string; count: number; total: number };

export type DashboardData = {
  currencies: string[];
  selectedCurrency: string;
  totalRevenue: number;
  pendingTotal: number;
  pendingCount: number;
  overdueTotal: number;
  overdueCount: number;
  comparisons: {
    revenue: Comparison;
    pending: Comparison;
    overdue: Comparison;
  };
  monthlyRevenue: { label: string; revenue: number }[];
  statusBreakdown: StatusSlice[];
  recentInvoices: {
    id: string;
    number: string;
    clientName: string;
    projectName: string | null;
    total: number;
    currency: string;
    status: string;
  }[];
};

function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export async function getDashboardData(
  organizationId: string,
  requestedCurrency?: string
): Promise<DashboardData> {
  await syncOverdueInvoices(organizationId);

  const counts = await prisma.invoice.groupBy({
    by: ["currency"],
    where: { organizationId },
    _count: { _all: true },
  });
  const currencies = counts.map((c) => c.currency).sort();
  const mostUsed =
    [...counts].sort(
      (a, b) => b._count._all - a._count._all || a.currency.localeCompare(b.currency)
    )[0]?.currency ?? "GBP";

  const allowed = ["GBP", "USD", "EUR"];
  const currency =
    requestedCurrency && allowed.includes(requestedCurrency)
      ? requestedCurrency
      : mostUsed;

  const [invoices, recent] = await Promise.all([
    prisma.invoice.findMany({
      where: { organizationId, currency },
      select: {
        id: true,
        number: true,
        status: true,
        total: true,
        paidAt: true,
        issueDate: true,
        createdAt: true,
        client: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.invoice.findMany({
      where: { organizationId },
      select: {
        id: true,
        number: true,
        status: true,
        total: true,
        currency: true,
        client: { select: { name: true } },
        project: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  let totalRevenue = 0;
  let pendingTotal = 0;
  let pendingCount = 0;
  let overdueTotal = 0;
  let overdueCount = 0;

  const now = new Date();
  const currentKey = monthKey(now);
  const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const previousKey = monthKey(prevDate);

  let revenueCurrent = 0;
  let revenuePrevious = 0;
  let pendingCurrent = 0;
  let pendingPrevious = 0;
  let overdueCurrent = 0;
  let overduePrevious = 0;

  const breakdown: Record<string, StatusSlice> = {
    PAID: { status: "PAID", count: 0, total: 0 },
    SENT: { status: "SENT", count: 0, total: 0 },
    OVERDUE: { status: "OVERDUE", count: 0, total: 0 },
  };

  for (const inv of invoices) {
    const total = Number(inv.total);
    if (inv.status === "PAID") totalRevenue += total;
    if (inv.status === "SENT") {
      pendingTotal += total;
      pendingCount += 1;
    }
    if (inv.status === "OVERDUE") {
      overdueTotal += total;
      overdueCount += 1;
    }

    const slice = breakdown[inv.status];
    if (slice) {
      slice.count += 1;
      slice.total += total;
    }

    if (inv.status === "PAID") {
      const paidKey = monthKey(inv.paidAt ?? inv.createdAt);
      if (paidKey === currentKey) revenueCurrent += total;
      else if (paidKey === previousKey) revenuePrevious += total;
    }
    if (inv.status === "SENT") {
      const issueKey = monthKey(inv.issueDate);
      if (issueKey === currentKey) pendingCurrent += total;
      else if (issueKey === previousKey) pendingPrevious += total;
    }
    if (inv.status === "OVERDUE") {
      const issueKey = monthKey(inv.issueDate);
      if (issueKey === currentKey) overdueCurrent += total;
      else if (issueKey === previousKey) overduePrevious += total;
    }
  }

  const months: { key: string; label: string; revenue: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      key: monthKey(d),
      label: d.toLocaleString("en-GB", { month: "short", year: "2-digit" }),
      revenue: 0,
    });
  }
  const byKey = new Map(months.map((m) => [m.key, m]));
  for (const inv of invoices) {
    if (inv.status !== "PAID") continue;
    const date = inv.paidAt ?? inv.createdAt;
    const slot = byKey.get(monthKey(date));
    if (slot) slot.revenue += Number(inv.total);
  }

  const recentInvoices = recent.map((inv) => ({
    id: inv.id,
    number: inv.number,
    clientName: inv.client.name,
    projectName: inv.project?.name ?? null,
    total: Number(inv.total),
    currency: inv.currency,
    status: inv.status as string,
  }));

  return {
    currencies,
    selectedCurrency: currency,
    totalRevenue,
    pendingTotal,
    pendingCount,
    overdueTotal,
    overdueCount,
    comparisons: {
      revenue: { current: revenueCurrent, previous: revenuePrevious },
      pending: { current: pendingCurrent, previous: pendingPrevious },
      overdue: { current: overdueCurrent, previous: overduePrevious },
    },
    monthlyRevenue: months.map((m) => ({ label: m.label, revenue: m.revenue })),
    statusBreakdown: Object.values(breakdown),
    recentInvoices,
  };
}