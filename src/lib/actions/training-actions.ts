"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { logAudit } from "@/lib/audit";

export async function toggleTrainingProgress(trainingId: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Sessão expirada.");

  const existing = await prisma.trainingProgress.findUnique({
    where: { userId_trainingId: { userId: session.user.id, trainingId } },
  });

  if (existing) {
    await prisma.trainingProgress.update({
      where: { id: existing.id },
      data: { completed: !existing.completed, completedAt: !existing.completed ? new Date() : null },
    });
  } else {
    await prisma.trainingProgress.create({
      data: { userId: session.user.id, trainingId, completed: true, completedAt: new Date() },
    });
  }

  await logAudit({
    actorId: session.user.id,
    action: "UPDATE",
    entity: "TrainingProgress",
    entityId: trainingId,
    details: "Progresso de treinamento atualizado.",
  });

  revalidatePath("/colaborador/treinamentos");
}
