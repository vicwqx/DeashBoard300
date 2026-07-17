"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { logAudit } from "@/lib/audit";
import { normalizeDate } from "@/lib/date";
import type { ActionResult } from "./auth-actions";

const dailyLogSchema = z.object({
  date: z.string().min(1, "Informe a data."),
  quotesCount: z.coerce.number().int().min(0),
  salesCount: z.coerce.number().int().min(0),
  activationsCount: z.coerce.number().int().min(0),
  notes: z.string().optional(),
});

export async function upsertDailyLog(_prevState: ActionResult | undefined, formData: FormData): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) {
    return { success: false, message: "Sessão expirada. Faça login novamente." };
  }

  const parsed = dailyLogSchema.safeParse({
    date: formData.get("date"),
    quotesCount: formData.get("quotesCount"),
    salesCount: formData.get("salesCount"),
    activationsCount: formData.get("activationsCount"),
    notes: formData.get("notes") || undefined,
  });
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const date = normalizeDate(parsed.data.date);

  await prisma.dailyLog.upsert({
    where: { userId_date: { userId: session.user.id, date } },
    update: {
      quotesCount: parsed.data.quotesCount,
      salesCount: parsed.data.salesCount,
      activationsCount: parsed.data.activationsCount,
      notes: parsed.data.notes,
    },
    create: {
      userId: session.user.id,
      date,
      quotesCount: parsed.data.quotesCount,
      salesCount: parsed.data.salesCount,
      activationsCount: parsed.data.activationsCount,
      notes: parsed.data.notes,
    },
  });

  await logAudit({
    actorId: session.user.id,
    action: "UPDATE",
    entity: "DailyLog",
    details: `Lançamento diário atualizado para ${parsed.data.date}.`,
  });

  revalidatePath("/", "layout");
  return { success: true, message: "Lançamento salvo com sucesso." };
}
