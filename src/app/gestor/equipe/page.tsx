import { prisma } from "@/lib/prisma";
import { getGoalProgress } from "@/lib/data/dashboard";
import { requireRole } from "@/lib/session";
import { TeamRosterView, type RosterMember } from "@/components/gestor/team-roster-view";

export default async function GestorTeamPage() {
  const session = await requireRole(["GESTOR", "ADMIN"]);
  const teamId = session.user.teamId;

  const members = teamId
    ? await prisma.user.findMany({ where: { teamId, role: "COLABORADOR" }, orderBy: { name: "asc" } })
    : [];

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const rows: RosterMember[] = await Promise.all(
    members.map(async (member) => {
      const [progress, dealsWon] = await Promise.all([
        getGoalProgress({ level: "USER", userId: member.id }),
        prisma.lead.count({
          where: { userId: member.id, stage: "ATIVO", lost: false, closedAt: { gte: monthStart, lt: monthEnd } },
        }),
      ]);
      return {
        id: member.id,
        name: member.name,
        position: member.position,
        avatarUrl: member.avatarUrl,
        status: member.status,
        revenue: progress.achieved,
        dealsWon,
        goalPercent: progress.percent,
      };
    }),
  );

  return <TeamRosterView members={rows} />;
}
