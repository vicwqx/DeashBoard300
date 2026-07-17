import { KanbanBoard } from "@/components/leads/kanban-board";
import { LeadFormDialog } from "@/components/leads/lead-form-dialog";
import { fetchLeadCards } from "@/lib/data/leads";
import { requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export default async function GestorQuadroPage() {
  const session = await requireRole(["GESTOR", "ADMIN"]);
  const teamId = session.user.teamId;

  const [leads, teamMembers] = await Promise.all([
    fetchLeadCards(teamId ? { teamId } : {}),
    prisma.user.findMany({
      where: { teamId: teamId ?? undefined, status: "ACTIVE" },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Quadro da Equipe</h1>
          <p className="text-sm text-muted-foreground">Todos os leads da sua equipe, organizados por etapa.</p>
        </div>
        <LeadFormDialog members={teamMembers} defaultUserId={session.user.id} />
      </div>
      <KanbanBoard leads={leads} />
    </div>
  );
}
