"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createSale } from "@/lib/actions/sale-actions";

const STAGE_OPTIONS = [
  { value: "LEAD", label: "Lead" },
  { value: "CONTATO", label: "Contato" },
  { value: "PROPOSTA", label: "Proposta" },
  { value: "NEGOCIACAO", label: "Negociação" },
  { value: "GANHO", label: "Ganho" },
  { value: "PERDIDO", label: "Perdido" },
];

export function SaleFormDialog({
  members,
  defaultUserId,
}: {
  members?: { id: string; name: string }[];
  defaultUserId?: string;
}) {
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState("LEAD");
  const [userId, setUserId] = useState(defaultUserId ?? members?.[0]?.id ?? "");
  const [state, formAction, isPending] = useActionState(createSale, undefined);

  useEffect(() => {
    if (state?.success) {
      toast.success(state.message);
      setOpen(false);
      setStage("LEAD");
    } else if (state?.success === false) {
      toast.error(state.message);
    }
  }, [state]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus /> Nova venda
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Registrar nova venda</DialogTitle>
          <DialogDescription>Cadastre um novo negócio no funil de vendas.</DialogDescription>
        </DialogHeader>
        <form action={formAction} className="flex flex-col gap-4">
          <input type="hidden" name="stage" value={stage} />
          {members && <input type="hidden" name="userId" value={userId} />}

          {members && members.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="userId">Vendedor</Label>
              <Select value={userId} onValueChange={setUserId}>
                <SelectTrigger id="userId" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {members.map((member) => (
                    <SelectItem key={member.id} value={member.id}>
                      {member.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="clientName">Cliente</Label>
            <Input id="clientName" name="clientName" placeholder="Nome do cliente ou empresa" required />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="product">Produto</Label>
            <Input id="product" name="product" placeholder="Ex: Plano Pro" required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="amount">Valor (R$)</Label>
              <Input id="amount" name="amount" type="number" min={1} step="0.01" required />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="stage">Etapa</Label>
              <Select value={stage} onValueChange={setStage}>
                <SelectTrigger id="stage" className="w-full">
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
            </div>
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Salvando..." : "Registrar venda"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
