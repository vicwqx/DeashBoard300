import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/auth";
import { fetchLeadReportRows, rowsToCsv, rowsToPdf, rowsToXlsx } from "@/lib/reports/leads-report";
import type { Prisma } from "@/generated/prisma/client";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "GESTOR")) {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") ?? "csv";
  const from = searchParams.get("from") ?? undefined;
  const to = searchParams.get("to") ?? undefined;
  const userId = searchParams.get("userId") ?? undefined;
  const teamId = searchParams.get("teamId") ?? undefined;
  const stage = searchParams.get("stage") ?? undefined;

  const baseWhere: Prisma.LeadWhereInput = session.user.role === "GESTOR" ? { teamId: session.user.teamId ?? undefined } : {};

  const rows = await fetchLeadReportRows({ from, to, userId, teamId, stage }, baseWhere);

  if (format === "xlsx") {
    const buffer = await rowsToXlsx(rows);
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": 'attachment; filename="relatorio-leads.xlsx"',
      },
    });
  }

  if (format === "pdf") {
    const buffer = await rowsToPdf(rows, "Relatório de Leads — Proteção Veicular");
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="relatorio-leads.pdf"',
      },
    });
  }

  const csv = rowsToCsv(rows);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="relatorio-leads.csv"',
    },
  });
}
