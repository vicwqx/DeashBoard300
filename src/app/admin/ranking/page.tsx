import { getRanking } from "@/lib/data/dashboard";
import { RankingPageView } from "@/components/ranking/ranking-page-view";

export default async function AdminRankingPage() {
  const scope = { level: "GLOBAL" as const };
  const [month, quarter, year] = await Promise.all([
    getRanking(scope, 20, "MONTH"),
    getRanking(scope, 20, "QUARTER"),
    getRanking(scope, 20, "YEAR"),
  ]);

  return (
    <RankingPageView
      title="Ranking geral"
      description="Classificação de todos os vendedores da empresa."
      month={month}
      quarter={quarter}
      year={year}
    />
  );
}
