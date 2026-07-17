"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { logAudit } from "@/lib/audit";

const importRowSchema = z.object({
  clientName: z.string().min(1),
  clientPhone: z.string().optional().default(""),
  vehicleModel: z.string().min(1),
  plate: z.string().optional().default(""),
  amount: z.coerce.number().nonnegative().optional().default(0),
});

const MAX_ROWS = 1000;

export interface ImportResult {
  success: boolean;
  message: string;
  imported?: number;
}

export async function bulkImportLeads(rows: unknown[], targetUserId: string): Promise<ImportResult> {
  const session = await auth();
  if (!session?.user || (session.user.role !== "GESTOR" && session.user.role !== "ADMIN")) {
    return { success: false, message: "Acesso negado." };
  }

  if (!Array.isArray(rows) || rows.length === 0) {
    return { success: false, message: "Nenhuma linha para importar." };
  }
  if (rows.length > MAX_ROWS) {
    return { success: false, message: `Limite de ${MAX_ROWS} linhas por importação.` };
  }

  const target = await prisma.user.findUnique({ where: { id: targetUserId } });
  if (!target) {
    return { success: false, message: "Vendedor de destino inválido." };
  }
  if (session.user.role === "GESTOR" && target.teamId !== session.user.teamId) {
    return { success: false, message: "Selecione um vendedor da sua equipe." };
  }

  const validRows: z.infer<typeof importRowSchema>[] = [];
  for (const row of rows) {
    const parsed = importRowSchema.safeParse(row);
    if (parsed.success && parsed.data.clientName.trim() && parsed.data.vehicleModel.trim()) {
      validRows.push(parsed.data);
    }
  }

  if (validRows.length === 0) {
    return { success: false, message: "Nenhuma linha válida encontrada. Verifique o mapeamento das colunas." };
  }

  await prisma.lead.createMany({
    data: validRows.map((row) => ({
      userId: target.id,
      teamId: target.teamId,
      clientName: row.clientName.trim(),
      clientPhone: row.clientPhone?.trim() || null,
      vehicleModel: row.vehicleModel.trim(),
      plate: row.plate?.trim() || null,
      amount: row.amount || 0,
      stage: "CONTATO_REALIZADO" as const,
      source: "IMPORT" as const,
    })),
  });

  await logAudit({
    actorId: session.user.id,
    action: "CREATE",
    entity: "Lead",
    details: `Importação em massa: ${validRows.length} leads criados para ${target.name}.`,
  });

  revalidatePath("/", "layout");
  return { success: true, message: `${validRows.length} lead(s) importado(s) com sucesso.`, imported: validRows.length };
}
