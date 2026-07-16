"use client";

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const STAGE_LABELS: Record<string, string> = {
  LEAD: "Lead",
  CONTATO: "Contato",
  PROPOSTA: "Proposta",
  NEGOCIACAO: "Negociação",
  GANHO: "Ganho",
  PERDIDO: "Perdido",
};

const STAGE_COLORS: Record<string, string> = {
  LEAD: "var(--color-chart-2)",
  CONTATO: "var(--color-chart-2)",
  PROPOSTA: "var(--color-chart-4)",
  NEGOCIACAO: "var(--color-chart-4)",
  GANHO: "var(--color-chart-3)",
  PERDIDO: "var(--color-chart-5)",
};

export function FunnelChart({ data }: { data: { stage: string; count: number }[] }) {
  const chartData = data.map((d) => ({ ...d, label: STAGE_LABELS[d.stage] ?? d.stage }));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 20, left: 0, bottom: 0 }}>
        <CartesianGrid horizontal={false} stroke="var(--color-border)" strokeDasharray="4 8" />
        <XAxis type="number" tickLine={false} axisLine={false} tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} />
        <YAxis
          type="category"
          dataKey="label"
          tickLine={false}
          axisLine={false}
          width={90}
          tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }}
        />
        <Tooltip
          cursor={{ fill: "var(--color-border)" }}
          contentStyle={{
            background: "var(--color-popover)",
            border: "1px solid var(--color-border)",
            borderRadius: 10,
            fontSize: 12,
          }}
          formatter={(value) => [`${value} negócios`, ""]}
        />
        <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={18}>
          {chartData.map((entry) => (
            <Cell key={entry.stage} fill={STAGE_COLORS[entry.stage]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
