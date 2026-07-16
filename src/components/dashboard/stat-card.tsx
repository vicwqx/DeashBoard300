"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { cn, formatPercent } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon,
  growth,
  index = 0,
}: {
  label: string;
  value: string;
  icon: ReactNode;
  growth?: number;
  index?: number;
}) {
  const isPositive = (growth ?? 0) >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.05, ease: "easeOut" }}
    >
      <Card className="gap-3">
        <CardContent className="flex items-start justify-between">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">{label}</span>
            <span className="text-2xl font-semibold tracking-tight">{value}</span>
            {growth !== undefined && (
              <span
                className={cn(
                  "inline-flex w-fit items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-medium",
                  isPositive ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive",
                )}
              >
                {isPositive ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
                {formatPercent(Math.abs(growth ?? 0))}
              </span>
            )}
          </div>
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary [&_svg]:size-4.5">
            {icon}
          </span>
        </CardContent>
      </Card>
    </motion.div>
  );
}
