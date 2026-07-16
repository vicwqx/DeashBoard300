import { prisma } from "@/lib/prisma";
import { getGoalsWithProgress } from "@/lib/data/goals";
import { GoalsView } from "@/components/goals/goals-view";

export default async function AdminGoalsPage() {
  const [goals, users, teams] = await Promise.all([
    getGoalsWithProgress({}),
    prisma.user.findMany({ where: { role: { not: "ADMIN" } }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.team.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return <GoalsView goals={goals} users={users} teams={teams} canManage />;
}
