import { DollarSign, TrendingUp, Percent, Target } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { StatCard } from "@/components/dashboard/stat-card";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { FunnelChart } from "@/components/dashboard/funnel-chart";
import { RankingList } from "@/components/dashboard/ranking-list";
import { GoalProgressCard } from "@/components/dashboard/goal-progress-card";
import { getDailyEvolution, getFunnel, getGoalProgress, getKpis, getMonthlyEvolution, getRanking } from "@/lib/data/dashboard";
import { formatCurrency } from "@/lib/utils";
import { requireRole } from "@/lib/session";

export default async function GestorDashboardPage() {
  const session = await requireRole(["GESTOR", "ADMIN"]);
  const teamId = session.user.teamId;
  const scope = teamId ? ({ level: "TEAM" as const, teamId }) : ({ level: "GLOBAL" as const });

  const [kpis, dailyEvolution, monthlyEvolution, funnel, ranking, goalProgress] = await Promise.all([
    getKpis(scope),
    getDailyEvolution(scope, 14),
    getMonthlyEvolution(scope, 6),
    getFunnel(scope),
    getRanking(scope, 8),
    getGoalProgress(scope),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Visão Geral da Equipe</h1>
        <p className="text-sm text-muted-foreground">Indicadores consolidados da sua equipe comercial.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Receita do mês" value={formatCurrency(kpis.revenue)} icon={<DollarSign className="size-4.5" />} growth={kpis.revenueGrowth} index={0} />
        <StatCard label="Negócios ganhos" value={String(kpis.dealsWon)} icon={<TrendingUp className="size-4.5" />} growth={kpis.dealsWonGrowth} index={1} />
        <StatCard
          label="Taxa de conversão"
          value={new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 0 }).format(kpis.conversionRate)}
          icon={<Percent className="size-4.5" />}
          index={2}
        />
        <StatCard label="Oportunidades abertas" value={String(kpis.openOpportunities)} icon={<Target className="size-4.5" />} index={3} />
      </div>

      <GoalProgressCard title="Meta da equipe (mês)" target={goalProgress.target} achieved={goalProgress.achieved} percent={goalProgress.percent} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Evolução diária</CardTitle>
            <CardDescription>Receita da equipe nos últimos 14 dias.</CardDescription>
          </CardHeader>
          <CardContent>
            <RevenueChart data={dailyEvolution} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Funil de vendas</CardTitle>
            <CardDescription>Últimos 90 dias.</CardDescription>
          </CardHeader>
          <CardContent>
            <FunnelChart data={funnel} />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Evolução mensal</CardTitle>
            <CardDescription>Últimos 6 meses.</CardDescription>
          </CardHeader>
          <CardContent>
            <RevenueChart data={monthlyEvolution} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Ranking da equipe</CardTitle>
            <CardDescription>Top vendedores do mês.</CardDescription>
          </CardHeader>
          <CardContent>
            <RankingList entries={ranking} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
