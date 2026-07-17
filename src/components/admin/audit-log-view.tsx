"use client";

import { useState } from "react";
import { ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDateTime } from "@/lib/utils";

export interface AuditLogRow {
  id: string;
  action: string;
  entity: string;
  entityId: string | null;
  details: string | null;
  actorName: string | null;
  createdAt: string;
}

const ACTION_VARIANT: Record<string, "secondary" | "success" | "destructive" | "warning" | "outline"> = {
  LOGIN: "success",
  LOGIN_FAILED: "destructive",
  CREATE: "success",
  UPDATE: "warning",
  DELETE: "destructive",
  PASSWORD_RESET: "outline",
  PASSWORD_CHANGE: "outline",
  STATUS_CHANGE: "secondary",
};

export function AuditLogView({ logs }: { logs: AuditLogRow[] }) {
  const [search, setSearch] = useState("");

  const filtered = logs.filter((log) =>
    `${log.actorName ?? ""} ${log.entity} ${log.action} ${log.details ?? ""}`.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
          <ShieldCheck className="size-5 text-primary" /> Auditoria
        </h1>
        <p className="text-sm text-muted-foreground">Histórico de logins, alterações e ações administrativas.</p>
      </div>

      <Card className="py-0">
        <div className="flex items-center gap-3 border-b border-border px-5 py-3">
          <Input placeholder="Buscar por usuário, entidade ou ação..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-sm" />
          <span className="text-xs text-muted-foreground">{filtered.length} registro(s)</span>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data/Hora</TableHead>
              <TableHead>Usuário</TableHead>
              <TableHead>Ação</TableHead>
              <TableHead>Entidade</TableHead>
              <TableHead>Detalhes</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((log) => (
              <TableRow key={log.id}>
                <TableCell className="text-sm text-muted-foreground">{formatDateTime(log.createdAt)}</TableCell>
                <TableCell className="text-sm">{log.actorName ?? "Sistema"}</TableCell>
                <TableCell>
                  <Badge variant={ACTION_VARIANT[log.action] ?? "outline"}>{log.action}</Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">{log.entity}</TableCell>
                <TableCell className="max-w-md truncate text-sm text-muted-foreground">{log.details ?? "—"}</TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">
                  Nenhum registro encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
