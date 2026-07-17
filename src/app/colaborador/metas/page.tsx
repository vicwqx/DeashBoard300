import { getGoalsWithProgress } from "@/lib/data/goals";
import { GoalsView } from "@/components/goals/goals-view";
import { requireRole } from "@/lib/session";

export default async function ColaboradorGoalsPage() {
  const session = await requireRole(["COLABORADOR", "ADMIN"]);
  const goals = await getGoalsWithProgress({ userId: session.user.id });

  return <GoalsView goals={goals} users={[]} teams={[]} canManage={false} />;
}
