"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { logAudit } from "@/lib/audit";
import type { ActionResult } from "./auth-actions";

const FUNNEL_STAGES = ["LEAD", "CONTATO", "PROPOSTA", "NEGOCIACAO", "GANHO", "PERDIDO"] as const;

const saleSchema = z.object({
  clientName: z.string().min(2, "Informe o nome do cliente."),
  product: z.string().min(2, "Informe o produto."),
  amount: z.coerce.number().positive("Informe um valor maior que zero."),
  stage: z.enum(FUNNEL_STAGES),
  userId: z.string().optional(),
});

function isClosedStage(stage: string) {
  return stage === "GANHO" || stage === "PERDIDO";
}

export async function createSale(_prevState: ActionResult | undefined, formData: FormData): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) {
    return { success: false, message: "Sessão expirada. Faça login novamente." };
  }

  const parsed = saleSchema.safeParse({
    clientName: formData.get("clientName"),
    product: formData.get("product"),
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
      return { success: false, message: "Colaborador inválido para a sua equipe." };
    }
    targetUserId = target.id;
    teamId = target.teamId ?? undefined;
  }

  const sale = await prisma.sale.create({
    data: {
      userId: targetUserId,
      teamId,
      clientName: parsed.data.clientName,
      product: parsed.data.product,
      amount: parsed.data.amount,
      stage: parsed.data.stage,
      closedAt: isClosedStage(parsed.data.stage) ? new Date() : null,
    },
  });

  await logAudit({
    actorId: session.user.id,
    action: "CREATE",
    entity: "Sale",
    entityId: sale.id,
    details: `Venda registrada: ${parsed.data.clientName} — ${parsed.data.product}.`,
  });

  revalidatePath("/", "layout");
  return { success: true, message: "Venda registrada com sucesso." };
}

export async function updateSaleStage(saleId: string, stage: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Sessão expirada.");

  const parsedStage = z.enum(FUNNEL_STAGES).safeParse(stage);
  if (!parsedStage.success) throw new Error("Etapa inválida.");

  const sale = await prisma.sale.findUnique({ where: { id: saleId } });
  if (!sale) throw new Error("Venda não encontrada.");

  const isOwner = sale.userId === session.user.id;
  const isManagerOfTeam = session.user.role === "GESTOR" && sale.teamId !== null && sale.teamId === session.user.teamId;
  const isAdmin = session.user.role === "ADMIN";

  if (!isOwner && !isManagerOfTeam && !isAdmin) {
    throw new Error("Acesso negado.");
  }

  await prisma.sale.update({
    where: { id: saleId },
    data: {
      stage: parsedStage.data,
      closedAt: isClosedStage(parsedStage.data) ? new Date() : null,
    },
  });

  await logAudit({
    actorId: session.user.id,
    action: "UPDATE",
    entity: "Sale",
    entityId: saleId,
    details: `Etapa da venda alterada para ${parsedStage.data}.`,
  });

  revalidatePath("/", "layout");
}

export async function deleteSale(saleId: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Sessão expirada.");

  const sale = await prisma.sale.findUnique({ where: { id: saleId } });
  if (!sale) throw new Error("Venda não encontrada.");

  const isOwner = sale.userId === session.user.id;
  const isManagerOfTeam = session.user.role === "GESTOR" && sale.teamId !== null && sale.teamId === session.user.teamId;
  const isAdmin = session.user.role === "ADMIN";

  if (!isOwner && !isManagerOfTeam && !isAdmin) {
    throw new Error("Acesso negado.");
  }

  await prisma.sale.delete({ where: { id: saleId } });

  await logAudit({
    actorId: session.user.id,
    action: "DELETE",
    entity: "Sale",
    entityId: saleId,
    details: `Venda de ${sale.clientName} removida.`,
  });

  revalidatePath("/", "layout");
}
