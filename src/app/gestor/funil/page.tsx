import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FunnelChart } from "@/components/dashboard/funnel-chart";
import { SaleFormDialog } from "@/components/sales/sale-form-dialog";
import { SalesTable, type SaleRow } from "@/components/sales/sales-table";
import { getFunnel } from "@/lib/data/dashboard";
import { requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export default async function GestorFunnelPage() {
  const session = await requireRole(["GESTOR", "ADMIN"]);
  const teamId = session.user.teamId;
  const scope = teamId ? ({ level: "TEAM" as const, teamId }) : ({ level: "GLOBAL" as const });

  const [funnel, openDeals, teamMembers] = await Promise.all([
    getFunnel(scope),
    prisma.sale.findMany({
      where: { teamId: teamId ?? undefined, stage: { in: ["LEAD", "CONTATO", "PROPOSTA", "NEGOCIACAO"] } },
      include: { user: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.user.findMany({
      where: { teamId: teamId ?? undefined, status: "ACTIVE" },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const rows: SaleRow[] = openDeals.map((deal) => ({
    id: deal.id,
    clientName: deal.clientName,
    product: deal.product,
    amount: deal.amount,
    stage: deal.stage,
    createdAt: deal.createdAt.toISOString(),
    closedAt: deal.closedAt ? deal.closedAt.toISOString() : null,
    sellerName: deal.user.name,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Funil de Vendas</h1>
          <p className="text-sm text-muted-foreground">Oportunidades em aberto da sua equipe.</p>
        </div>
        <SaleFormDialog members={teamMembers} defaultUserId={session.user.id} />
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
        <SalesTable sales={rows} showSeller />
      </Card>
    </div>
  );
}
