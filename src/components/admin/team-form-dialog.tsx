"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Pencil, Plus } from "lucide-react";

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
import { createTeam, updateTeam } from "@/lib/actions/team-actions";

const NONE = "__none__";

export function TeamFormDialog({
  mode,
  defaultValues,
  managers,
}: {
  mode: "create" | "edit";
  defaultValues?: { id: string; name: string; managerId: string | null };
  managers: { id: string; name: string }[];
}) {
  const [open, setOpen] = useState(false);
  const [managerId, setManagerId] = useState(defaultValues?.managerId ?? NONE);
  const action = mode === "create" ? createTeam : updateTeam.bind(null, defaultValues!.id);
  const [state, formAction, isPending] = useActionState(action, undefined);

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
        {mode === "create" ? (
          <Button size="sm">
            <Plus /> Nova equipe
          </Button>
        ) : (
          <Button size="sm" variant="ghost">
            <Pencil className="size-3.5" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{mode === "create" ? "Nova equipe" : "Editar equipe"}</DialogTitle>
          <DialogDescription>Defina o nome da equipe e o gestor responsável.</DialogDescription>
        </DialogHeader>
        <form action={formAction} className="flex flex-col gap-4">
          <input type="hidden" name="managerId" value={managerId === NONE ? "" : managerId} />
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="name">Nome da equipe</Label>
            <Input id="name" name="name" defaultValue={defaultValues?.name} required />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="managerId">Gestor responsável</Label>
            <Select value={managerId} onValueChange={setManagerId}>
              <SelectTrigger id="managerId" className="w-full">
                <SelectValue placeholder="Nenhum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>Nenhum</SelectItem>
                {managers.map((manager) => (
                  <SelectItem key={manager.id} value={manager.id}>
                    {manager.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Salvando..." : mode === "create" ? "Criar equipe" : "Salvar alterações"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
