import { prisma } from "@/lib/prisma";
import type { Scope } from "./scope";
import { saleScopeWhere, userScopeWhere } from "./scope";

function monthRange(date = new Date()) {
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 1);
  return { start, end };
}

function previousMonthRange(date = new Date()) {
  const start = new Date(date.getFullYear(), date.getMonth() - 1, 1);
  const end = new Date(date.getFullYear(), date.getMonth(), 1);
  return { start, end };
}

function growth(current: number, previous: number) {
  if (previous === 0) return current > 0 ? 1 : 0;
  return (current - previous) / previous;
}

export async function getKpis(scope: Scope) {
  const where = saleScopeWhere(scope);
  const { start: curStart, end: curEnd } = monthRange();
  const { start: prevStart, end: prevEnd } = previousMonthRange();

  const [curWon, prevWon, curOpen, curLost, allCurrentMonth] = await Promise.all([
    prisma.sale.aggregate({
      where: { ...where, stage: "GANHO", closedAt: { gte: curStart, lt: curEnd } },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.sale.aggregate({
      where: { ...where, stage: "GANHO", closedAt: { gte: prevStart, lt: prevEnd } },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.sale.count({
      where: { ...where, stage: { in: ["LEAD", "CONTATO", "PROPOSTA", "NEGOCIACAO"] } },
    }),
    prisma.sale.count({
      where: { ...where, stage: "PERDIDO", closedAt: { gte: curStart, lt: curEnd } },
    }),
    prisma.sale.count({ where: { ...where, createdAt: { gte: curStart, lt: curEnd } } }),
  ]);

  const revenue = curWon._sum.amount ?? 0;
  const prevRevenue = prevWon._sum.amount ?? 0;
  const dealsWon = curWon._count;
  const closedTotal = dealsWon + curLost;
  const conversionRate = closedTotal > 0 ? dealsWon / closedTotal : 0;
  const avgTicket = dealsWon > 0 ? revenue / dealsWon : 0;

  return {
    revenue,
    revenueGrowth: growth(revenue, prevRevenue),
    dealsWon,
    dealsWonGrowth: growth(dealsWon, prevWon._count),
    conversionRate,
    avgTicket,
    openOpportunities: curOpen,
    newLeadsThisMonth: allCurrentMonth,
  };
}

const FUNNEL_STAGES = ["LEAD", "CONTATO", "PROPOSTA", "NEGOCIACAO", "GANHO", "PERDIDO"] as const;

export async function getFunnel(scope: Scope) {
  const where = saleScopeWhere(scope);
  const { start } = monthRange();
  const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);

  const grouped = await prisma.sale.groupBy({
    by: ["stage"],
    where: { ...where, createdAt: { gte: ninetyDaysAgo } },
    _count: true,
  });

  const map = new Map(grouped.map((g) => [g.stage, g._count]));
  void start;

  return FUNNEL_STAGES.map((stage) => ({ stage, count: map.get(stage) ?? 0 }));
}

export async function getDailyEvolution(scope: Scope, days = 14) {
  const where = saleScopeWhere(scope);
  const since = new Date();
  since.setDate(since.getDate() - (days - 1));
  since.setHours(0, 0, 0, 0);

  const sales = await prisma.sale.findMany({
    where: { ...where, stage: "GANHO", closedAt: { gte: since } },
    select: { amount: true, closedAt: true },
  });

  const buckets = new Map<string, number>();
  for (let i = 0; i < days; i++) {
    const d = new Date(since);
    d.setDate(d.getDate() + i);
    buckets.set(d.toISOString().slice(0, 10), 0);
  }
  for (const sale of sales) {
    if (!sale.closedAt) continue;
    const key = sale.closedAt.toISOString().slice(0, 10);
    if (buckets.has(key)) buckets.set(key, (buckets.get(key) ?? 0) + sale.amount);
  }

  return Array.from(buckets.entries()).map(([date, value]) => ({
    label: new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" }).format(new Date(date)),
    value,
  }));
}

export async function getMonthlyEvolution(scope: Scope, months = 6) {
  const where = saleScopeWhere(scope);
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - (months - 1), 1);

  const sales = await prisma.sale.findMany({
    where: { ...where, stage: "GANHO", closedAt: { gte: start } },
    select: { amount: true, closedAt: true },
  });

  const buckets = new Map<string, number>();
  for (let i = 0; i < months; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - (months - 1) + i, 1);
    buckets.set(`${d.getFullYear()}-${d.getMonth()}`, 0);
  }
  for (const sale of sales) {
    if (!sale.closedAt) continue;
    const key = `${sale.closedAt.getFullYear()}-${sale.closedAt.getMonth()}`;
    if (buckets.has(key)) buckets.set(key, (buckets.get(key) ?? 0) + sale.amount);
  }

  return Array.from(buckets.entries()).map(([key, value]) => {
    const [year, month] = key.split("-").map(Number);
    return {
      label: new Intl.DateTimeFormat("pt-BR", { month: "short" }).format(new Date(year, month, 1)),
      value,
    };
  });
}

export interface RankingEntry {
  userId: string;
  name: string;
  avatarUrl: string | null;
  position: number;
  teamName: string | null;
  revenue: number;
  dealsWon: number;
}

function rangeForPeriod(period: "MONTH" | "QUARTER" | "YEAR") {
  const now = new Date();
  if (period === "MONTH") return monthRange(now);
  if (period === "QUARTER") {
    const quarter = Math.floor(now.getMonth() / 3);
    return { start: new Date(now.getFullYear(), quarter * 3, 1), end: new Date(now.getFullYear(), quarter * 3 + 3, 1) };
  }
  return { start: new Date(now.getFullYear(), 0, 1), end: new Date(now.getFullYear() + 1, 0, 1) };
}

export async function getRanking(
  scope: Scope,
  limit = 10,
  period: "MONTH" | "QUARTER" | "YEAR" = "MONTH",
): Promise<RankingEntry[]> {
  const where = userScopeWhere(scope);
  const { start, end } = rangeForPeriod(period);

  const users = await prisma.user.findMany({
    where: { ...where, status: "ACTIVE" },
    select: {
      id: true,
      name: true,
      avatarUrl: true,
      team: { select: { name: true } },
      sales: {
        where: { stage: "GANHO", closedAt: { gte: start, lt: end } },
        select: { amount: true },
      },
    },
  });

  const ranked = users
    .map((user) => ({
      userId: user.id,
      name: user.name,
      avatarUrl: user.avatarUrl,
      teamName: user.team?.name ?? null,
      revenue: user.sales.reduce((acc, s) => acc + s.amount, 0),
      dealsWon: user.sales.length,
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit)
    .map((entry, index) => ({ ...entry, position: index + 1 }));

  return ranked;
}

export async function getGoalProgress(scope: Scope) {
  const now = new Date();
  const where = saleScopeWhere(scope);
  const { start, end } = monthRange();

  const goalWhere = scope.level === "TEAM" ? { teamId: scope.teamId } : scope.level === "USER" ? { userId: scope.userId } : {};

  const [goal, achieved] = await Promise.all([
    prisma.goal.findFirst({
      where: { period: "MONTHLY", year: now.getFullYear(), month: now.getMonth() + 1, ...goalWhere },
    }),
    prisma.sale.aggregate({
      where: { ...where, stage: "GANHO", closedAt: { gte: start, lt: end } },
      _sum: { amount: true },
    }),
  ]);

  const target = goal?.targetAmount ?? 0;
  const achievedAmount = achieved._sum.amount ?? 0;
  const percent = target > 0 ? Math.min(achievedAmount / target, 1.5) : 0;

  return { target, achieved: achievedAmount, percent, goalId: goal?.id ?? null };
}
