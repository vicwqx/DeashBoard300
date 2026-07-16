import { prisma } from "@/lib/prisma";
import { ReportsView } from "@/components/reports/reports-view";

export default async function AdminReportsPage() {
  const [users, teams] = await Promise.all([
    prisma.user.findMany({ where: { role: { not: "ADMIN" } }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.team.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return <ReportsView users={users} teams={teams} showTeamFilter />;
}
