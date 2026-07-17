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
import { createLead } from "@/lib/actions/lead-actions";
import { LEAD_STAGE_OPTIONS } from "@/lib/lead-stages";

export function LeadFormDialog({
  members,
  defaultUserId,
}: {
  members?: { id: string; name: string }[];
  defaultUserId?: string;
}) {
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState("CONTATO_REALIZADO");
  const [userId, setUserId] = useState(defaultUserId ?? members?.[0]?.id ?? "");
  const [state, formAction, isPending] = useActionState(createLead, undefined);

  useEffect(() => {
    if (state?.success) {
      toast.success(state.message);
      setOpen(false);
      setStage("CONTATO_REALIZADO");
    } else if (state?.success === false) {
      toast.error(state.message);
    }
  }, [state]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus /> Novo lead
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Registrar novo lead</DialogTitle>
          <DialogDescription>Cadastre uma nova cotação de proteção veicular.</DialogDescription>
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

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 flex flex-col gap-1.5">
              <Label htmlFor="clientName">Cliente</Label>
              <Input id="clientName" name="clientName" placeholder="Nome do cliente" required />
            </div>
            <div className="col-span-2 flex flex-col gap-1.5">
              <Label htmlFor="clientPhone">Telefone / WhatsApp</Label>
              <Input id="clientPhone" name="clientPhone" placeholder="(00) 00000-0000" />
            </div>
            <div className="col-span-2 flex flex-col gap-1.5">
              <Label htmlFor="vehicleModel">Veículo</Label>
              <Input id="vehicleModel" name="vehicleModel" placeholder="Ex: Onix 1.0 LT 2021" required />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="plate">Placa</Label>
              <Input id="plate" name="plate" placeholder="ABC1D23" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="stage">Etapa</Label>
              <Select value={stage} onValueChange={setStage}>
                <SelectTrigger id="stage" className="w-full">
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
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="originalValue">Valor original (R$)</Label>
              <Input id="originalValue" name="originalValue" type="number" min={0} step="0.01" placeholder="Opcional" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="amount">Valor do plano (R$)</Label>
              <Input id="amount" name="amount" type="number" min={1} step="0.01" required />
            </div>
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Salvando..." : "Registrar lead"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
