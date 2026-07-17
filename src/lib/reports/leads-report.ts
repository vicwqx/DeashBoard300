import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { LEAD_STAGE_LABELS } from "@/lib/lead-stages";
import { formatCurrency, formatDate } from "@/lib/utils";

export interface LeadReportFilters {
  from?: string;
  to?: string;
  userId?: string;
  teamId?: string;
  stage?: string;
}

export interface LeadReportRow {
  id: string;
  clientName: string;
  vehicleModel: string;
  plate: string;
  amount: number;
  stage: string;
  lost: boolean;
  sellerName: string;
  teamName: string;
  createdAt: Date;
  closedAt: Date | null;
}

export async function fetchLeadReportRows(
  filters: LeadReportFilters,
  baseWhere: Prisma.LeadWhereInput,
): Promise<LeadReportRow[]> {
  const where: Prisma.LeadWhereInput = { ...baseWhere };

  if (filters.from || filters.to) {
    where.createdAt = {
      ...(filters.from ? { gte: new Date(filters.from) } : {}),
      ...(filters.to ? { lte: new Date(`${filters.to}T23:59:59`) } : {}),
    };
  }
  if (filters.userId) where.userId = filters.userId;
  if (filters.teamId) where.teamId = filters.teamId;
  if (filters.stage) where.stage = filters.stage as Prisma.EnumLeadStageFilter["equals"];

  const leads = await prisma.lead.findMany({
    where,
    include: { user: { select: { name: true } }, team: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 5000,
  });

  return leads.map((lead) => ({
    id: lead.id,
    clientName: lead.clientName,
    vehicleModel: lead.vehicleModel,
    plate: lead.plate ?? "",
    amount: lead.amount,
    stage: lead.stage,
    lost: lead.lost,
    sellerName: lead.user.name,
    teamName: lead.team?.name ?? "—",
    createdAt: lead.createdAt,
    closedAt: lead.closedAt,
  }));
}

function stageLabel(row: LeadReportRow) {
  if (row.lost) return "Perdido";
  return LEAD_STAGE_LABELS[row.stage] ?? row.stage;
}

export function rowsToCsv(rows: LeadReportRow[]): string {
  const header = ["Cliente", "Veículo", "Placa", "Valor", "Etapa", "Vendedor", "Equipe", "Criado em", "Fechado em"];
  const escape = (value: string) => `"${value.replace(/"/g, '""')}"`;

  const lines = rows.map((row) =>
    [
      escape(row.clientName),
      escape(row.vehicleModel),
      escape(row.plate),
      row.amount.toFixed(2),
      escape(stageLabel(row)),
      escape(row.sellerName),
      escape(row.teamName),
      formatDate(row.createdAt),
      row.closedAt ? formatDate(row.closedAt) : "",
    ].join(","),
  );

  return [header.join(","), ...lines].join("\n");
}

export async function rowsToXlsx(rows: LeadReportRow[]): Promise<Buffer> {
  const { default: ExcelJS } = await import("exceljs");
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Leads");

  sheet.columns = [
    { header: "Cliente", key: "clientName", width: 28 },
    { header: "Veículo", key: "vehicleModel", width: 26 },
    { header: "Placa", key: "plate", width: 12 },
    { header: "Valor", key: "amount", width: 14 },
    { header: "Etapa", key: "stage", width: 16 },
    { header: "Vendedor", key: "sellerName", width: 22 },
    { header: "Equipe", key: "teamName", width: 18 },
    { header: "Criado em", key: "createdAt", width: 14 },
    { header: "Fechado em", key: "closedAt", width: 14 },
  ];
  sheet.getRow(1).font = { bold: true };

  for (const row of rows) {
    sheet.addRow({
      clientName: row.clientName,
      vehicleModel: row.vehicleModel,
      plate: row.plate,
      amount: row.amount,
      stage: stageLabel(row),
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

export async function rowsToPdf(rows: LeadReportRow[], title: string): Promise<Buffer> {
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;

  const doc = new jsPDF({ orientation: "landscape" });
  doc.setFontSize(14);
  doc.text(title, 14, 16);
  doc.setFontSize(9);
  doc.text(`Gerado em ${formatDate(new Date())}`, 14, 22);

  autoTable(doc, {
    startY: 28,
    head: [["Cliente", "Veículo", "Placa", "Valor", "Etapa", "Vendedor", "Equipe", "Criado em"]],
    body: rows.map((row) => [
      row.clientName,
      row.vehicleModel,
      row.plate,
      formatCurrency(row.amount),
      stageLabel(row),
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
