import { ReactNode } from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getUserOrganizations, requireOrg } from "@/lib/session";
import AppShell from "@/components/AppShell";

export default async function OrgLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: { orgSlug: string };
}) {
  const { organizationId, organization, role } = await requireOrg(params.orgSlug);
  const session = await getServerSession(authOptions);
  const organizations = session?.user?.id ? await getUserOrganizations(session.user.id) : [];

  // Tenant-scoped palette data. organizationId comes only from requireOrg().
  const [clients, invoices] = await Promise.all([
    prisma.client.findMany({
      where: { organizationId },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.invoice.findMany({
      where: { organizationId },
      select: { id: true, number: true, client: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  const userName = session?.user?.name ?? session?.user?.email ?? "Account";

  return (
    <AppShell
      orgSlug={params.orgSlug}
      orgName={organization.name}
      role={role}
      organizations={organizations.map((o) => ({ slug: o.slug, name: o.name }))}
      userName={userName}
      clients={clients.map((c) => ({ id: c.id, name: c.name }))}
      invoices={invoices.map((i) => ({
        id: i.id,
        number: i.number,
        clientName: i.client?.name ?? "",
      }))}
    >
      {children}
    </AppShell>
  );
}