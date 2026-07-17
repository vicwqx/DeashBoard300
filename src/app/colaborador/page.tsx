import { DollarSign, Percent, Trophy, Wallet } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { StatCard } from "@/components/dashboard/stat-card";
import { GoalProgressCard } from "@/components/dashboard/goal-progress-card";
import { SalesSummaryChart } from "@/components/dashboard/sales-summary-chart";
import { RankingList } from "@/components/dashboard/ranking-list";
import { AgendaList } from "@/components/colaborador/agenda-list";
import { AchievementsList } from "@/components/colaborador/achievements-list";
import { LinkCards } from "@/components/colaborador/link-cards";
import { NegotiationsTable, type NegotiationRow } from "@/components/colaborador/negotiations-table";
import { LeadFormDialog } from "@/components/leads/lead-form-dialog";
import { getGoalProgress, getKpis, getRanking } from "@/lib/data/dashboard";
import { requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatPercent, initials } from "@/lib/utils";

export default async function ColaboradorDashboardPage() {
  const session = await requireRole(["COLABORADOR", "ADMIN"]);
  const userId = session.user.id;

  const me = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    include: { team: { select: { name: true } } },
  });

  const rankingScope = me.teamId ? ({ level: "TEAM" as const, teamId: me.teamId }) : ({ level: "GLOBAL" as const });

  const since = new Date();
  since.setDate(since.getDate() - 6);
  since.setHours(0, 0, 0, 0);

  const [goalProgress, kpis, fullRanking, dailyLogs, leads, achievements, agenda] = await Promise.all([
    getGoalProgress({ level: "USER", userId }),
    getKpis({ level: "USER", userId }),
    getRanking(rankingScope, 100),
    prisma.dailyLog.findMany({ where: { userId, date: { gte: since } }, orderBy: { date: "asc" } }),
    prisma.lead.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 30 }),
    prisma.achievement.findMany({ where: { userId }, orderBy: { achievedAt: "desc" }, take: 4 }),
    prisma.agendaEvent.findMany({
      where: { OR: [{ userId }, { teamId: me.teamId ?? undefined }], date: { gte: new Date() } },
      orderBy: { date: "asc" },
      take: 5,
    }),
  ]);

  const myPosition = fullRanking.find((entry) => entry.userId === userId)?.position ?? null;
  const commissionEstimate = goalProgress.achieved * me.commissionRate;

  const summaryByDay = new Map<string, { quotes: number; sales: number }>();
  for (let i = 0; i < 7; i++) {
    const d = new Date(since);
    d.setDate(d.getDate() + i);
    summaryByDay.set(d.toISOString().slice(0, 10), { quotes: 0, sales: 0 });
  }
  for (const log of dailyLogs) {
    const key = log.date.toISOString().slice(0, 10);
    if (summaryByDay.has(key)) {
      summaryByDay.set(key, { quotes: log.quotesCount, sales: log.salesCount });
    }
  }
  const summaryData = Array.from(summaryByDay.entries()).map(([date, value]) => ({
    label: new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" }).format(new Date(date)),
    ...value,
  }));

  const negotiations: NegotiationRow[] = leads.map((lead) => ({
    id: lead.id,
    date: lead.createdAt.toISOString(),
    vehicleModel: lead.vehicleModel,
    amount: lead.amount,
    stage: lead.stage,
    lost: lead.lost,
  }));

  const baseUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  const executiveUrl = me.executiveCode ? `${baseUrl}/cotacao/${me.executiveCode}` : null;
  const affiliateUrl = me.affiliateCode ? `${baseUrl}/cotacao/${me.affiliateCode}` : null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Avatar className="size-14">
            {me.avatarUrl && <AvatarImage src={me.avatarUrl} alt={me.name} />}
            <AvatarFallback className="text-base">{initials(me.name)}</AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Bem-vindo(a), {me.name.split(" ")[0]}!</h1>
            <p className="text-sm text-muted-foreground">
              {me.position ?? "Consultor(a)"} {me.team && <>· {me.team.name}</>}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {myPosition && (
            <Badge variant="outline" className="gap-1.5 text-sm">
              <Trophy className="size-3.5 text-primary" /> {myPosition}º lugar
            </Badge>
          )}
          <LeadFormDialog />
        </div>
      </div>

      <LinkCards executiveUrl={executiveUrl} affiliateUrl={affiliateUrl} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total vendas (mês)" value={formatCurrency(goalProgress.achieved)} icon={<DollarSign className="size-4.5" />} growth={kpis.revenueGrowth} index={0} />
        <StatCard label="Comissão estimada" value={formatCurrency(commissionEstimate)} icon={<Wallet className="size-4.5" />} index={1} />
        <StatCard label="Taxa de conversão" value={formatPercent(kpis.conversionRate)} icon={<Percent className="size-4.5" />} index={2} />
        <StatCard label="Posição no ranking" value={myPosition ? `${myPosition}º` : "—"} icon={<Trophy className="size-4.5" />} index={3} />
      </div>

      <GoalProgressCard title="Minha meta (mês)" target={goalProgress.target} achieved={goalProgress.achieved} percent={goalProgress.percent} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Resumo de vendas</CardTitle>
            <CardDescription>Cotações e vendas lançadas nos últimos 7 dias.</CardDescription>
          </CardHeader>
          <CardContent>
            <SalesSummaryChart data={summaryData} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Agenda</CardTitle>
            <CardDescription>Próximos compromissos.</CardDescription>
          </CardHeader>
          <CardContent>
            <AgendaList
              items={agenda.map((event) => ({
                id: event.id,
                title: event.title,
                description: event.description,
                date: event.date.toISOString(),
              }))}
            />
          </CardContent>
        </Card>
      </div>

      <NegotiationsTable rows={negotiations} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Conquistas</CardTitle>
          </CardHeader>
          <CardContent>
            <AchievementsList
              items={achievements.map((a) => ({
                id: a.id,
                title: a.title,
                description: a.description,
                icon: a.icon,
                achievedAt: a.achievedAt.toISOString(),
              }))}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Ranking da equipe</CardTitle>
          </CardHeader>
          <CardContent>
            <RankingList entries={fullRanking.slice(0, 6)} highlightUserId={userId} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
