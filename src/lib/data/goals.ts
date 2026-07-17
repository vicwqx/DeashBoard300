import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

function periodRange(goal: { period: string; year: number; month: number | null; quarter: number | null }) {
  if (goal.period === "MONTHLY" && goal.month) {
    const start = new Date(goal.year, goal.month - 1, 1);
    const end = new Date(goal.year, goal.month, 1);
    return { start, end };
  }
  if (goal.period === "QUARTERLY" && goal.quarter) {
    const startMonth = (goal.quarter - 1) * 3;
    const start = new Date(goal.year, startMonth, 1);
    const end = new Date(goal.year, startMonth + 3, 1);
    return { start, end };
  }
  const start = new Date(goal.year, 0, 1);
  const end = new Date(goal.year + 1, 0, 1);
  return { start, end };
}

export interface GoalWithProgress {
  id: string;
  period: string;
  year: number;
  month: number | null;
  quarter: number | null;
  targetAmount: number;
  achieved: number;
  percent: number;
  userId: string | null;
  userName: string | null;
  teamId: string | null;
  teamName: string | null;
}

export async function getGoalsWithProgress(where: Prisma.GoalWhereInput): Promise<GoalWithProgress[]> {
  const goals = await prisma.goal.findMany({
    where,
    include: { user: { select: { name: true } }, team: { select: { name: true } } },
    orderBy: [{ year: "desc" }, { month: "desc" }],
  });

  const results: GoalWithProgress[] = [];
  for (const goal of goals) {
    const { start, end } = periodRange(goal);
    const agg = await prisma.lead.aggregate({
      where: {
        stage: "ATIVO",
        lost: false,
        closedAt: { gte: start, lt: end },
        ...(goal.userId ? { userId: goal.userId } : {}),
        ...(goal.teamId ? { teamId: goal.teamId } : {}),
      },
      _sum: { amount: true },
    });
    const achieved = agg._sum.amount ?? 0;
    results.push({
      id: goal.id,
      period: goal.period,
      year: goal.year,
      month: goal.month,
      quarter: goal.quarter,
      targetAmount: goal.targetAmount,
      achieved,
      percent: goal.targetAmount > 0 ? achieved / goal.targetAmount : 0,
      userId: goal.userId,
      userName: goal.user?.name ?? null,
      teamId: goal.teamId,
      teamName: goal.team?.name ?? null,
    });
  }
  return results;
}
