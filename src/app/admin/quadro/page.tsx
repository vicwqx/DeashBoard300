import { KanbanBoard } from "@/components/leads/kanban-board";
import { fetchLeadCards } from "@/lib/data/leads";

export default async function AdminQuadroPage() {
  const leads = await fetchLeadCards({});

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Quadro Geral</h1>
        <p className="text-sm text-muted-foreground">Todos os leads da empresa, organizados por etapa.</p>
      </div>
      <KanbanBoard leads={leads} />
    </div>
  );
}
