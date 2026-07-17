import { prisma } from "@/lib/prisma";
import { TeamsView, type TeamRow } from "@/components/admin/teams-view";

export default async function AdminTeamsPage() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const teams = await prisma.team.findMany({
    orderBy: { name: "asc" },
    include: {
      manager: { select: { name: true, avatarUrl: true } },
      _count: { select: { members: true } },
      leads: { where: { stage: "ATIVO", lost: false, closedAt: { gte: start, lt: end } }, select: { amount: true } },
    },
  });

  const managers = await prisma.user.findMany({
    where: { role: { in: ["GESTOR", "ADMIN"] } },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  const rows: TeamRow[] = teams.map((team) => ({
    id: team.id,
    name: team.name,
    managerId: team.managerId,
    managerName: team.manager?.name ?? null,
    managerAvatar: team.manager?.avatarUrl ?? null,
    memberCount: team._count.members,
    revenue: team.leads.reduce((acc, s) => acc + s.amount, 0),
  }));

  return <TeamsView teams={rows} managers={managers} />;
}
