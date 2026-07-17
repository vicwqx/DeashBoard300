"use server";

import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import type { ActionResult } from "./auth-actions";

const publicQuoteSchema = z.object({
  clientName: z.string().min(2, "Informe seu nome."),
  clientPhone: z.string().min(8, "Informe um telefone válido."),
  vehicleModel: z.string().min(2, "Informe o modelo do veículo."),
  plate: z.string().optional(),
});

export async function submitPublicQuote(
  code: string,
  _prevState: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = publicQuoteSchema.safeParse({
    clientName: formData.get("clientName"),
    clientPhone: formData.get("clientPhone"),
    vehicleModel: formData.get("vehicleModel"),
    plate: formData.get("plate") || undefined,
  });
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const seller = await prisma.user.findFirst({
    where: { OR: [{ executiveCode: code }, { affiliateCode: code }], status: "ACTIVE" },
  });
  if (!seller) {
    return { success: false, message: "Link inválido ou expirado." };
  }

  const source = seller.executiveCode === code ? "EXECUTIVE_LINK" : "AFFILIATE_LINK";

  const lead = await prisma.lead.create({
    data: {
      userId: seller.id,
      teamId: seller.teamId,
      clientName: parsed.data.clientName,
      clientPhone: parsed.data.clientPhone,
      vehicleModel: parsed.data.vehicleModel,
      plate: parsed.data.plate,
      amount: 0,
      stage: "CONTATO_REALIZADO",
      source,
    },
  });

  await prisma.notification.create({
    data: {
      userId: seller.id,
      type: "SALE",
      title: "Nova cotação recebida",
      body: `${parsed.data.clientName} solicitou uma cotação pelo seu link — ${parsed.data.vehicleModel}.`,
      link: "/colaborador/leads",
    },
  });

  await logAudit({
    actorId: seller.id,
    action: "CREATE",
    entity: "Lead",
    entityId: lead.id,
    details: `Cotação recebida via link público (${source}).`,
  });

  return { success: true, message: "Cotação enviada com sucesso! Em breve entraremos em contato." };
}
