"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Car, Phone, Trash2, User as UserIcon, XCircle } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { deleteLead, markLeadLost, updateLeadStage } from "@/lib/actions/lead-actions";
import { LEAD_STAGE_OPTIONS } from "@/lib/lead-stages";
import { formatCurrency, formatDateTime, initials } from "@/lib/utils";
import type { LeadCardData } from "./lead-card";

export function LeadDetailDialog({
  lead,
  open,
  onOpenChange,
}: {
  lead: LeadCardData | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [stage, setStage] = useState(lead?.stage ?? "CONTATO_REALIZADO");

  if (!lead) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{lead.vehicleModel}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <Avatar className="size-9">
              {lead.sellerAvatar && <AvatarImage src={lead.sellerAvatar} alt={lead.sellerName} />}
              <AvatarFallback>{initials(lead.sellerName)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium">{lead.sellerName}</p>
              <p className="text-xs text-muted-foreground">Vendedor responsável</p>
            </div>
            {lead.lost && <Badge variant="destructive" className="ml-auto">Perdido</Badge>}
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <UserIcon className="size-3.5" /> {lead.clientName}
            </div>
            {lead.clientPhone && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="size-3.5" /> {lead.clientPhone}
              </div>
            )}
            <div className="flex items-center gap-2 text-muted-foreground">
              <Car className="size-3.5" /> {lead.plate ?? "Placa não informada"}
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-white/[0.03] px-3 py-2.5">
            {lead.originalValue && lead.originalValue > lead.amount && (
              <span className="text-sm text-muted-foreground line-through">{formatCurrency(lead.originalValue)}</span>
            )}
            <span className="text-lg font-semibold text-primary">{formatCurrency(lead.amount)}</span>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs text-muted-foreground">Etapa</span>
            <Select
              value={stage}
              disabled={isPending}
              onValueChange={(value) => {
                setStage(value);
                startTransition(async () => {
                  try {
                    await updateLeadStage(lead.id, value);
                    toast.success("Etapa atualizada.");
                  } catch (err) {
                    toast.error(err instanceof Error ? err.message : "Não foi possível atualizar.");
                  }
                });
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LEAD_STAGE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <p className="text-xs text-muted-foreground">Criado em {formatDateTime(lead.createdAt)}</p>
        </div>

        <DialogFooter className="sm:justify-between">
          <Button
            variant="outline"
            disabled={isPending || lead.lost}
            onClick={() => {
              startTransition(async () => {
                await markLeadLost(lead.id);
                toast.success("Lead marcado como perdido.");
                onOpenChange(false);
              });
            }}
          >
            <XCircle /> Marcar como perdido
          </Button>
          <Button
            variant="destructive"
            disabled={isPending}
            onClick={() => {
              if (confirm(`Excluir o lead de ${lead.clientName}?`)) {
                startTransition(async () => {
                  await deleteLead(lead.id);
                  toast.success("Lead excluído.");
                  onOpenChange(false);
                });
              }
            }}
          >
            <Trash2 /> Excluir
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
