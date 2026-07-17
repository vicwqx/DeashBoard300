"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StageSelect } from "./stage-select";
import { deleteSale } from "@/lib/actions/sale-actions";
import { formatCurrency, formatDate } from "@/lib/utils";

export interface SaleRow {
  id: string;
  clientName: string;
  product: string;
  amount: number;
  stage: string;
  createdAt: string;
  closedAt: string | null;
  sellerName?: string;
}

export function SalesTable({ sales, showSeller = false, canDelete = true }: { sales: SaleRow[]; showSeller?: boolean; canDelete?: boolean }) {
  const [isPending, startTransition] = useTransition();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          {showSeller && <TableHead>Vendedor</TableHead>}
          <TableHead>Cliente</TableHead>
          <TableHead>Produto</TableHead>
          <TableHead>Valor</TableHead>
          <TableHead>Etapa</TableHead>
          <TableHead>Criado em</TableHead>
          <TableHead>Fechado em</TableHead>
          {canDelete && <TableHead className="text-right">Ações</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {sales.map((sale) => (
          <TableRow key={sale.id}>
            {showSeller && <TableCell className="text-sm">{sale.sellerName}</TableCell>}
            <TableCell className="text-sm font-medium">{sale.clientName}</TableCell>
            <TableCell className="text-sm text-muted-foreground">{sale.product}</TableCell>
            <TableCell className="text-sm font-medium">{formatCurrency(sale.amount)}</TableCell>
            <TableCell>
              <StageSelect saleId={sale.id} stage={sale.stage} />
            </TableCell>
            <TableCell className="text-sm text-muted-foreground">{formatDate(sale.createdAt)}</TableCell>
            <TableCell className="text-sm text-muted-foreground">{sale.closedAt ? formatDate(sale.closedAt) : "—"}</TableCell>
            {canDelete && (
              <TableCell className="text-right">
                <Button
                  size="icon"
                  variant="ghost"
                  disabled={isPending}
                  onClick={() => {
                    if (confirm(`Remover a venda de ${sale.clientName}?`)) {
                      startTransition(async () => {
                        await deleteSale(sale.id);
                        toast.success("Venda removida.");
                      });
                    }
                  }}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </TableCell>
            )}
          </TableRow>
        ))}
        {sales.length === 0 && (
          <TableRow>
            <TableCell colSpan={showSeller ? 8 : 7} className="py-10 text-center text-sm text-muted-foreground">
              Nenhuma venda registrada ainda.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
