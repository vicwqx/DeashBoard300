"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { logAudit } from "@/lib/audit";
import type { ActionResult } from "./auth-actions";

const goalSchema = z.object({
  period: z.enum(["MONTHLY", "QUARTERLY", "YEARLY"]),
  year: z.coerce.number().int().min(2020).max(2100),
  month: z.coerce.number().int().min(1).max(12).optional(),
  quarter: z.coerce.number().int().min(1).max(4).optional(),
  targetAmount: z.coerce.number().positive("Informe um valor de meta maior que zero."),
  userId: z.string().optional(),
  teamId: z.string().optional(),
});

async function requireManagerOrAdmin() {
  const session = await auth();
  if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "GESTOR")) {
    throw new Error("Acesso negado.");
  }
  return session;
}

function parseGoalForm(formData: FormData) {
  return goalSchema.safeParse({
    period: formData.get("period"),
    year: formData.get("year"),
    month: formData.get("month") || undefined,
    quarter: formData.get("quarter") || undefined,
    targetAmount: formData.get("targetAmount"),
    userId: formData.get("userId") || undefined,
    teamId: formData.get("teamId") || undefined,
  });
}

export async function createGoal(_prevState: ActionResult | undefined, formData: FormData): Promise<ActionResult> {
  const session = await requireManagerOrAdmin();
  const parsed = parseGoalForm(formData);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  if (!parsed.data.userId && !parsed.data.teamId) {
    return { success: false, message: "Selecione um colaborador ou uma equipe para a meta." };
  }

  const goal = await prisma.goal.create({
    data: {
      period: parsed.data.period,
      year: parsed.data.year,
      month: parsed.data.period === "MONTHLY" ? parsed.data.month : undefined,
      quarter: parsed.data.period === "QUARTERLY" ? parsed.data.quarter : undefined,
      targetAmount: parsed.data.targetAmount,
      userId: parsed.data.userId || undefined,
      teamId: parsed.data.teamId || undefined,
    },
  });

  await logAudit({ actorId: session.user.id, action: "CREATE", entity: "Goal", entityId: goal.id, details: "Meta cadastrada." });

  revalidatePath("/admin/metas");
  revalidatePath("/gestor/metas");
  return { success: true, message: "Meta cadastrada com sucesso." };
}

export async function deleteGoal(goalId: string) {
  const session = await requireManagerOrAdmin();
  await prisma.goal.delete({ where: { id: goalId } });

  await logAudit({ actorId: session.user.id, action: "DELETE", entity: "Goal", entityId: goalId, details: "Meta removida." });

  revalidatePath("/admin/metas");
  revalidatePath("/gestor/metas");
}
