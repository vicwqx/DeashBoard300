import { Trophy, Target, Zap, Award } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { formatDate } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = { trophy: Trophy, target: Target, zap: Zap };

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  achievedAt: string;
}

export function AchievementsList({ items }: { items: AchievementItem[] }) {
  if (items.length === 0) {
    return <p className="py-6 text-center text-sm text-muted-foreground">Nenhuma conquista ainda. Continue vendendo!</p>;
  }

  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {items.map((item) => {
        const Icon = ICONS[item.icon] ?? Award;
        return (
          <li key={item.id} className="flex items-start gap-3 rounded-lg bg-white/[0.03] px-3 py-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-amber-600 text-amber-950">
              <Icon className="size-4.5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{item.title}</p>
              <p className="text-xs text-muted-foreground">{item.description}</p>
              <p className="mt-0.5 text-xs text-muted-foreground/70">{formatDate(item.achievedAt)}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
