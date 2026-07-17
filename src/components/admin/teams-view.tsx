"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Trash2, UsersRound } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TeamFormDialog } from "./team-form-dialog";
import { deleteTeam } from "@/lib/actions/team-actions";
import { formatCurrency, initials } from "@/lib/utils";

export interface TeamRow {
  id: string;
  name: string;
  managerId: string | null;
  managerName: string | null;
  managerAvatar: string | null;
  memberCount: number;
  revenue: number;
}

export function TeamsView({ teams, managers }: { teams: TeamRow[]; managers: { id: string; name: string }[] }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Equipes</h1>
          <p className="text-sm text-muted-foreground">Organize colaboradores em equipes e defina gestores.</p>
        </div>
        <TeamFormDialog mode="create" managers={managers} />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {teams.map((team) => (
          <Card key={team.id}>
            <CardHeader className="flex-row items-start justify-between">
              <div className="flex items-center gap-2">
                <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <UsersRound className="size-4.5" />
                </span>
                <div>
                  <CardTitle className="text-base">{team.name}</CardTitle>
                  <p className="text-xs text-muted-foreground">{team.memberCount} membro(s)</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <TeamFormDialog
                  mode="edit"
                  defaultValues={{ id: team.id, name: team.name, managerId: team.managerId }}
                  managers={managers}
                />
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={isPending}
                  onClick={() => {
                    if (confirm(`Excluir a equipe ${team.name}?`)) {
                      startTransition(async () => {
                        await deleteTeam(team.id);
                        toast.success("Equipe excluída.");
                      });
                    }
                  }}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-sm">
                <Avatar className="size-7">
                  {team.managerAvatar && <AvatarImage src={team.managerAvatar} alt={team.managerName ?? ""} />}
                  <AvatarFallback>{team.managerName ? initials(team.managerName) : "—"}</AvatarFallback>
                </Avatar>
                <span className="text-muted-foreground">{team.managerName ?? "Sem gestor definido"}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-white/[0.03] px-3 py-2">
                <span className="text-xs text-muted-foreground">Receita do mês</span>
                <span className="text-sm font-semibold">{formatCurrency(team.revenue)}</span>
              </div>
            </CardContent>
          </Card>
        ))}
        {teams.length === 0 && (
          <p className="col-span-full py-10 text-center text-sm text-muted-foreground">Nenhuma equipe cadastrada.</p>
        )}
      </div>
    </div>
  );
}
