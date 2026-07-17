"use client";

import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export interface SalesSummaryPoint {
  label: string;
  quotes: number;
  sales: number;
}

export function SalesSummaryChart({ data }: { data: SalesSummaryPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <ComposedChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="4 8" />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }}
        />
        <YAxis tickLine={false} axisLine={false} width={30} tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} />
        <Tooltip
          cursor={{ fill: "var(--color-border)" }}
          contentStyle={{
            background: "var(--color-popover)",
            border: "1px solid var(--color-border)",
            borderRadius: 10,
            fontSize: 12,
          }}
          formatter={(value, name) => [value, name === "quotes" ? "Cotações" : "Vendas"]}
        />
        <Bar dataKey="quotes" fill="var(--color-chart-1)" radius={[4, 4, 0, 0]} barSize={20} />
        <Line type="monotone" dataKey="sales" stroke="var(--color-chart-3)" strokeWidth={2} dot={{ r: 3 }} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
