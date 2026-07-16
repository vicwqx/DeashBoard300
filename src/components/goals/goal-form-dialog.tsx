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
import { createGoal } from "@/lib/actions/goal-actions";

const NONE = "__none__";
const currentYear = new Date().getFullYear();

export function GoalFormDialog({
  users,
  teams,
}: {
  users: { id: string; name: string }[];
  teams: { id: string; name: string }[];
}) {
  const [open, setOpen] = useState(false);
  const [period, setPeriod] = useState<"MONTHLY" | "QUARTERLY" | "YEARLY">("MONTHLY");
  const [target, setTarget] = useState<"user" | "team">("user");
  const [userId, setUserId] = useState(NONE);
  const [teamId, setTeamId] = useState(NONE);
  const [state, formAction, isPending] = useActionState(createGoal, undefined);

  useEffect(() => {
    if (state?.success) {
      toast.success(state.message);
      setOpen(false);
    } else if (state?.success === false) {
      toast.error(state.message);
    }
  }, [state]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus /> Nova meta
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nova meta</DialogTitle>
          <DialogDescription>Defina uma meta para um colaborador ou para uma equipe inteira.</DialogDescription>
        </DialogHeader>
        <form action={formAction} className="flex flex-col gap-4">
          <input type="hidden" name="userId" value={target === "user" && userId !== NONE ? userId : ""} />
          <input type="hidden" name="teamId" value={target === "team" && teamId !== NONE ? teamId : ""} />

          <div className="flex flex-col gap-1.5">
            <Label>Aplicar meta para</Label>
            <div className="grid grid-cols-2 gap-2">
              <Button type="button" variant={target === "user" ? "default" : "outline"} onClick={() => setTarget("user")}>
                Colaborador
              </Button>
              <Button type="button" variant={target === "team" ? "default" : "outline"} onClick={() => setTarget("team")}>
                Equipe
              </Button>
            </div>
          </div>

          {target === "user" ? (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="userId">Colaborador</Label>
              <Select value={userId} onValueChange={setUserId}>
                <SelectTrigger id="userId" className="w-full">
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="teamId">Equipe</Label>
              <Select value={teamId} onValueChange={setTeamId}>
                <SelectTrigger id="teamId" className="w-full">
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {teams.map((team) => (
                    <SelectItem key={team.id} value={team.id}>
                      {team.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="period">Período</Label>
              <Select value={period} onValueChange={(v) => setPeriod(v as typeof period)}>
                <SelectTrigger id="period" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MONTHLY">Mensal</SelectItem>
                  <SelectItem value="QUARTERLY">Trimestral</SelectItem>
                  <SelectItem value="YEARLY">Anual</SelectItem>
                </SelectContent>
              </Select>
              <input type="hidden" name="period" value={period} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="year">Ano</Label>
              <Input id="year" name="year" type="number" defaultValue={currentYear} required />
            </div>
            {period === "MONTHLY" && (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="month">Mês</Label>
                <Input id="month" name="month" type="number" min={1} max={12} defaultValue={new Date().getMonth() + 1} required />
              </div>
            )}
            {period === "QUARTERLY" && (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="quarter">Trimestre</Label>
                <Input id="quarter" name="quarter" type="number" min={1} max={4} defaultValue={Math.ceil((new Date().getMonth() + 1) / 3)} required />
              </div>
            )}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="targetAmount">Valor da meta (R$)</Label>
              <Input id="targetAmount" name="targetAmount" type="number" min={1} step="0.01" required />
            </div>
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Salvando..." : "Criar meta"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
