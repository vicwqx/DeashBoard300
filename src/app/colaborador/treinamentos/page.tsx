import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { TrainingsView, type TrainingRow } from "@/components/colaborador/trainings-view";

export default async function ColaboradorTrainingsPage() {
  const session = await requireRole(["COLABORADOR", "ADMIN"]);

  const trainings = await prisma.training.findMany({
    orderBy: { createdAt: "desc" },
    include: { progress: { where: { userId: session.user.id } } },
  });

  const rows: TrainingRow[] = trainings.map((t) => ({
    id: t.id,
    title: t.title,
    description: t.description,
    url: t.url,
    completed: t.progress[0]?.completed ?? false,
  }));

  return <TrainingsView trainings={rows} />;
}
