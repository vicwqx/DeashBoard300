"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RankingList } from "@/components/dashboard/ranking-list";
import type { RankingEntry } from "@/lib/data/dashboard";

export function RankingPageView({
  title,
  description,
  month,
  quarter,
  year,
  highlightUserId,
}: {
  title: string;
  description: string;
  month: RankingEntry[];
  quarter: RankingEntry[];
  year: RankingEntry[];
  highlightUserId?: string;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Classificação por período</CardTitle>
          <CardDescription>Vendedores ordenados por receita de negócios ganhos.</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="month">
            <TabsList>
              <TabsTrigger value="month">Este mês</TabsTrigger>
              <TabsTrigger value="quarter">Este trimestre</TabsTrigger>
              <TabsTrigger value="year">Este ano</TabsTrigger>
            </TabsList>
            <TabsContent value="month" className="pt-2">
              <RankingList entries={month} highlightUserId={highlightUserId} />
            </TabsContent>
            <TabsContent value="quarter" className="pt-2">
              <RankingList entries={quarter} highlightUserId={highlightUserId} />
            </TabsContent>
            <TabsContent value="year" className="pt-2">
              <RankingList entries={year} highlightUserId={highlightUserId} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
