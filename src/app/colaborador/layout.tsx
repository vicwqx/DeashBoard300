import { DashboardShell } from "@/components/layout/dashboard-shell";
import { requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export default async function ColaboradorLayout({ children }: { children: React.ReactNode }) {
  const session = await requireRole(["COLABORADOR", "ADMIN"]);

  const notifications = await prisma.notification.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return (
    <DashboardShell
      role="COLABORADOR"
      homeHref="/colaborador"
      settingsHref="/colaborador/perfil"
      user={session.user}
      notifications={notifications}
    >
      {children}
    </DashboardShell>
  );
}
