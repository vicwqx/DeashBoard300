"use client";

import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Clock, History, Phone } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { LEAD_STAGE_COLORS } from "@/lib/lead-stages";
import { cn, formatCurrency, initials, timeAgo } from "@/lib/utils";

export interface LeadCardData {
  id: string;
  clientName: string;
  clientPhone: string | null;
  vehicleModel: string;
  plate: string | null;
  originalValue: number | null;
  amount: number;
  stage: string;
  subStatus: string | null;
  tags: string[];
  lost: boolean;
  sellerName: string;
  sellerAvatar: string | null;
  createdAt: string;
  stageEnteredAt: string;
  lastInteractionAt: string;
}

export function LeadCard({ lead, onClick }: { lead: LeadCardData; onClick?: () => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: lead.id,
    data: { stage: lead.stage },
  });

  const discountPercent =
    lead.originalValue && lead.originalValue > lead.amount
      ? Math.round((1 - lead.amount / lead.originalValue) * 100)
      : null;

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={onClick}
      style={{ transform: CSS.Translate.toString(transform) }}
      className={cn(
        "glass-panel flex cursor-grab flex-col gap-2.5 rounded-lg p-3 text-left shadow-md shadow-black/10 transition-opacity active:cursor-grabbing",
        isDragging && "z-50 opacity-50",
        lead.lost && "opacity-60",
      )}
    >
      <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full" style={{ width: "100%", background: LEAD_STAGE_COLORS[lead.stage] }} />
      </div>

      <div className="flex items-center gap-2">
        <Avatar className="size-6">
          {lead.sellerAvatar && <AvatarImage src={lead.sellerAvatar} alt={lead.sellerName} />}
          <AvatarFallback className="text-[10px]">{initials(lead.sellerName)}</AvatarFallback>
        </Avatar>
        <span className="truncate text-xs font-medium text-muted-foreground">{lead.clientName}</span>
        <span className="ml-auto shrink-0 text-[11px] text-muted-foreground/70">{timeAgo(lead.createdAt)}</span>
      </div>

      <p className="text-sm font-semibold leading-snug">{lead.vehicleModel}</p>

      <div className="flex items-baseline gap-2">
        {lead.originalValue && lead.originalValue > lead.amount && (
          <span className="text-xs text-muted-foreground line-through">{formatCurrency(lead.originalValue)}</span>
        )}
        <span className="text-sm font-semibold text-primary">{formatCurrency(lead.amount)}</span>
        {discountPercent !== null && (
          <span className="text-[11px] font-medium text-success">({discountPercent}%)</span>
        )}
      </div>

      {(lead.tags.length > 0 || lead.subStatus || lead.lost) && (
        <div className="flex flex-wrap gap-1">
          {lead.lost && <Badge variant="destructive">Perdido</Badge>}
          {lead.subStatus && <Badge variant="warning">{lead.subStatus}</Badge>}
          {lead.tags.map((tag) => (
            <Badge key={tag} variant="outline">
              {tag}
            </Badge>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between border-t border-border/60 pt-2 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1">
          <Clock className="size-3" /> {timeAgo(lead.stageEnteredAt)}
        </span>
        <span className="flex items-center gap-1">
          <History className="size-3" /> {timeAgo(lead.lastInteractionAt)}
        </span>
        {lead.clientPhone && (
          <span className="flex items-center gap-1">
            <Phone className="size-3" /> {lead.clientPhone}
          </span>
        )}
      </div>
    </div>
  );
}
