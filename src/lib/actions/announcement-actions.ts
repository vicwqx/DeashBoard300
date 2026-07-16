"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { logAudit } from "@/lib/audit";
import type { ActionResult } from "./auth-actions";

const announcementSchema = z.object({
  title: z.string().min(3, "Informe um título."),
  body: z.string().min(5, "Escreva o conteúdo do comunicado."),
  priority: z.enum(["LOW", "NORMAL", "HIGH"]),
  teamId: z.string().optional(),
});

export async function createAnnouncement(
  _prevState: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "GESTOR")) {
    return { success: false, message: "Acesso negado." };
  }

  const parsed = announcementSchema.safeParse({
    title: formData.get("title"),
    body: formData.get("body"),
    priority: formData.get("priority"),
    teamId: formData.get("teamId") || undefined,
  });
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const teamId = session.user.role === "GESTOR" ? session.user.teamId : parsed.data.teamId || undefined;

  const announcement = await prisma.announcement.create({
    data: {
      authorId: session.user.id,
      title: parsed.data.title,
      body: parsed.data.body,
      priority: parsed.data.priority,
      teamId: teamId || undefined,
    },
  });

  const recipients = await prisma.user.findMany({
    where: teamId ? { teamId } : { role: { not: "ADMIN" } },
    select: { id: true },
  });

  if (recipients.length > 0) {
    await prisma.notification.createMany({
      data: recipients.map((r) => ({
        userId: r.id,
        type: "ANNOUNCEMENT",
        title: "Novo comunicado publicado",
        body: parsed.data.title,
        link: "/colaborador/comunicados",
      })),
    });
  }

  await logAudit({
    actorId: session.user.id,
    action: "CREATE",
    entity: "Announcement",
    entityId: announcement.id,
    details: `Comunicado "${announcement.title}" publicado.`,
  });

  revalidatePath("/admin/comunicados");
  revalidatePath("/gestor/comunicados");
  revalidatePath("/colaborador/comunicados");
  return { success: true, message: "Comunicado publicado com sucesso." };
}

export async function deleteAnnouncement(announcementId: string) {
  const session = await auth();
  if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "GESTOR")) {
    throw new Error("Acesso negado.");
  }

  await prisma.announcement.delete({ where: { id: announcementId } });

  await logAudit({
    actorId: session.user.id,
    action: "DELETE",
    entity: "Announcement",
    entityId: announcementId,
    details: "Comunicado removido.",
  });

  revalidatePath("/admin/comunicados");
  revalidatePath("/gestor/comunicados");
  revalidatePath("/colaborador/comunicados");
}
