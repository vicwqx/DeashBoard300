import { prisma } from "@/lib/prisma";
import { AuditLogView, type AuditLogRow } from "@/components/admin/audit-log-view";

export default async function AdminAuditPage() {
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 300,
    include: { actor: { select: { name: true } } },
  });

  const rows: AuditLogRow[] = logs.map((log) => ({
    id: log.id,
    action: log.action,
    entity: log.entity,
    entityId: log.entityId,
    details: log.details,
    actorName: log.actor?.name ?? null,
    createdAt: log.createdAt.toISOString(),
  }));

  return <AuditLogView logs={rows} />;
}
