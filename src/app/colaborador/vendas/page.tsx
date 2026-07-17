import { Card } from "@/components/ui/card";
import { SaleFormDialog } from "@/components/sales/sale-form-dialog";
import { SalesTable, type SaleRow } from "@/components/sales/sales-table";
import { requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export default async function ColaboradorSalesPage() {
  const session = await requireRole(["COLABORADOR", "ADMIN"]);
  const sales = await prisma.sale.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  const totalWon = sales.filter((s) => s.stage === "GANHO").reduce((acc, s) => acc + s.amount, 0);

  const rows: SaleRow[] = sales.map((s) => ({
    id: s.id,
    clientName: s.clientName,
    product: s.product,
    amount: s.amount,
    stage: s.stage,
    createdAt: s.createdAt.toISOString(),
    closedAt: s.closedAt ? s.closedAt.toISOString() : null,
  }));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Minhas Vendas</h1>
          <p className="text-sm text-muted-foreground">
            Total ganho: <span className="font-semibold text-foreground">{formatCurrency(totalWon)}</span>
          </p>
        </div>
        <SaleFormDialog />
      </div>

      <Card className="py-0">
        <SalesTable sales={rows} />
      </Card>
    </div>
  );
}
