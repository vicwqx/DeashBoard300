"use client";

import { motion } from "framer-motion";
import { Crown } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn, formatCurrency, initials } from "@/lib/utils";
import type { RankingEntry } from "@/lib/data/dashboard";

const MEDAL_STYLES: Record<number, string> = {
  1: "bg-gradient-to-br from-amber-300 to-amber-600 text-amber-950",
  2: "bg-gradient-to-br from-slate-300 to-slate-500 text-slate-950",
  3: "bg-gradient-to-br from-orange-300 to-orange-600 text-orange-950",
};

export function RankingList({ entries, highlightUserId }: { entries: RankingEntry[]; highlightUserId?: string }) {
  if (entries.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">Nenhum dado de vendas neste período.</p>;
  }

  return (
    <ul className="flex flex-col gap-1">
      {entries.map((entry, i) => (
        <motion.li
          key={entry.userId}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: i * 0.04 }}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors",
            entry.userId === highlightUserId ? "bg-primary/10 ring-1 ring-primary/30" : "hover:bg-white/[0.03]",
          )}
        >
          <span
            className={cn(
              "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
              MEDAL_STYLES[entry.position] ?? "bg-white/8 text-muted-foreground",
            )}
          >
            {entry.position <= 3 ? <Crown className="size-3.5" /> : entry.position}
          </span>
          <Avatar className="size-8">
            {entry.avatarUrl && <AvatarImage src={entry.avatarUrl} alt={entry.name} />}
            <AvatarFallback>{initials(entry.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{entry.name}</p>
            <p className="truncate text-xs text-muted-foreground">{entry.teamName ?? "—"}</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold">{formatCurrency(entry.revenue)}</p>
            <p className="text-xs text-muted-foreground">{entry.dealsWon} vendas</p>
          </div>
        </motion.li>
      ))}
    </ul>
  );
}
