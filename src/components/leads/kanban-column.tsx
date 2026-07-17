"use client";

import { useDroppable } from "@dnd-kit/core";

import { cn, formatCurrency } from "@/lib/utils";
import { LEAD_STAGE_LABELS } from "@/lib/lead-stages";
import { LeadCard, type LeadCardData } from "./lead-card";

export function KanbanColumn({
  stage,
  leads,
  onCardClick,
}: {
  stage: string;
  leads: LeadCardData[];
  onCardClick?: (lead: LeadCardData) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  const total = leads.reduce((acc, l) => acc + l.amount, 0);

  return (
    <div className="flex w-72 shrink-0 flex-col gap-3">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-sm font-semibold">{LEAD_STAGE_LABELS[stage] ?? stage}</h3>
        <span className="flex size-5 items-center justify-center rounded-full bg-white/8 text-[11px] font-medium text-muted-foreground">
          {leads.length}
        </span>
      </div>
      {total > 0 && <p className="px-1 text-xs text-muted-foreground">{formatCurrency(total)}</p>}

      <div
        ref={setNodeRef}
        className={cn(
          "flex min-h-24 flex-1 flex-col gap-2 rounded-lg p-1.5 transition-colors",
          isOver && "bg-primary/5 ring-1 ring-primary/30",
        )}
      >
        {leads.map((lead) => (
          <LeadCard key={lead.id} lead={lead} onClick={() => onCardClick?.(lead)} />
        ))}
        {leads.length === 0 && (
          <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-border/60 py-8 text-xs text-muted-foreground">
            Sem leads
          </div>
        )}
      </div>
    </div>
  );
}
