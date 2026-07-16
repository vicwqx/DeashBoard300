"use client";

import { motion } from "framer-motion";
import { Target } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn, formatCurrency, formatPercent } from "@/lib/utils";

export function GoalProgressCard({
  title,
  target,
  achieved,
  percent,
}: {
  title: string;
  target: number;
  achieved: number;
  percent: number;
}) {
  const displayPercent = Math.min(percent, 1);
  const isAhead = percent >= 1;

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-sm">
          <Target className="size-4 text-primary" /> {title}
        </CardTitle>
        <span className={cn("text-sm font-semibold", isAhead ? "text-success" : "text-foreground")}>
          {formatPercent(percent)}
        </span>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.6 }} className="origin-left">
          <Progress value={displayPercent * 100} />
        </motion.div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            <span className="font-medium text-foreground">{formatCurrency(achieved)}</span> alcançado
          </span>
          <span>Meta: {formatCurrency(target)}</span>
        </div>
      </CardContent>
    </Card>
  );
}
