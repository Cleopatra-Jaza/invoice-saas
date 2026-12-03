import { requireOrg } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function csvCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

export async function GET(
  _request: Request,
  { params }: { params: { orgSlug: string } }
) {
  const { organizationId, organization } = await requireOrg(params.orgSlug);

  const invoices = await prisma.invoice.findMany({
    where: { organizationId },
    include: {
      client: { select: { name: true } },
      project: { select: { name: true } },
    },
    orderBy: { issueDate: "desc" },
  });

  const header = [
    "Invoice Number",
    "Client",
    "Project",
    "Status",
    "Currency",
    "Subtotal",
    "Tax",
    "Total",
    "Issue Date",
    "Due Date",
    "Paid At",
  ];

  const rows = invoices.map((invoice) => [
    invoice.number,
    invoice.client.name,
    invoice.project?.name ?? "",
    invoice.status,
    invoice.currency,
    Number(invoice.subtotal.toString()).toFixed(2),
    Number(invoice.tax.toString()).toFixed(2),
    Number(invoice.total.toString()).toFixed(2),
    invoice.issueDate.toISOString().slice(0, 10),
    invoice.dueDate.toISOString().slice(0, 10),
    invoice.paidAt ? invoice.paidAt.toISOString().slice(0, 10) : "",
  ]);

  const csv = [header, ...rows]
    .map((row) => row.map((cell) => csvCell(String(cell))).join(","))
    .join("\r\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${organization.slug}-invoices.csv"`,
    },
  });
}