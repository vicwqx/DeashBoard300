import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { AddCollaboratorDialog } from "./add-collaborator-dialog";
import { formatCurrency, initials } from "@/lib/utils";

export interface RosterMember {
  id: string;
  name: string;
  position: string | null;
  avatarUrl: string | null;
  status: "ACTIVE" | "INACTIVE";
  revenue: number;
  dealsWon: number;
  goalPercent: number;
}

export function TeamRosterView({ members }: { members: RosterMember[] }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Minha Equipe</h1>
          <p className="text-sm text-muted-foreground">Acompanhe o desempenho diário de cada colaborador.</p>
        </div>
        <AddCollaboratorDialog />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {members.map((member) => (
          <Card key={member.id}>
            <CardContent className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <Avatar className="size-10">
                  {member.avatarUrl && <AvatarImage src={member.avatarUrl} alt={member.name} />}
                  <AvatarFallback>{initials(member.name)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{member.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{member.position ?? "Vendedor(a)"}</p>
                </div>
                <Badge variant={member.status === "ACTIVE" ? "success" : "secondary"}>
                  {member.status === "ACTIVE" ? "Ativo" : "Inativo"}
                </Badge>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  <span className="font-medium text-foreground">{formatCurrency(member.revenue)}</span> este mês
                </span>
                <span>{member.dealsWon} vendas</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <Progress value={Math.min(member.goalPercent, 1) * 100} />
                <span className="text-right text-xs text-muted-foreground">
                  {new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 0 }).format(member.goalPercent)} da meta
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
        {members.length === 0 && (
          <p className="col-span-full py-10 text-center text-sm text-muted-foreground">Nenhum colaborador na equipe ainda.</p>
        )}
      </div>
    </div>
  );
}
