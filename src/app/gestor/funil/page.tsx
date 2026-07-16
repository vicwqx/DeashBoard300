import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { FunnelChart } from "@/components/dashboard/funnel-chart";
import { getFunnel } from "@/lib/data/dashboard";
import { requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate, initials } from "@/lib/utils";

const STAGE_LABELS: Record<string, string> = {
  LEAD: "Lead",
  CONTATO: "Contato",
  PROPOSTA: "Proposta",
  NEGOCIACAO: "Negociação",
};

const STAGE_VARIANT: Record<string, "secondary" | "warning" | "outline"> = {
  LEAD: "secondary",
  CONTATO: "outline",
  PROPOSTA: "warning",
  NEGOCIACAO: "warning",
};

export default async function GestorFunnelPage() {
  const session = await requireRole(["GESTOR", "ADMIN"]);
  const teamId = session.user.teamId;
  const scope = teamId ? ({ level: "TEAM" as const, teamId }) : ({ level: "GLOBAL" as const });

  const [funnel, openDeals] = await Promise.all([
    getFunnel(scope),
    prisma.sale.findMany({
      where: { teamId: teamId ?? undefined, stage: { in: ["LEAD", "CONTATO", "PROPOSTA", "NEGOCIACAO"] } },
      include: { user: { select: { name: true, avatarUrl: true } } },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Funil de Vendas</h1>
        <p className="text-sm text-muted-foreground">Oportunidades em aberto da sua equipe.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Distribuição por etapa</CardTitle>
          <CardDescription>Últimos 90 dias.</CardDescription>
        </CardHeader>
        <CardContent>
          <FunnelChart data={funnel} />
        </CardContent>
      </Card>

      <Card className="py-0">
        <div className="border-b border-border px-5 py-3">
          <p className="text-sm font-medium">Oportunidades em aberto</p>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Vendedor</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Produto</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Etapa</TableHead>
              <TableHead>Criado em</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {openDeals.map((deal) => (
              <TableRow key={deal.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar className="size-7">
                      {deal.user.avatarUrl && <AvatarImage src={deal.user.avatarUrl} alt={deal.user.name} />}
                      <AvatarFallback>{initials(deal.user.name)}</AvatarFallback>
                    </Avatar>
                    <span className="text-sm">{deal.user.name}</span>
                  </div>
                </TableCell>
                <TableCell className="text-sm">{deal.clientName}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{deal.product}</TableCell>
                <TableCell className="text-sm font-medium">{formatCurrency(deal.amount)}</TableCell>
                <TableCell>
                  <Badge variant={STAGE_VARIANT[deal.stage] ?? "outline"}>{STAGE_LABELS[deal.stage] ?? deal.stage}</Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">{formatDate(deal.createdAt)}</TableCell>
              </TableRow>
            ))}
            {openDeals.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-sm text-muted-foreground">
                  Nenhuma oportunidade em aberto.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
