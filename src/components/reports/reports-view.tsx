"use client";

import { useMemo, useState } from "react";
import { FileSpreadsheet, FileText, FileDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const ALL = "__all__";

export function ReportsView({
  users,
  teams,
  showTeamFilter,
}: {
  users: { id: string; name: string }[];
  teams?: { id: string; name: string }[];
  showTeamFilter: boolean;
}) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [userId, setUserId] = useState(ALL);
  const [teamId, setTeamId] = useState(ALL);
  const [stage, setStage] = useState(ALL);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    if (userId !== ALL) params.set("userId", userId);
    if (teamId !== ALL) params.set("teamId", teamId);
    if (stage !== ALL) params.set("stage", stage);
    return params.toString();
  }, [from, to, userId, teamId, stage]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Relatórios</h1>
        <p className="text-sm text-muted-foreground">Exporte dados de vendas com filtros personalizados.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
          <CardDescription>Combine os filtros abaixo e exporte no formato desejado.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="from">De</Label>
              <Input id="from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="to">Até</Label>
              <Input id="to" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Colaborador</Label>
              <Select value={userId} onValueChange={setUserId}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>Todos</SelectItem>
                  {users.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {showTeamFilter && teams && (
              <div className="flex flex-col gap-1.5">
                <Label>Equipe</Label>
                <Select value={teamId} onValueChange={setTeamId}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ALL}>Todas</SelectItem>
                    {teams.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="flex flex-col gap-1.5">
              <Label>Etapa</Label>
              <Select value={stage} onValueChange={setStage}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>Todas</SelectItem>
                  <SelectItem value="LEAD">Lead</SelectItem>
                  <SelectItem value="CONTATO">Contato</SelectItem>
                  <SelectItem value="PROPOSTA">Proposta</SelectItem>
                  <SelectItem value="NEGOCIACAO">Negociação</SelectItem>
                  <SelectItem value="GANHO">Ganho</SelectItem>
                  <SelectItem value="PERDIDO">Perdido</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild>
              <a href={`/api/reports/sales?format=csv&${query}`}>
                <FileDown /> Exportar CSV
              </a>
            </Button>
            <Button asChild variant="secondary">
              <a href={`/api/reports/sales?format=xlsx&${query}`}>
                <FileSpreadsheet /> Exportar Excel
              </a>
            </Button>
            <Button asChild variant="secondary">
              <a href={`/api/reports/sales?format=pdf&${query}`}>
                <FileText /> Exportar PDF
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
