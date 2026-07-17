import { getRanking } from "@/lib/data/dashboard";
import { RankingPageView } from "@/components/ranking/ranking-page-view";
import { requireRole } from "@/lib/session";

export default async function GestorRankingPage() {
  const session = await requireRole(["GESTOR", "ADMIN"]);
  const teamId = session.user.teamId;
  const scope = teamId ? ({ level: "TEAM" as const, teamId }) : ({ level: "GLOBAL" as const });

  const [month, quarter, year] = await Promise.all([
    getRanking(scope, 20, "MONTH"),
    getRanking(scope, 20, "QUARTER"),
    getRanking(scope, 20, "YEAR"),
  ]);

  return (
    <RankingPageView
      title="Ranking da Equipe"
      description="Classificação dos vendedores da sua equipe."
      month={month}
      quarter={quarter}
      year={year}
    />
  );
}
