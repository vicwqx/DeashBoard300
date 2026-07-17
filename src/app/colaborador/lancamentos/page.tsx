import { DailyLogForm } from "@/components/daily-log/daily-log-form";
import { DailyLogHistory, type DailyLogRow } from "@/components/daily-log/daily-log-history";
import { requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { normalizeDate, todayISO } from "@/lib/date";

export default async function ColaboradorDailyLogPage() {
  const session = await requireRole(["COLABORADOR", "ADMIN"]);

  const today = normalizeDate(todayISO());
  const since = new Date();
  since.setDate(since.getDate() - 14);

  const [todayLog, history] = await Promise.all([
    prisma.dailyLog.findUnique({ where: { userId_date: { userId: session.user.id, date: today } } }),
    prisma.dailyLog.findMany({
      where: { userId: session.user.id, date: { gte: since } },
      orderBy: { date: "desc" },
    }),
  ]);

  const rows: DailyLogRow[] = history.map((log) => ({
    id: log.id,
    date: log.date.toISOString(),
    quotesCount: log.quotesCount,
    salesCount: log.salesCount,
    activationsCount: log.activationsCount,
    notes: log.notes,
  }));

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Lançamento Diário</h1>
        <p className="text-sm text-muted-foreground">Registre suas atividades comerciais do dia.</p>
      </div>
      <DailyLogForm
        existing={
          todayLog
            ? {
                date: todayLog.date.toISOString().slice(0, 10),
                quotesCount: todayLog.quotesCount,
                salesCount: todayLog.salesCount,
                activationsCount: todayLog.activationsCount,
                notes: todayLog.notes,
              }
            : undefined
        }
      />
      <DailyLogHistory logs={rows} />
    </div>
  );
}
