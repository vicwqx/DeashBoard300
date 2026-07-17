import { Card, CardContent } from "@/components/ui/card";
import { DailyLogHistory, type DailyLogRow } from "@/components/daily-log/daily-log-history";
import { requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { normalizeDate, todayISO } from "@/lib/date";

export default async function GestorDailyLogPage() {
  const session = await requireRole(["GESTOR", "ADMIN"]);
  const teamId = session.user.teamId;

  const today = normalizeDate(todayISO());
  const since = new Date();
  since.setDate(since.getDate() - 14);

  const [todayLogs, history] = await Promise.all([
    prisma.dailyLog.findMany({
      where: { date: today, user: { teamId: teamId ?? undefined } },
    }),
    prisma.dailyLog.findMany({
      where: { date: { gte: since }, user: { teamId: teamId ?? undefined } },
      include: { user: { select: { name: true } } },
      orderBy: { date: "desc" },
      take: 200,
    }),
  ]);

  const todayTotals = todayLogs.reduce(
    (acc, log) => ({
      quotes: acc.quotes + log.quotesCount,
      sales: acc.sales + log.salesCount,
      activations: acc.activations + log.activationsCount,
    }),
    { quotes: 0, sales: 0, activations: 0 },
  );

  const rows: DailyLogRow[] = history.map((log) => ({
    id: log.id,
    date: log.date.toISOString(),
    quotesCount: log.quotesCount,
    salesCount: log.salesCount,
    activationsCount: log.activationsCount,
    notes: log.notes,
    sellerName: log.user.name,
  }));

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Lançamentos da Equipe</h1>
        <p className="text-sm text-muted-foreground">Acompanhe a atividade diária de cada vendedor.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent>
            <p className="text-xs text-muted-foreground">Cotações hoje</p>
            <p className="text-2xl font-semibold">{todayTotals.quotes}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <p className="text-xs text-muted-foreground">Vendas hoje</p>
            <p className="text-2xl font-semibold">{todayTotals.sales}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <p className="text-xs text-muted-foreground">Ativações hoje</p>
            <p className="text-2xl font-semibold">{todayTotals.activations}</p>
          </CardContent>
        </Card>
      </div>

      <DailyLogHistory logs={rows} showSeller />
    </div>
  );
}
