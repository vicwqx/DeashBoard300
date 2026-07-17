import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { ReportsView } from "@/components/reports/reports-view";

export default async function GestorReportsPage() {
  const session = await requireRole(["GESTOR", "ADMIN"]);
  const teamId = session.user.teamId;

  const users = await prisma.user.findMany({
    where: { teamId: teamId ?? undefined, role: "COLABORADOR" },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return <ReportsView users={users} showTeamFilter={false} />;
}
