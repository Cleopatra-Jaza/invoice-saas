import { prisma } from "@/lib/prisma";

export type AuditEvent = {
  organizationId: string;
  actorId?: string | null;
  actorName: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Record<string, unknown> | string | null;
};

export async function resolveActorName(userId: string | null | undefined): Promise<string> {
  if (!userId) return "System";
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true },
    });
    return user?.name ?? "User";
  } catch {
    return "User";
  }
}

export async function logAuditEvent(event: AuditEvent): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        organizationId: event.organizationId,
        actorId: event.actorId ?? null,
        actorName: event.actorName,
        action: event.action,
        entityType: event.entityType,
        entityId: event.entityId,
        metadata:
          event.metadata == null
            ? null
            : typeof event.metadata === "string"
              ? event.metadata
              : JSON.stringify(event.metadata),
      },
    });
  } catch {
    // Audit logging must never block or fail the primary user action.
  }
}