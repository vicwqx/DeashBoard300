"use client";

import { useTransition } from "react";
import { toast } from "sonner";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { updateSaleStage } from "@/lib/actions/sale-actions";
import { cn } from "@/lib/utils";

const STAGE_OPTIONS = [
  { value: "LEAD", label: "Lead" },
  { value: "CONTATO", label: "Contato" },
  { value: "PROPOSTA", label: "Proposta" },
  { value: "NEGOCIACAO", label: "Negociação" },
  { value: "GANHO", label: "Ganho" },
  { value: "PERDIDO", label: "Perdido" },
];

const STAGE_COLOR: Record<string, string> = {
  LEAD: "text-muted-foreground",
  CONTATO: "text-foreground",
  PROPOSTA: "text-warning",
  NEGOCIACAO: "text-warning",
  GANHO: "text-success",
  PERDIDO: "text-destructive",
};

export function StageSelect({ saleId, stage }: { saleId: string; stage: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <Select
      value={stage}
      disabled={isPending}
      onValueChange={(value) => {
        startTransition(async () => {
          try {
            await updateSaleStage(saleId, value);
            toast.success("Etapa atualizada.");
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Não foi possível atualizar.");
          }
        });
      }}
    >
      <SelectTrigger size="sm" className={cn("h-7 w-[128px] text-xs font-medium", STAGE_COLOR[stage])}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {STAGE_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
