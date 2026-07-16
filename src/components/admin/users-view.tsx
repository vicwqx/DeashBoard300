"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { KeyRound, MoreHorizontal, Power, Trash2 } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UserFormDialog, type UserFormValues } from "./user-form-dialog";
import { adminResetPassword, deleteUser, toggleUserStatus } from "@/lib/actions/user-actions";
import { ROLE_LABELS } from "@/lib/definitions";
import { formatDate, initials } from "@/lib/utils";

export interface UserRow {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "GESTOR" | "COLABORADOR";
  position: string | null;
  phone: string | null;
  cpf: string | null;
  admissionDate: string | null;
  status: "ACTIVE" | "INACTIVE";
  avatarUrl: string | null;
  teamId: string | null;
  teamName: string | null;
  managerId: string | null;
}

export function UsersView({
  users,
  teams,
  managers,
}: {
  users: UserRow[];
  teams: { id: string; name: string }[];
  managers: { id: string; name: string }[];
}) {
  const [search, setSearch] = useState("");
  const [isPending, startTransition] = useTransition();

  const filtered = users.filter((u) =>
    `${u.name} ${u.email} ${u.position ?? ""}`.toLowerCase().includes(search.toLowerCase()),
  );

  function toFormValues(u: UserRow): UserFormValues {
    return { ...u };
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Usuários</h1>
          <p className="text-sm text-muted-foreground">Gerencie gestores e colaboradores da plataforma.</p>
        </div>
        <UserFormDialog mode="create" teams={teams} managers={managers} />
      </div>

      <Card className="py-0">
        <div className="flex items-center gap-3 border-b border-border px-5 py-3">
          <Input
            placeholder="Buscar por nome, e-mail ou cargo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
          <span className="text-xs text-muted-foreground">{filtered.length} usuário(s)</span>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Usuário</TableHead>
              <TableHead>Papel</TableHead>
              <TableHead>Equipe</TableHead>
              <TableHead>Admissão</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="size-8">
                      {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.name} />}
                      <AvatarFallback>{initials(user.name)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{user.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{ROLE_LABELS[user.role]}</Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">{user.teamName ?? "—"}</TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {user.admissionDate ? formatDate(user.admissionDate) : "—"}
                </TableCell>
                <TableCell>
                  <Badge variant={user.status === "ACTIVE" ? "success" : "secondary"}>
                    {user.status === "ACTIVE" ? "Ativo" : "Inativo"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <UserFormDialog mode="edit" defaultValues={toFormValues(user)} teams={teams} managers={managers} />
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button size="sm" variant="ghost" disabled={isPending}>
                          <MoreHorizontal className="size-3.5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onSelect={() =>
                            startTransition(async () => {
                              const newPassword = await adminResetPassword(user.id);
                              toast.success(`Nova senha temporária: ${newPassword}`, { duration: 10000 });
                            })
                          }
                        >
                          <KeyRound /> Redefinir senha
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onSelect={() =>
                            startTransition(async () => {
                              await toggleUserStatus(user.id);
                              toast.success("Status atualizado.");
                            })
                          }
                        >
                          <Power /> {user.status === "ACTIVE" ? "Desativar" : "Ativar"}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          variant="destructive"
                          onSelect={() => {
                            if (confirm(`Excluir o usuário ${user.name}? Esta ação não pode ser desfeita.`)) {
                              startTransition(async () => {
                                await deleteUser(user.id);
                                toast.success("Usuário excluído.");
                              });
                            }
                          }}
                        >
                          <Trash2 /> Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-sm text-muted-foreground">
                  Nenhum usuário encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
