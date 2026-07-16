import { prisma } from "@/lib/prisma";
import { getGoalsWithProgress } from "@/lib/data/goals";
import { GoalsView } from "@/components/goals/goals-view";
import { requireRole } from "@/lib/session";

export default async function GestorGoalsPage() {
  const session = await requireRole(["GESTOR", "ADMIN"]);
  const teamId = session.user.teamId;

  const [goals, users] = await Promise.all([
    getGoalsWithProgress(teamId ? { OR: [{ teamId }, { user: { teamId } }] } : {}),
    prisma.user.findMany({ where: { teamId: teamId ?? undefined, role: "COLABORADOR" }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  const teams = teamId ? await prisma.team.findMany({ where: { id: teamId }, select: { id: true, name: true } }) : [];

  return <GoalsView goals={goals} users={users} teams={teams} canManage />;
}
