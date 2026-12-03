import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { formatMoney } from "@/lib/money";
import { sendOverdueReminderEmail } from "@/lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function authorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const header = request.headers.get("authorization");
  if (!header || !header.startsWith("Bearer ")) return false;
  const provided = header.slice("Bearer ".length);
  const a = Buffer.from(provided);
  const b = Buffer.from(secret);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function GET(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const due = await prisma.invoice.findMany({
    where: { status: "SENT", dueDate: { lt: now } },
    include: { client: true, organization: true },
    orderBy: { dueDate: "asc" },
  });

  let updated = 0;
  if (due.length > 0) {
    const result = await prisma.$transaction(
      due.map((invoice) =>
        prisma.invoice.updateMany({
          where: { id: invoice.id, status: "SENT" },
          data: { status: "OVERDUE" },
        })
      )
    );
    updated = result.reduce((sum, r) => sum + r.count, 0);
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  let sent = 0;
  for (const invoice of due) {
    try {
      await sendOverdueReminderEmail({
        to: invoice.client.email,
        organizationName: invoice.organization.name,
        clientName: invoice.client.name,
        invoiceNumber: invoice.number,
        totalFormatted: formatMoney(Number(invoice.total), invoice.currency),
        dueDate: invoice.dueDate.toISOString().slice(0, 10),
        publicUrl: `${appUrl}/invoice/${invoice.publicToken}`,
      });
      sent += 1;
    } catch {
      // Best-effort delivery: a single failing reminder must not abort the run.
    }
  }

  return NextResponse.json({ processed: due.length, updated, sent });
}