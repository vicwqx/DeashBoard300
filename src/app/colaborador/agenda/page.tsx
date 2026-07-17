import { CalendarDays } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AgendaList } from "@/components/colaborador/agenda-list";
import { requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export default async function ColaboradorAgendaPage() {
  const session = await requireRole(["COLABORADOR", "ADMIN"]);
  const me = await prisma.user.findUnique({ where: { id: session.user.id }, select: { teamId: true } });

  const events = await prisma.agendaEvent.findMany({
    where: { OR: [{ userId: session.user.id }, { teamId: me?.teamId ?? undefined }] },
    orderBy: { date: "asc" },
  });

  const now = new Date();
  const upcoming = events.filter((e) => e.date >= now);
  const past = events.filter((e) => e.date < now).reverse();

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
          <CalendarDays className="size-5 text-primary" /> Agenda
        </h1>
        <p className="text-sm text-muted-foreground">Seus compromissos e reuniões de equipe.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Próximos compromissos</CardTitle>
            <CardDescription>{upcoming.length} evento(s) agendado(s).</CardDescription>
          </CardHeader>
          <CardContent>
            <AgendaList
              items={upcoming.map((e) => ({ id: e.id, title: e.title, description: e.description, date: e.date.toISOString() }))}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Histórico</CardTitle>
            <CardDescription>Eventos anteriores.</CardDescription>
          </CardHeader>
          <CardContent>
            <AgendaList
              items={past.slice(0, 10).map((e) => ({ id: e.id, title: e.title, description: e.description, date: e.date.toISOString() }))}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
