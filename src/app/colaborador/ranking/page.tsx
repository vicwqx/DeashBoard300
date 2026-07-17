import { getRanking } from "@/lib/data/dashboard";
import { RankingPageView } from "@/components/ranking/ranking-page-view";
import { requireRole } from "@/lib/session";

export default async function ColaboradorRankingPage() {
  const session = await requireRole(["COLABORADOR", "ADMIN"]);
  const scope = session.user.teamId ? ({ level: "TEAM" as const, teamId: session.user.teamId }) : ({ level: "GLOBAL" as const });

  const [month, quarter, year] = await Promise.all([
    getRanking(scope, 50, "MONTH"),
    getRanking(scope, 50, "QUARTER"),
    getRanking(scope, 50, "YEAR"),
  ]);

  return (
    <RankingPageView
      title="Ranking"
      description="Sua posição em relação à equipe."
      month={month}
      quarter={quarter}
      year={year}
      highlightUserId={session.user.id}
    />
  );
}
