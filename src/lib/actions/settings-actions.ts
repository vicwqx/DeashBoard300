"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { logAudit } from "@/lib/audit";
import type { ActionResult } from "./auth-actions";

export async function updateSystemSettings(
  _prevState: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return { success: false, message: "Acesso negado." };
  }

  const companyName = String(formData.get("company_name") ?? "").trim();
  const defaultCommissionRate = String(formData.get("default_commission_rate") ?? "0.03");

  if (!companyName) {
    return { success: false, message: "Informe o nome da empresa." };
  }

  await prisma.$transaction([
    prisma.systemSetting.upsert({
      where: { key: "company_name" },
      update: { value: companyName },
      create: { key: "company_name", value: companyName },
    }),
    prisma.systemSetting.upsert({
      where: { key: "default_commission_rate" },
      update: { value: defaultCommissionRate },
      create: { key: "default_commission_rate", value: defaultCommissionRate },
    }),
  ]);

  await logAudit({
    actorId: session.user.id,
    action: "UPDATE",
    entity: "SystemSetting",
    details: "Configurações do sistema atualizadas.",
  });

  revalidatePath("/admin/configuracoes");
  return { success: true, message: "Configurações salvas com sucesso." };
}
