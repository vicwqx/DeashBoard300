import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";

export interface SaleItem {
  id: string;
  clientName: string;
  product: string;
  amount: number;
  stage: string;
  createdAt: string;
}

const STAGE_LABELS: Record<string, string> = {
  LEAD: "Lead",
  CONTATO: "Contato",
  PROPOSTA: "Proposta",
  NEGOCIACAO: "Negociação",
  GANHO: "Ganho",
  PERDIDO: "Perdido",
};

const STAGE_VARIANT: Record<string, "secondary" | "warning" | "success" | "destructive" | "outline"> = {
  LEAD: "secondary",
  CONTATO: "outline",
  PROPOSTA: "warning",
  NEGOCIACAO: "warning",
  GANHO: "success",
  PERDIDO: "destructive",
};

export function RecentSalesList({ sales }: { sales: SaleItem[] }) {
  if (sales.length === 0) {
    return <p className="py-6 text-center text-sm text-muted-foreground">Nenhuma venda registrada ainda.</p>;
  }

  return (
    <ul className="flex flex-col divide-y divide-border">
      {sales.map((sale) => (
        <li key={sale.id} className="flex items-center justify-between gap-3 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{sale.clientName}</p>
            <p className="truncate text-xs text-muted-foreground">
              {sale.product} · {formatDate(sale.createdAt)}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="text-sm font-semibold">{formatCurrency(sale.amount)}</span>
            <Badge variant={STAGE_VARIANT[sale.stage] ?? "outline"}>{STAGE_LABELS[sale.stage] ?? sale.stage}</Badge>
          </div>
        </li>
      ))}
    </ul>
  );
}
