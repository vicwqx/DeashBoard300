"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { Settings, Building2, Percent } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { updateSystemSettings } from "@/lib/actions/settings-actions";
import { ROLE_LABELS } from "@/lib/definitions";

export function SettingsView({
  companyName,
  defaultCommissionRate,
  teamCount,
  userCount,
}: {
  companyName: string;
  defaultCommissionRate: string;
  teamCount: number;
  userCount: number;
}) {
  const [state, formAction, isPending] = useActionState(updateSystemSettings, undefined);

  useEffect(() => {
    if (state?.success) toast.success(state.message);
    else if (state?.success === false) toast.error(state.message);
  }, [state]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
          <Settings className="size-5 text-primary" /> Configurações
        </h1>
        <p className="text-sm text-muted-foreground">Parâmetros gerais do sistema.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Empresa</CardTitle>
            <CardDescription>Informações e parâmetros comerciais padrão.</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={formAction} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="company_name">
                  <Building2 className="size-3.5" /> Nome da empresa
                </Label>
                <Input id="company_name" name="company_name" defaultValue={companyName} required />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="default_commission_rate">
                  <Percent className="size-3.5" /> Comissão padrão (ex: 0.03 = 3%)
                </Label>
                <Input
                  id="default_commission_rate"
                  name="default_commission_rate"
                  type="number"
                  step="0.001"
                  min={0}
                  max={1}
                  defaultValue={defaultCommissionRate}
                  required
                />
              </div>
              <Button type="submit" disabled={isPending} className="w-fit">
                {isPending ? "Salvando..." : "Salvar configurações"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Papéis e permissões (RBAC)</CardTitle>
            <CardDescription>Estrutura fixa de acesso da plataforma.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex items-center justify-between rounded-lg bg-white/[0.03] px-3 py-2.5">
              <div>
                <p className="text-sm font-medium">{ROLE_LABELS.ADMIN}</p>
                <p className="text-xs text-muted-foreground">Controle total: usuários, equipes, auditoria e configurações.</p>
              </div>
              <Badge>Total</Badge>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-white/[0.03] px-3 py-2.5">
              <div>
                <p className="text-sm font-medium">{ROLE_LABELS.GESTOR}</p>
                <p className="text-xs text-muted-foreground">Gestão da própria equipe: metas, aprovações e relatórios.</p>
              </div>
              <Badge variant="outline">Equipe</Badge>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-white/[0.03] px-3 py-2.5">
              <div>
                <p className="text-sm font-medium">{ROLE_LABELS.COLABORADOR}</p>
                <p className="text-xs text-muted-foreground">Acesso restrito aos próprios dados de desempenho.</p>
              </div>
              <Badge variant="secondary">Individual</Badge>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-3 text-center">
              <div className="rounded-lg bg-white/[0.03] px-3 py-3">
                <p className="text-lg font-semibold">{teamCount}</p>
                <p className="text-xs text-muted-foreground">Equipes</p>
              </div>
              <div className="rounded-lg bg-white/[0.03] px-3 py-3">
                <p className="text-lg font-semibold">{userCount}</p>
                <p className="text-xs text-muted-foreground">Usuários</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
