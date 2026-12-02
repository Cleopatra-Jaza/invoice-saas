"use client";

import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { formatMoney } from "@/lib/money";

type Slice = { status: string; count: number; total: number };

const COLORS: Record<string, string> = {
  PAID: "#10b981",
  SENT: "#3b82f6",
  OVERDUE: "#f43f5e",
};

const LABELS: Record<string, string> = {
  PAID: "Paid",
  SENT: "Pending",
  OVERDUE: "Overdue",
};

export default function StatusDonut({
  data,
  currency,
}: {
  data: Slice[];
  currency: string;
}) {
  const slices = data.filter((d) => d.count > 0);
  const totalCount = slices.reduce((sum, d) => sum + d.count, 0);

  if (slices.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-500">
        No invoices in {currency} yet.
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={slices}
              dataKey="total"
              nameKey="status"
              innerRadius="62%"
              outerRadius="88%"
              paddingAngle={2}
              stroke="none"
            >
              {slices.map((slice) => (
                <Cell key={slice.status} fill={COLORS[slice.status] ?? "#94a3b8"} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold tabular-nums text-slate-900">{totalCount}</span>
          <span className="text-xs text-slate-500">invoices</span>
        </div>
      </div>

      <ul className="mt-4 w-full space-y-2">
        {data.map((slice) => (
          <li key={slice.status} className="flex items-center gap-2 text-sm">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: COLORS[slice.status] ?? "#94a3b8" }}
            />
            <span className="flex-1 text-slate-700">{LABELS[slice.status] ?? slice.status}</span>
            <span className="tabular-nums text-slate-500">{slice.count}</span>
            <span className="w-24 text-right font-medium tabular-nums text-slate-900">
              {formatMoney(slice.total, currency)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}