"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { CheckCircle2, Circle, GraduationCap, ExternalLink } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { toggleTrainingProgress } from "@/lib/actions/training-actions";

export interface TrainingRow {
  id: string;
  title: string;
  description: string;
  url: string | null;
  completed: boolean;
}

export function TrainingsView({ trainings }: { trainings: TrainingRow[] }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
          <GraduationCap className="size-5 text-primary" /> Treinamentos
        </h1>
        <p className="text-sm text-muted-foreground">Desenvolva suas habilidades comerciais.</p>
      </div>

      <div className="flex flex-col gap-3">
        {trainings.map((training) => (
          <Card key={training.id}>
            <CardContent className="flex items-start gap-4">
              <button
                disabled={isPending}
                onClick={() =>
                  startTransition(async () => {
                    await toggleTrainingProgress(training.id);
                    toast.success(training.completed ? "Marcado como pendente." : "Treinamento concluído!");
                  })
                }
                className="mt-0.5 shrink-0 text-primary disabled:opacity-50"
              >
                {training.completed ? <CheckCircle2 className="size-6" /> : <Circle className="size-6" />}
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold">{training.title}</h3>
                  <Badge variant={training.completed ? "success" : "outline"}>
                    {training.completed ? "Concluído" : "Pendente"}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{training.description}</p>
                {training.url && (
                  <a
                    href={training.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs text-primary hover:underline"
                  >
                    Acessar material <ExternalLink className="size-3" />
                  </a>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
        {trainings.length === 0 && (
          <p className="py-16 text-center text-sm text-muted-foreground">Nenhum treinamento disponível no momento.</p>
        )}
      </div>
    </div>
  );
}
