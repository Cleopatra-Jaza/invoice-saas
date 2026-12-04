import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireOrg } from "@/lib/session";
import DeleteProjectButton from "./DeleteProjectButton";

const statusStyles: Record<string, string> = {
  ACTIVE: "bg-emerald-500/15 text-emerald-300",
  COMPLETED: "bg-blue-500/15 text-blue-300",
  ARCHIVED: "bg-white/10 text-slate-100",
};

export default async function ProjectsPage({ params }: { params: { orgSlug: string } }) {
  const { organizationId, role } = await requireOrg(params.orgSlug);
  const projects = await prisma.project.findMany({
    where: { organizationId },
    include: { client: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold text-slate-100">Projects</h1>
        <Link
          href={`/${params.orgSlug}/projects/new`}
          className="inline-flex items-center justify-center rounded-md bg-indigo-500 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-400"
        >
          New project
        </Link>
      </div>
      {projects.length === 0 ? (
        <div className="rounded-lg border border-dashed border-white/10 bg-slate-900/60 p-8 text-center text-sm text-slate-300">
          No projects found.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-white/10 bg-slate-900/60">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-slate-900/50 text-slate-300">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Client</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 text-slate-100">{p.name}</td>
                  <td className="px-4 py-3 text-slate-100">{p.client?.name || "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${statusStyles[p.status] || ""}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Link href={`/${params.orgSlug}/projects/${p.id}/edit`} className="text-sm text-slate-100 hover:underline">
                        Edit
                      </Link>
                      {role === "OWNER" ? (
                        <DeleteProjectButton orgSlug={params.orgSlug} projectId={p.id} />
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
