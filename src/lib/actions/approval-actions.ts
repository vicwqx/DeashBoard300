"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { logAudit } from "@/lib/audit";

export async function reviewApprovalRequest(requestId: string, decision: "APPROVED" | "REJECTED") {
  const session = await auth();
  if (!session?.user || (session.user.role !== "GESTOR" && session.user.role !== "ADMIN")) {
    throw new Error("Acesso negado.");
  }

  const request = await prisma.approvalRequest.update({
    where: { id: requestId },
    data: { status: decision, reviewerId: session.user.id, reviewedAt: new Date() },
  });

  await prisma.notification.create({
    data: {
      userId: request.requesterId,
      type: "APPROVAL",
      title: decision === "APPROVED" ? "Solicitação aprovada" : "Solicitação recusada",
      body: `Sua solicitação "${request.type}" foi ${decision === "APPROVED" ? "aprovada" : "recusada"}.`,
    },
  });

  await logAudit({
    actorId: session.user.id,
    action: "UPDATE",
    entity: "ApprovalRequest",
    entityId: requestId,
    details: `Solicitação ${decision === "APPROVED" ? "aprovada" : "recusada"}.`,
  });

  revalidatePath("/gestor/aprovacoes");
}
