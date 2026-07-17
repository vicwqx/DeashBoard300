"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { logAudit } from "@/lib/audit";
import { LEAD_STAGE_ORDER as LEAD_STAGES } from "@/lib/lead-stages";
import type { ActionResult } from "./auth-actions";

const leadSchema = z.object({
  clientName: z.string().min(2, "Informe o nome do cliente."),
  clientPhone: z.string().optional(),
  vehicleModel: z.string().min(2, "Informe o modelo do veículo."),
  plate: z.string().optional(),
  originalValue: z.coerce.number().nonnegative().optional(),
  amount: z.coerce.number().positive("Informe um valor maior que zero."),
  stage: z.enum(LEAD_STAGES),
  userId: z.string().optional(),
});

function isActiveStage(stage: string) {
  return stage === "ATIVO";
}

export async function createLead(_prevState: ActionResult | undefined, formData: FormData): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) {
    return { success: false, message: "Sessão expirada. Faça login novamente." };
  }

  const parsed = leadSchema.safeParse({
    clientName: formData.get("clientName"),
    clientPhone: formData.get("clientPhone") || undefined,
    vehicleModel: formData.get("vehicleModel"),
    plate: formData.get("plate") || undefined,
    originalValue: formData.get("originalValue") || undefined,
    amount: formData.get("amount"),
    stage: formData.get("stage"),
    userId: formData.get("userId") || undefined,
  });
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  let targetUserId = session.user.id;
  let teamId = session.user.teamId ?? undefined;

  if (session.user.role === "GESTOR" && parsed.data.userId && parsed.data.userId !== session.user.id) {
    const target = await prisma.user.findUnique({ where: { id: parsed.data.userId } });
    if (!target || target.teamId !== session.user.teamId) {
      return { success: false, message: "Vendedor inválido para a sua equipe." };
    }
    targetUserId = target.id;
    teamId = target.teamId ?? undefined;
  }

  const lead = await prisma.lead.create({
    data: {
      userId: targetUserId,
      teamId,
      clientName: parsed.data.clientName,
      clientPhone: parsed.data.clientPhone,
      vehicleModel: parsed.data.vehicleModel,
      plate: parsed.data.plate,
      originalValue: parsed.data.originalValue,
      amount: parsed.data.amount,
      stage: parsed.data.stage,
      source: "MANUAL",
      closedAt: isActiveStage(parsed.data.stage) ? new Date() : null,
    },
  });

  await logAudit({
    actorId: session.user.id,
    action: "CREATE",
    entity: "Lead",
    entityId: lead.id,
    details: `Lead registrado: ${parsed.data.clientName} — ${parsed.data.vehicleModel}.`,
  });

  revalidatePath("/", "layout");
  return { success: true, message: "Lead registrado com sucesso." };
}

interface AccessSession {
  user: { id: string; role: string; teamId?: string | null };
}

async function assertLeadAccess(leadId: string, session: AccessSession) {
  const lead = await prisma.lead.findUnique({ where: { id: leadId } });
  if (!lead) throw new Error("Lead não encontrado.");

  const isOwner = lead.userId === session.user.id;
  const isManagerOfTeam = session.user.role === "GESTOR" && lead.teamId !== null && lead.teamId === session.user.teamId;
  const isAdmin = session.user.role === "ADMIN";

  if (!isOwner && !isManagerOfTeam && !isAdmin) {
    throw new Error("Acesso negado.");
  }
  return lead;
}

export async function updateLeadStage(leadId: string, stage: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Sessão expirada.");

  const parsedStage = z.enum(LEAD_STAGES).safeParse(stage);
  if (!parsedStage.success) throw new Error("Etapa inválida.");

  await assertLeadAccess(leadId, session);

  await prisma.lead.update({
    where: { id: leadId },
    data: {
      stage: parsedStage.data,
      lost: false,
      stageEnteredAt: new Date(),
      lastInteractionAt: new Date(),
      closedAt: isActiveStage(parsedStage.data) ? new Date() : null,
    },
  });

  await logAudit({
    actorId: session.user.id,
    action: "UPDATE",
    entity: "Lead",
    entityId: leadId,
    details: `Etapa alterada para ${parsedStage.data}.`,
  });

  revalidatePath("/", "layout");
}

export async function markLeadLost(leadId: string, reason?: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Sessão expirada.");

  await assertLeadAccess(leadId, session);

  await prisma.lead.update({
    where: { id: leadId },
    data: { lost: true, lostReason: reason, closedAt: new Date() },
  });

  await logAudit({
    actorId: session.user.id,
    action: "UPDATE",
    entity: "Lead",
    entityId: leadId,
    details: "Lead marcado como perdido.",
  });

  revalidatePath("/", "layout");
}

export async function deleteLead(leadId: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Sessão expirada.");

  const lead = await assertLeadAccess(leadId, session);

  await prisma.lead.delete({ where: { id: leadId } });

  await logAudit({
    actorId: session.user.id,
    action: "DELETE",
    entity: "Lead",
    entityId: leadId,
    details: `Lead de ${lead.clientName} removido.`,
  });

  revalidatePath("/", "layout");
}
