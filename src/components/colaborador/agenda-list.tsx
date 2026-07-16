import { CalendarDays } from "lucide-react";

import { formatDateTime } from "@/lib/utils";

export interface AgendaItem {
  id: string;
  title: string;
  description: string | null;
  date: string;
}

export function AgendaList({ items }: { items: AgendaItem[] }) {
  if (items.length === 0) {
    return <p className="py-6 text-center text-sm text-muted-foreground">Nenhum compromisso agendado.</p>;
  }

  return (
    <ul className="flex flex-col gap-1">
      {items.map((item) => (
        <li key={item.id} className="flex items-start gap-3 rounded-lg px-2 py-2 hover:bg-white/[0.03]">
          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <CalendarDays className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{item.title}</p>
            {item.description && <p className="truncate text-xs text-muted-foreground">{item.description}</p>}
            <p className="text-xs text-muted-foreground/70">{formatDateTime(item.date)}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
