import { KanbanBoard } from "@/components/leads/kanban-board";
import { LeadFormDialog } from "@/components/leads/lead-form-dialog";
import { fetchLeadCards } from "@/lib/data/leads";
import { requireRole } from "@/lib/session";

export default async function ColaboradorLeadsPage() {
  const session = await requireRole(["COLABORADOR", "ADMIN"]);
  const leads = await fetchLeadCards({ userId: session.user.id });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Meus Leads</h1>
          <p className="text-sm text-muted-foreground">Arraste os cards entre as etapas para atualizar o funil.</p>
        </div>
        <LeadFormDialog />
      </div>
      <KanbanBoard leads={leads} />
    </div>
  );
}
