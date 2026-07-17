"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Trash2, Target, UsersRound, User as UserIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { GoalFormDialog } from "./goal-form-dialog";
import { deleteGoal } from "@/lib/actions/goal-actions";
import { cn, formatCurrency, formatPercent } from "@/lib/utils";
import type { GoalWithProgress } from "@/lib/data/goals";

const PERIOD_LABELS: Record<string, string> = { MONTHLY: "Mensal", QUARTERLY: "Trimestral", YEARLY: "Anual" };

function periodLabel(goal: GoalWithProgress) {
  if (goal.period === "MONTHLY" && goal.month) {
    return `${new Intl.DateTimeFormat("pt-BR", { month: "long" }).format(new Date(goal.year, goal.month - 1))}/${goal.year}`;
  }
  if (goal.period === "QUARTERLY" && goal.quarter) {
    return `${goal.quarter}º Trimestre/${goal.year}`;
  }
  return `Ano de ${goal.year}`;
}

export function GoalsView({
  goals,
  users,
  teams,
  canManage,
}: {
  goals: GoalWithProgress[];
  users: { id: string; name: string }[];
  teams: { id: string; name: string }[];
  canManage: boolean;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Metas</h1>
          <p className="text-sm text-muted-foreground">Acompanhe metas mensais, trimestrais e anuais.</p>
        </div>
        {canManage && <GoalFormDialog users={users} teams={teams} />}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {goals.map((goal, index) => {
          const isAhead = goal.percent >= 1;
          return (
            <motion.div
              key={goal.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.03 }}
            >
              <Card>
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        {goal.teamId ? <UsersRound className="size-4" /> : <UserIcon className="size-4" />}
                      </span>
                      <div>
                        <p className="text-sm font-medium">{goal.teamName ?? goal.userName ?? "—"}</p>
                        <p className="text-xs text-muted-foreground">{periodLabel(goal)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Badge variant="outline">{PERIOD_LABELS[goal.period]}</Badge>
                      {canManage && (
                        <Button
                          size="icon"
                          variant="ghost"
                          disabled={isPending}
                          onClick={() => {
                            if (confirm("Remover esta meta?")) {
                              startTransition(async () => {
                                await deleteGoal(goal.id);
                                toast.success("Meta removida.");
                              });
                            }
                          }}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>

                  <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.6 }} className="origin-left">
                    <Progress value={Math.min(goal.percent, 1) * 100} />
                  </motion.div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      <span className="font-medium text-foreground">{formatCurrency(goal.achieved)}</span> de{" "}
                      {formatCurrency(goal.targetAmount)}
                    </span>
                    <span className={cn("font-semibold", isAhead ? "text-success" : "text-foreground")}>
                      {formatPercent(goal.percent)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
        {goals.length === 0 && (
          <div className="col-span-full flex flex-col items-center gap-2 py-16 text-center text-sm text-muted-foreground">
            <Target className="size-8 opacity-40" />
            Nenhuma meta cadastrada ainda.
          </div>
        )}
      </div>
    </div>
  );
}
