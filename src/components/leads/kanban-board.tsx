"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { DndContext, type DragEndEvent, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { toast } from "sonner";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { LEAD_STAGE_ORDER } from "@/lib/lead-stages";
import { updateLeadStage } from "@/lib/actions/lead-actions";
import { KanbanColumn } from "./kanban-column";
import { LeadDetailDialog } from "./lead-detail-dialog";
import type { LeadCardData } from "./lead-card";

export function KanbanBoard({ leads }: { leads: LeadCardData[] }) {
  const [localLeads, setLocalLeads] = useState(leads);
  const [search, setSearch] = useState("");
  const [selectedLead, setSelectedLead] = useState<LeadCardData | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [, startTransition] = useTransition();

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  useEffect(() => {
    setLocalLeads(leads);
  }, [leads]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return localLeads;
    return localLeads.filter(
      (lead) =>
        lead.clientName.toLowerCase().includes(term) ||
        lead.vehicleModel.toLowerCase().includes(term) ||
        lead.sellerName.toLowerCase().includes(term) ||
        (lead.plate ?? "").toLowerCase().includes(term),
    );
  }, [localLeads, search]);

  const columns = useMemo(() => {
    return LEAD_STAGE_ORDER.map((stage) => ({
      stage,
      leads: filtered.filter((lead) => lead.stage === stage && !lead.lost),
    }));
  }, [filtered]);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;

    const leadId = String(active.id);
    const newStage = String(over.id);
    const lead = localLeads.find((l) => l.id === leadId);
    if (!lead || lead.stage === newStage) return;

    setLocalLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, stage: newStage, stageEnteredAt: new Date().toISOString() } : l)),
    );

    startTransition(async () => {
      try {
        await updateLeadStage(leadId, newStage);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Não foi possível mover o lead.");
        setLocalLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, stage: lead.stage } : l)));
      }
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar por cliente, veículo, placa ou vendedor..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin">
          {columns.map((col) => (
            <KanbanColumn
              key={col.stage}
              stage={col.stage}
              leads={col.leads}
              onCardClick={(lead) => {
                setSelectedLead(lead);
                setDetailOpen(true);
              }}
            />
          ))}
        </div>
      </DndContext>

      <LeadDetailDialog lead={selectedLead} open={detailOpen} onOpenChange={setDetailOpen} />
    </div>
  );
}
