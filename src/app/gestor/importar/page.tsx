import { ImportWizard } from "@/components/leads/import-wizard";
import { requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export default async function GestorImportPage() {
  const session = await requireRole(["GESTOR", "ADMIN"]);
  const teamMembers = await prisma.user.findMany({
    where: { teamId: session.user.teamId ?? undefined, status: "ACTIVE" },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Importar Leads</h1>
        <p className="text-sm text-muted-foreground">Converta uma planilha de contatos em leads no quadro.</p>
      </div>
      <ImportWizard members={teamMembers} />
    </div>
  );
}
