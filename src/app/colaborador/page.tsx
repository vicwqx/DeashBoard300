import { DollarSign, Trophy, Wallet, Target } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { StatCard } from "@/components/dashboard/stat-card";
import { GoalProgressCard } from "@/components/dashboard/goal-progress-card";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { RankingList } from "@/components/dashboard/ranking-list";
import { AgendaList } from "@/components/colaborador/agenda-list";
import { AchievementsList } from "@/components/colaborador/achievements-list";
import { RecentSalesList } from "@/components/colaborador/recent-sales-list";
import { getGoalProgress, getMonthlyEvolution, getRanking } from "@/lib/data/dashboard";
import { requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { formatCurrency, initials } from "@/lib/utils";

export default async function ColaboradorDashboardPage() {
  const session = await requireRole(["COLABORADOR", "ADMIN"]);
  const userId = session.user.id;

  const me = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    include: { team: { select: { name: true } } },
  });

  const rankingScope = me.teamId ? ({ level: "TEAM" as const, teamId: me.teamId }) : ({ level: "GLOBAL" as const });

  const [goalProgress, monthlyEvolution, fullRanking, sales, achievements, agenda] = await Promise.all([
    getGoalProgress({ level: "USER", userId }),
    getMonthlyEvolution({ level: "USER", userId }, 6),
    getRanking(rankingScope, 100),
    prisma.sale.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 8 }),
    prisma.achievement.findMany({ where: { userId }, orderBy: { achievedAt: "desc" }, take: 4 }),
    prisma.agendaEvent.findMany({
      where: { OR: [{ userId }, { teamId: me.teamId ?? undefined }], date: { gte: new Date() } },
      orderBy: { date: "asc" },
      take: 5,
    }),
  ]);

  const myPosition = fullRanking.find((entry) => entry.userId === userId)?.position ?? null;
  const commissionEstimate = goalProgress.achieved * me.commissionRate;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Avatar className="size-14">
            {me.avatarUrl && <AvatarImage src={me.avatarUrl} alt={me.name} />}
            <AvatarFallback className="text-base">{initials(me.name)}</AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Olá, {me.name.split(" ")[0]}</h1>
            <p className="text-sm text-muted-foreground">
              {me.position ?? "Vendedor(a)"} {me.team && <>· {me.team.name}</>}
            </p>
          </div>
        </div>
        {myPosition && (
          <Badge variant="outline" className="gap-1.5 text-sm">
            <Trophy className="size-3.5 text-primary" /> {myPosition}º lugar no ranking
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Receita do mês" value={formatCurrency(goalProgress.achieved)} icon={<DollarSign className="size-4.5" />} index={0} />
        <StatCard label="Comissão estimada" value={formatCurrency(commissionEstimate)} icon={<Wallet className="size-4.5" />} index={1} />
        <StatCard label="Meta do mês" value={formatCurrency(goalProgress.target)} icon={<Target className="size-4.5" />} index={2} />
        <StatCard
          label="Posição no ranking"
          value={myPosition ? `${myPosition}º` : "—"}
          icon={<Trophy className="size-4.5" />}
          index={3}
        />
      </div>

      <GoalProgressCard title="Minha meta (mês)" target={goalProgress.target} achieved={goalProgress.achieved} percent={goalProgress.percent} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Evolução mensal</CardTitle>
            <CardDescription>Sua receita nos últimos 6 meses.</CardDescription>
          </CardHeader>
          <CardContent>
            <RevenueChart data={monthlyEvolution} />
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

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Últimas vendas</CardTitle>
          </CardHeader>
          <CardContent>
            <RecentSalesList
              sales={sales.map((s) => ({
                id: s.id,
                clientName: s.clientName,
                product: s.product,
                amount: s.amount,
                stage: s.stage,
                createdAt: s.createdAt.toISOString(),
              }))}
            />
          </CardContent>
        </Card>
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
