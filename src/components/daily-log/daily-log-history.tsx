import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/utils";

export interface DailyLogRow {
  id: string;
  date: string;
  quotesCount: number;
  salesCount: number;
  activationsCount: number;
  notes: string | null;
  sellerName?: string;
}

export function DailyLogHistory({ logs, showSeller = false }: { logs: DailyLogRow[]; showSeller?: boolean }) {
  return (
    <Card className="py-0">
      <Table>
        <TableHeader>
          <TableRow>
            {showSeller && <TableHead>Vendedor</TableHead>}
            <TableHead>Data</TableHead>
            <TableHead>Cotações</TableHead>
            <TableHead>Vendas</TableHead>
            <TableHead>Ativações</TableHead>
            <TableHead>Observações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {logs.map((log) => (
            <TableRow key={log.id}>
              {showSeller && <TableCell className="text-sm">{log.sellerName}</TableCell>}
              <TableCell className="text-sm">{formatDate(log.date)}</TableCell>
              <TableCell className="text-sm font-medium">{log.quotesCount}</TableCell>
              <TableCell className="text-sm font-medium">{log.salesCount}</TableCell>
              <TableCell className="text-sm font-medium">{log.activationsCount}</TableCell>
              <TableCell className="max-w-xs truncate text-sm text-muted-foreground">{log.notes ?? "—"}</TableCell>
            </TableRow>
          ))}
          {logs.length === 0 && (
            <TableRow>
              <TableCell colSpan={showSeller ? 6 : 5} className="py-10 text-center text-sm text-muted-foreground">
                Nenhum lançamento registrado ainda.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Card>
  );
}
