import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireOrg } from "@/lib/session";
import InvoiceForm from "../InvoiceForm";
import { createInvoice } from "../actions";
import { getMonthlyInvoiceCount, FREE_INVOICE_LIMIT } from "@/lib/plan";

export default async function NewInvoicePage({
  params,
  searchParams,
}: {
  params: { orgSlug: string };
  searchParams: { prefill?: string };
}) {
  const { organizationId, organization } = await requireOrg(params.orgSlug);
  const [clients, projects] = await Promise.all([
    prisma.client.findMany({
      where: { organizationId },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.project.findMany({
      where: { organizationId },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  let initialValues:
    | {
        clientId: string;
        items: { description: string; quantity: number; unitPrice: number }[];
      }
    | undefined;

  if (searchParams.prefill) {
    try {
      const parsed = JSON.parse(searchParams.prefill) as {
        clientText?: string;
        description?: string;
        amount?: number;
      };
      const clientText = (parsed.clientText ?? "").trim().toLowerCase();
      const description = (parsed.description ?? "").trim();
      const amount =
        typeof parsed.amount === "number" && Number.isFinite(parsed.amount) ? parsed.amount : 0;

      if (description || amount) {
        const matched = clientText
          ? clients.find((c) => c.name.toLowerCase() === clientText) ??
            clients.find(
              (c) =>
                c.name.toLowerCase().includes(clientText) ||
                clientText.includes(c.name.toLowerCase())
            )
          : undefined;

        initialValues = {
          clientId: matched?.id ?? clients[0]?.id ?? "",
          items: [{ description: description || "Invoice", quantity: 1, unitPrice: amount }],
        };
      }
    } catch {
      // Ignore malformed prefill payloads and fall back to an empty form.
    }
  }

  const monthlyUsed =
    organization.plan === "FREE"
      ? await getMonthlyInvoiceCount(organizationId)
      : 0;

  const action = createInvoice.bind(null, params.orgSlug);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">New invoice</h1>
          <p className="mt-1 text-sm text-gray-700">
            {organization.plan === "PRO"
              ? "Unlimited"
              : `${monthlyUsed}/${FREE_INVOICE_LIMIT} invoices this month`}
          </p>
        </div>
        <Link href={`/${params.orgSlug}/invoices`} className="text-sm text-gray-900 hover:underline">
          Back to invoices
        </Link>
      </div>
      <InvoiceForm
        orgSlug={params.orgSlug}
        clients={clients}
        projects={projects}
        action={action}
        initialValues={initialValues}
        submitLabel="Create invoice"
      />
    </div>
  );
}