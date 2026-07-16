import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/utils";

const STAGE_LABELS: Record<string, string> = {
  LEAD: "Lead",
  CONTATO: "Contato",
  PROPOSTA: "Proposta",
  NEGOCIACAO: "Negociação",
  GANHO: "Ganho",
  PERDIDO: "Perdido",
};

const STAGE_VARIANT: Record<string, "secondary" | "warning" | "success" | "destructive" | "outline"> = {
  LEAD: "secondary",
  CONTATO: "outline",
  PROPOSTA: "warning",
  NEGOCIACAO: "warning",
  GANHO: "success",
  PERDIDO: "destructive",
};

export default async function ColaboradorSalesPage() {
  const session = await requireRole(["COLABORADOR", "ADMIN"]);
  const sales = await prisma.sale.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  const totalWon = sales.filter((s) => s.stage === "GANHO").reduce((acc, s) => acc + s.amount, 0);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Minhas Vendas</h1>
          <p className="text-sm text-muted-foreground">Histórico completo de negócios.</p>
        </div>
        <p className="text-sm text-muted-foreground">
          Total ganho: <span className="font-semibold text-foreground">{formatCurrency(totalWon)}</span>
        </p>
      </div>

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cliente</TableHead>
              <TableHead>Produto</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Etapa</TableHead>
              <TableHead>Criado em</TableHead>
              <TableHead>Fechado em</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sales.map((sale) => (
              <TableRow key={sale.id}>
                <TableCell className="text-sm font-medium">{sale.clientName}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{sale.product}</TableCell>
                <TableCell className="text-sm font-medium">{formatCurrency(sale.amount)}</TableCell>
                <TableCell>
                  <Badge variant={STAGE_VARIANT[sale.stage] ?? "outline"}>{STAGE_LABELS[sale.stage] ?? sale.stage}</Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">{formatDate(sale.createdAt)}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{sale.closedAt ? formatDate(sale.closedAt) : "—"}</TableCell>
              </TableRow>
            ))}
            {sales.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-sm text-muted-foreground">
                  Nenhuma venda registrada ainda.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
