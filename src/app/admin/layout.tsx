import { DashboardShell } from "@/components/layout/dashboard-shell";
import { requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireRole(["ADMIN"]);

  const notifications = await prisma.notification.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return (
    <DashboardShell
      role="ADMIN"
      homeHref="/admin"
      settingsHref="/admin/configuracoes"
      user={session.user}
      notifications={notifications}
    >
      {children}
    </DashboardShell>
  );
}
