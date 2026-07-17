"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { LEAD_STAGE_LABELS } from "@/lib/lead-stages";
import { formatCurrency, formatDate } from "@/lib/utils";

export interface NegotiationRow {
  id: string;
  date: string;
  vehicleModel: string;
  amount: number;
  stage: string;
  lost: boolean;
}

const ALL = "__all__";

function statusVariant(row: NegotiationRow): "success" | "destructive" | "warning" | "secondary" {
  if (row.lost) return "destructive";
  if (row.stage === "ATIVO") return "success";
  if (row.stage === "FECHAMENTO" || row.stage === "VISTORIA") return "warning";
  return "secondary";
}

function statusLabel(row: NegotiationRow) {
  if (row.lost) return "Perdido";
  if (row.stage === "ATIVO") return "Pago";
  return "Pendente";
}

export function NegotiationsTable({ rows }: { rows: NegotiationRow[] }) {
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState(ALL);

  const filtered = useMemo(() => {
    return rows.filter((row) => {
      const matchesSearch = row.vehicleModel.toLowerCase().includes(search.toLowerCase());
      const matchesStage = stageFilter === ALL || row.stage === stageFilter;
      return matchesSearch && matchesStage;
    });
  }, [rows, search, stageFilter]);

  return (
    <Card className="py-0">
      <div className="flex flex-col gap-3 border-b border-border px-5 py-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Buscar por veículo..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={stageFilter} onValueChange={setStageFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todas as etapas</SelectItem>
            {Object.entries(LEAD_STAGE_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Data</TableHead>
            <TableHead>Modelo</TableHead>
            <TableHead>Total</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filtered.slice(0, 20).map((row) => (
            <TableRow key={row.id}>
              <TableCell className="text-sm text-muted-foreground">{formatDate(row.date)}</TableCell>
              <TableCell className="text-sm font-medium">{row.vehicleModel}</TableCell>
              <TableCell className="text-sm font-medium">{formatCurrency(row.amount)}</TableCell>
              <TableCell>
                <Badge variant={statusVariant(row)}>{statusLabel(row)}</Badge>
              </TableCell>
            </TableRow>
          ))}
          {filtered.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="py-10 text-center text-sm text-muted-foreground">
                Nenhuma negociação encontrada.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Card>
  );
}
