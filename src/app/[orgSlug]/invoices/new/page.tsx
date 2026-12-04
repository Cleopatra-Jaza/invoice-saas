import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireOrg } from "@/lib/session";
import InvoiceForm from "../InvoiceForm";
import { createInvoice } from "../actions";
import { getMonthlyInvoiceCount, FREE_INVOICE_LIMIT } from "@/lib/plan";

type Prefill = {
  clientText?: string;
  description?: string;
  amount?: number;
  matchedClientId?: string | null;
  currency?: string;
  vatRate?: number;
  notes?: string;
  items?: { description: string; quantity: number; unitPrice: number }[];
};

function matchClient(
  clients: { id: string; name: string }[],
  text: string
): string | undefined {
  const needle = text.trim().toLowerCase();
  if (!needle) return undefined;
  return (
    clients.find((c) => c.id.toLowerCase() === needle)?.id ??
    clients.find((c) => c.name.toLowerCase() === needle)?.id ??
    clients.find(
      (c) => c.name.toLowerCase().includes(needle) || needle.includes(c.name.toLowerCase())
    )?.id
  );
}

export default async function NewInvoicePage({
  params,
  searchParams,
}: {
  params: { orgSlug: string };
  searchParams: { prefill?: string; client?: string; amount?: string; desc?: string };
}) {
  const { organizationId, organization } = await requireOrg(params.orgSlug);
  const [clients, projects] = await Promise.all([
    prisma.client.findMany({
      where: { organizationId },
      select: { id: true, name: true, email: true, company: true, address: true },
      orderBy: { name: "asc" },
    }),
    prisma.project.findMany({
      where: { organizationId },
      select: { id: true, name: true, clientId: true },
      orderBy: { name: "asc" },
    }),
  ]);

  let initialValues:
    | {
        clientId: string;
        currency?: string;
        taxRate?: number;
        notes?: string;
        items: { description: string; quantity: number; unitPrice: number }[];
      }
    | undefined;

  let prefill: Prefill = {};
  if (searchParams.prefill) {
    try {
      prefill = JSON.parse(searchParams.prefill) as Prefill;
    } catch {
      // Ignore malformed prefill payloads and fall back to an empty form.
    }
  }

  const clientText = searchParams.client ?? prefill.clientText ?? "";
  const description = searchParams.desc ?? prefill.description ?? "";
  const rawAmount = searchParams.amount ?? prefill.amount;
  const amount =
    typeof rawAmount === "number"
      ? rawAmount
      : typeof rawAmount === "string" && rawAmount.trim() !== ""
        ? Number(rawAmount)
        : undefined;

  if (Array.isArray(prefill.items) && prefill.items.length > 0) {
    initialValues = {
      clientId:
        prefill.matchedClientId ?? matchClient(clients, clientText) ?? clients[0]?.id ?? "",
      currency: prefill.currency,
      taxRate: typeof prefill.vatRate === "number" ? prefill.vatRate : undefined,
      notes: prefill.notes,
      items: prefill.items,
    };
  } else if (description || (amount !== undefined && Number.isFinite(amount))) {
    initialValues = {
      clientId: matchClient(clients, clientText) ?? clients[0]?.id ?? "",
      items: [
        {
          description: description || "Invoice",
          quantity: 1,
          unitPrice: amount !== undefined && Number.isFinite(amount) ? amount : 0,
        },
      ],
    };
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
          <h1 className="text-2xl font-semibold text-slate-100">New invoice</h1>
          <p className="mt-1 text-sm text-slate-600">
            {organization.plan === "PRO"
              ? "Unlimited"
              : `${monthlyUsed}/${FREE_INVOICE_LIMIT} invoices this month`}
          </p>
        </div>
        <Link href={`/${params.orgSlug}/invoices`} className="text-sm text-slate-600 hover:underline">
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
        organizationName={organization.name}
      />
    </div>
  );
}