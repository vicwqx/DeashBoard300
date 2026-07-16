import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/utils";

export interface SalesReportFilters {
  from?: string;
  to?: string;
  userId?: string;
  teamId?: string;
  stage?: string;
}

export interface SalesReportRow {
  id: string;
  clientName: string;
  product: string;
  amount: number;
  stage: string;
  sellerName: string;
  teamName: string;
  createdAt: Date;
  closedAt: Date | null;
}

export async function fetchSalesReportRows(
  filters: SalesReportFilters,
  baseWhere: Prisma.SaleWhereInput,
): Promise<SalesReportRow[]> {
  const where: Prisma.SaleWhereInput = { ...baseWhere };

  if (filters.from || filters.to) {
    where.createdAt = {
      ...(filters.from ? { gte: new Date(filters.from) } : {}),
      ...(filters.to ? { lte: new Date(`${filters.to}T23:59:59`) } : {}),
    };
  }
  if (filters.userId) where.userId = filters.userId;
  if (filters.teamId) where.teamId = filters.teamId;
  if (filters.stage) where.stage = filters.stage as Prisma.EnumFunnelStageFilter["equals"];

  const sales = await prisma.sale.findMany({
    where,
    include: { user: { select: { name: true } }, team: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 5000,
  });

  return sales.map((sale) => ({
    id: sale.id,
    clientName: sale.clientName,
    product: sale.product,
    amount: sale.amount,
    stage: sale.stage,
    sellerName: sale.user.name,
    teamName: sale.team?.name ?? "—",
    createdAt: sale.createdAt,
    closedAt: sale.closedAt,
  }));
}

export function rowsToCsv(rows: SalesReportRow[]): string {
  const header = ["Cliente", "Produto", "Valor", "Etapa", "Vendedor", "Equipe", "Criado em", "Fechado em"];
  const escape = (value: string) => `"${value.replace(/"/g, '""')}"`;

  const lines = rows.map((row) =>
    [
      escape(row.clientName),
      escape(row.product),
      row.amount.toFixed(2),
      escape(row.stage),
      escape(row.sellerName),
      escape(row.teamName),
      formatDate(row.createdAt),
      row.closedAt ? formatDate(row.closedAt) : "",
    ].join(","),
  );

  return [header.join(","), ...lines].join("\n");
}

export async function rowsToXlsx(rows: SalesReportRow[]): Promise<Buffer> {
  const { default: ExcelJS } = await import("exceljs");
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Vendas");

  sheet.columns = [
    { header: "Cliente", key: "clientName", width: 28 },
    { header: "Produto", key: "product", width: 22 },
    { header: "Valor", key: "amount", width: 14 },
    { header: "Etapa", key: "stage", width: 14 },
    { header: "Vendedor", key: "sellerName", width: 22 },
    { header: "Equipe", key: "teamName", width: 18 },
    { header: "Criado em", key: "createdAt", width: 14 },
    { header: "Fechado em", key: "closedAt", width: 14 },
  ];
  sheet.getRow(1).font = { bold: true };

  for (const row of rows) {
    sheet.addRow({
      clientName: row.clientName,
      product: row.product,
      amount: row.amount,
      stage: row.stage,
      sellerName: row.sellerName,
      teamName: row.teamName,
      createdAt: formatDate(row.createdAt),
      closedAt: row.closedAt ? formatDate(row.closedAt) : "",
    });
  }
  sheet.getColumn("amount").numFmt = '"R$"#,##0.00';

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}

export async function rowsToPdf(rows: SalesReportRow[], title: string): Promise<Buffer> {
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;

  const doc = new jsPDF({ orientation: "landscape" });
  doc.setFontSize(14);
  doc.text(title, 14, 16);
  doc.setFontSize(9);
  doc.text(`Gerado em ${formatDate(new Date())}`, 14, 22);

  autoTable(doc, {
    startY: 28,
    head: [["Cliente", "Produto", "Valor", "Etapa", "Vendedor", "Equipe", "Criado em"]],
    body: rows.map((row) => [
      row.clientName,
      row.product,
      formatCurrency(row.amount),
      row.stage,
      row.sellerName,
      row.teamName,
      formatDate(row.createdAt),
    ]),
    styles: { fontSize: 8 },
    headStyles: { fillColor: [99, 91, 255] },
  });

  const arrayBuffer = doc.output("arraybuffer");
  return Buffer.from(arrayBuffer);
}
