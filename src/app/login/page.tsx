import Link from "next/link";
import { Sparkles, BarChart3, Trophy, ShieldCheck } from "lucide-react";

import { LoginForm } from "@/components/auth/login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const { callbackUrl } = await searchParams;

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-border bg-gradient-to-br from-[oklch(0.2_0.03_275)] via-background to-background p-10 lg:flex">
        <div
          className="pointer-events-none absolute -top-32 -left-32 size-96 rounded-full bg-primary/20 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute bottom-0 right-0 size-96 rounded-full bg-accent/20 blur-3xl"
          aria-hidden
        />

        <div className="relative flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent shadow-lg shadow-primary/30">
            <Sparkles className="size-4.5 text-white" />
          </span>
          <span className="text-lg font-semibold tracking-tight">Nexus Comercial</span>
        </div>

        <div className="relative flex flex-col gap-8">
          <div>
            <h1 className="max-w-md text-3xl font-semibold tracking-tight text-balance">
              Gestão comercial premium para equipes de alta performance.
            </h1>
            <p className="mt-3 max-w-md text-sm text-muted-foreground">
              Metas, ranking, funil de vendas e comissões em um único painel, com a mesma qualidade dos melhores
              produtos SaaS do mercado.
            </p>
          </div>

          <div className="grid max-w-md grid-cols-3 gap-4">
            <div className="glass-panel flex flex-col gap-2 rounded-lg p-4">
              <BarChart3 className="size-5 text-primary" />
              <p className="text-xs text-muted-foreground">Indicadores em tempo real</p>
            </div>
            <div className="glass-panel flex flex-col gap-2 rounded-lg p-4">
              <Trophy className="size-5 text-primary" />
              <p className="text-xs text-muted-foreground">Ranking e metas</p>
            </div>
            <div className="glass-panel flex flex-col gap-2 rounded-lg p-4">
              <ShieldCheck className="size-5 text-primary" />
              <p className="text-xs text-muted-foreground">Segurança e RBAC</p>
            </div>
          </div>
        </div>

        <p className="relative text-xs text-muted-foreground">© {new Date().getFullYear()} Nexus Comercial.</p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex flex-col items-center gap-2 text-center lg:items-start lg:text-left">
            <h2 className="text-2xl font-semibold tracking-tight">Bem-vindo de volta</h2>
            <p className="text-sm text-muted-foreground">Entre com suas credenciais para acessar o painel.</p>
          </div>

          <LoginForm redirectTo={callbackUrl || "/"} />

          <p className="mt-8 text-center text-xs text-muted-foreground lg:text-left">
            Esqueceu sua senha ou precisa de acesso?{" "}
            <Link href="/forgot-password" className="text-primary hover:underline">
              Recuperar acesso
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
