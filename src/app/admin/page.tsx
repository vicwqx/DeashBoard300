import { DollarSign, TrendingUp, Percent, Target, Users, UsersRound } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { StatCard } from "@/components/dashboard/stat-card";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { FunnelChart } from "@/components/dashboard/funnel-chart";
import { RankingList } from "@/components/dashboard/ranking-list";
import { getDailyEvolution, getFunnel, getKpis, getMonthlyEvolution, getRanking } from "@/lib/data/dashboard";
import { formatCurrency } from "@/lib/utils";
import { prisma } from "@/lib/prisma";

export default async function AdminDashboardPage() {
  const scope = { level: "GLOBAL" as const };

  const [kpis, dailyEvolution, monthlyEvolution, funnel, ranking, totalUsers, totalTeams] = await Promise.all([
    getKpis(scope),
    getDailyEvolution(scope, 14),
    getMonthlyEvolution(scope, 6),
    getFunnel(scope),
    getRanking(scope, 8),
    prisma.user.count({ where: { role: { not: "ADMIN" } } }),
    prisma.team.count(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Visão Geral</h1>
        <p className="text-sm text-muted-foreground">Panorama consolidado de toda a operação comercial.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Receita do mês" value={formatCurrency(kpis.revenue)} icon={<DollarSign className="size-4.5" />} growth={kpis.revenueGrowth} index={0} />
        <StatCard label="Negócios ganhos" value={String(kpis.dealsWon)} icon={<TrendingUp className="size-4.5" />} growth={kpis.dealsWonGrowth} index={1} />
        <StatCard label="Taxa de conversão" value={new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 0 }).format(kpis.conversionRate)} icon={<Percent className="size-4.5" />} index={2} />
        <StatCard label="Oportunidades abertas" value={String(kpis.openOpportunities)} icon={<Target className="size-4.5" />} index={3} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Users className="size-4.5" />
            </span>
            <div>
              <p className="text-lg font-semibold">{totalUsers}</p>
              <p className="text-xs text-muted-foreground">Colaboradores e gestores</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <UsersRound className="size-4.5" />
            </span>
            <div>
              <p className="text-lg font-semibold">{totalTeams}</p>
              <p className="text-xs text-muted-foreground">Equipes ativas</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Evolução da receita (14 dias)</CardTitle>
            <CardDescription>Receita diária consolidada de negócios ganhos.</CardDescription>
          </CardHeader>
          <CardContent>
            <RevenueChart data={dailyEvolution} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Funil de vendas</CardTitle>
            <CardDescription>Últimos 90 dias, todas as equipes.</CardDescription>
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
            <CardDescription>Receita consolidada nos últimos 6 meses.</CardDescription>
          </CardHeader>
          <CardContent>
            <RevenueChart data={monthlyEvolution} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Ranking geral</CardTitle>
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
