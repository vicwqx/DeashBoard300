"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { NotebookPen } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { upsertDailyLog } from "@/lib/actions/daily-log-actions";
import { todayISO } from "@/lib/date";

export function DailyLogForm({
  existing,
}: {
  existing?: { date: string; quotesCount: number; salesCount: number; activationsCount: number; notes: string | null };
}) {
  const [state, formAction, isPending] = useActionState(upsertDailyLog, undefined);

  useEffect(() => {
    if (state?.success) toast.success(state.message);
    else if (state?.success === false) toast.error(state.message);
  }, [state]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <NotebookPen className="size-4 text-primary" /> Lançamento do dia
        </CardTitle>
        <CardDescription>Registre suas cotações, vendas e ativações do dia.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="date">Data</Label>
              <Input id="date" name="date" type="date" defaultValue={existing?.date ?? todayISO()} required />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="quotesCount">Cotações</Label>
              <Input id="quotesCount" name="quotesCount" type="number" min={0} defaultValue={existing?.quotesCount ?? 0} required />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="salesCount">Vendas</Label>
              <Input id="salesCount" name="salesCount" type="number" min={0} defaultValue={existing?.salesCount ?? 0} required />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="activationsCount">Ativações</Label>
              <Input
                id="activationsCount"
                name="activationsCount"
                type="number"
                min={0}
                defaultValue={existing?.activationsCount ?? 0}
                required
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="notes">Observações (opcional)</Label>
            <Textarea id="notes" name="notes" rows={2} defaultValue={existing?.notes ?? ""} />
          </div>
          <Button type="submit" disabled={isPending} className="w-fit">
            {isPending ? "Salvando..." : "Salvar lançamento"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
