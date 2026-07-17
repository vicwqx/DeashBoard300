"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { logAudit } from "@/lib/audit";
import type { ActionResult } from "./auth-actions";

const teamSchema = z.object({
  name: z.string().min(2, "Informe o nome da equipe."),
  managerId: z.string().optional(),
});

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Acesso negado.");
  }
  return session;
}

export async function createTeam(_prevState: ActionResult | undefined, formData: FormData): Promise<ActionResult> {
  const session = await requireAdmin();
  const parsed = teamSchema.safeParse({
    name: formData.get("name"),
    managerId: formData.get("managerId") || undefined,
  });
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const team = await prisma.team.create({
    data: { name: parsed.data.name, managerId: parsed.data.managerId || undefined },
  });

  if (parsed.data.managerId) {
    await prisma.user.update({ where: { id: parsed.data.managerId }, data: { teamId: team.id } });
  }

  await logAudit({ actorId: session.user.id, action: "CREATE", entity: "Team", entityId: team.id, details: `Equipe ${team.name} criada.` });

  revalidatePath("/admin/equipes");
  return { success: true, message: "Equipe criada com sucesso." };
}

export async function updateTeam(
  teamId: string,
  _prevState: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const session = await requireAdmin();
  const parsed = teamSchema.safeParse({
    name: formData.get("name"),
    managerId: formData.get("managerId") || undefined,
  });
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  await prisma.team.update({
    where: { id: teamId },
    data: { name: parsed.data.name, managerId: parsed.data.managerId || null },
  });

  if (parsed.data.managerId) {
    await prisma.user.update({ where: { id: parsed.data.managerId }, data: { teamId } });
  }

  await logAudit({ actorId: session.user.id, action: "UPDATE", entity: "Team", entityId: teamId, details: "Equipe atualizada." });

  revalidatePath("/admin/equipes");
  return { success: true, message: "Equipe atualizada com sucesso." };
}

export async function deleteTeam(teamId: string) {
  const session = await requireAdmin();
  const team = await prisma.team.findUnique({ where: { id: teamId } });

  await prisma.user.updateMany({ where: { teamId }, data: { teamId: null } });
  await prisma.team.delete({ where: { id: teamId } });

  await logAudit({ actorId: session.user.id, action: "DELETE", entity: "Team", entityId: teamId, details: `Equipe ${team?.name ?? teamId} excluída.` });

  revalidatePath("/admin/equipes");
}
