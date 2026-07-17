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
import { createUser, updateUser } from "@/lib/actions/user-actions";
import { ROLE_LABELS } from "@/lib/definitions";

const NONE = "__none__";

export interface UserFormValues {
  id?: string;
  name: string;
  email: string;
  role: "ADMIN" | "GESTOR" | "COLABORADOR";
  position?: string | null;
  phone?: string | null;
  cpf?: string | null;
  admissionDate?: string | null;
  teamId?: string | null;
  managerId?: string | null;
}

export function UserFormDialog({
  mode,
  defaultValues,
  teams,
  managers,
}: {
  mode: "create" | "edit";
  defaultValues?: UserFormValues;
  teams: { id: string; name: string }[];
  managers: { id: string; name: string }[];
}) {
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState(defaultValues?.role ?? "COLABORADOR");
  const [teamId, setTeamId] = useState(defaultValues?.teamId ?? NONE);
  const [managerId, setManagerId] = useState(defaultValues?.managerId ?? NONE);

  const action = mode === "create" ? createUser : updateUser.bind(null, defaultValues!.id!);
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
            <Plus /> Novo usuário
          </Button>
        ) : (
          <Button size="sm" variant="ghost">
            <Pencil className="size-3.5" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto scrollbar-thin sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{mode === "create" ? "Novo usuário" : "Editar usuário"}</DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Uma senha temporária será gerada automaticamente."
              : "Atualize as informações cadastrais do usuário."}
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="flex flex-col gap-4">
          <input type="hidden" name="role" value={role} />
          <input type="hidden" name="teamId" value={teamId === NONE ? "" : teamId} />
          <input type="hidden" name="managerId" value={managerId === NONE ? "" : managerId} />

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 flex flex-col gap-1.5">
              <Label htmlFor="name">Nome completo</Label>
              <Input id="name" name="name" defaultValue={defaultValues?.name} required />
            </div>
            <div className="col-span-2 flex flex-col gap-1.5">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" name="email" type="email" defaultValue={defaultValues?.email} required />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="role">Papel</Label>
              <Select value={role} onValueChange={(v) => setRole(v as typeof role)}>
                <SelectTrigger id="role" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(ROLE_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="position">Cargo</Label>
              <Input id="position" name="position" defaultValue={defaultValues?.position ?? ""} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="phone">Telefone</Label>
              <Input id="phone" name="phone" defaultValue={defaultValues?.phone ?? ""} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cpf">CPF</Label>
              <Input id="cpf" name="cpf" defaultValue={defaultValues?.cpf ?? ""} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="admissionDate">Data de admissão</Label>
              <Input
                id="admissionDate"
                name="admissionDate"
                type="date"
                defaultValue={defaultValues?.admissionDate ?? ""}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="teamId">Equipe</Label>
              <Select value={teamId} onValueChange={setTeamId}>
                <SelectTrigger id="teamId" className="w-full">
                  <SelectValue placeholder="Sem equipe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>Sem equipe</SelectItem>
                  {teams.map((team) => (
                    <SelectItem key={team.id} value={team.id}>
                      {team.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2 flex flex-col gap-1.5">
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
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Salvando..." : mode === "create" ? "Criar usuário" : "Salvar alterações"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
