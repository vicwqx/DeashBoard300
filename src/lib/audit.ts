import { prisma } from "@/lib/prisma";
import type { AuditAction } from "@/generated/prisma/client";

interface LogAuditParams {
  actorId?: string | null;
  action: AuditAction;
  entity: string;
  entityId?: string | null;
  details?: string;
}

export async function logAudit({ actorId, action, entity, entityId, details }: LogAuditParams) {
  await prisma.auditLog.create({
    data: {
      actorId: actorId ?? undefined,
      action,
      entity,
      entityId: entityId ?? undefined,
      details,
    },
  });
}
