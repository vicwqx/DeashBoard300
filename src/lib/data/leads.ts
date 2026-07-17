import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import type { LeadCardData } from "@/components/leads/lead-card";

export async function fetchLeadCards(where: Prisma.LeadWhereInput): Promise<LeadCardData[]> {
  const leads = await prisma.lead.findMany({
    where,
    include: { user: { select: { name: true, avatarUrl: true } } },
    orderBy: { createdAt: "desc" },
    take: 500,
  });

  return leads.map((lead) => ({
    id: lead.id,
    clientName: lead.clientName,
    clientPhone: lead.clientPhone,
    vehicleModel: lead.vehicleModel,
    plate: lead.plate,
    originalValue: lead.originalValue,
    amount: lead.amount,
    stage: lead.stage,
    subStatus: lead.subStatus,
    tags: lead.tags,
    lost: lead.lost,
    sellerName: lead.user.name,
    sellerAvatar: lead.user.avatarUrl,
    createdAt: lead.createdAt.toISOString(),
    stageEnteredAt: lead.stageEnteredAt.toISOString(),
    lastInteractionAt: lead.lastInteractionAt.toISOString(),
  }));
}
