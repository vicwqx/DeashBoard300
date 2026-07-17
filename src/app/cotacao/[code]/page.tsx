import { notFound } from "next/navigation";
import { ShieldCheck, Sparkles } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { QuoteRequestForm } from "@/components/public/quote-request-form";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/lib/utils";

export default async function PublicQuotePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;

  const seller = await prisma.user.findFirst({
    where: { OR: [{ executiveCode: code }, { affiliateCode: code }], status: "ACTIVE" },
    select: { name: true, avatarUrl: true, position: true },
  });

  if (!seller) {
    notFound();
  }

  return (
    <div className="flex min-h-dvh items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <span className="flex size-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent shadow-lg shadow-primary/30">
            <Sparkles className="size-5 text-white" />
          </span>
          <h1 className="text-2xl font-semibold tracking-tight">Cotação de Proteção Veicular</h1>
          <p className="text-sm text-muted-foreground">
            Preencha seus dados e receba uma cotação personalizada, sem compromisso.
          </p>
        </div>

        <div className="glass-panel mb-6 flex items-center gap-3 rounded-xl p-4">
          <Avatar className="size-10">
            {seller.avatarUrl && <AvatarImage src={seller.avatarUrl} alt={seller.name} />}
            <AvatarFallback>{initials(seller.name)}</AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm font-medium">Atendimento de {seller.name}</p>
            <p className="text-xs text-muted-foreground">{seller.position ?? "Consultor(a) de Proteção Veicular"}</p>
          </div>
          <span className="ml-auto flex items-center gap-1 text-xs text-success">
            <ShieldCheck className="size-3.5" /> Seguro
          </span>
        </div>

        <QuoteRequestForm code={code} />
      </div>
    </div>
  );
}
