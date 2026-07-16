import { prisma } from "@/lib/prisma";
import { UsersView, type UserRow } from "@/components/admin/users-view";

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    where: { role: { not: "ADMIN" } },
    include: { team: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });

  const teams = await prisma.team.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  const managers = await prisma.user.findMany({
    where: { role: { in: ["GESTOR", "ADMIN"] } },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  const rows: UserRow[] = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role as "GESTOR" | "COLABORADOR",
    position: u.position,
    phone: u.phone,
    cpf: u.cpf,
    admissionDate: u.admissionDate ? u.admissionDate.toISOString().slice(0, 10) : null,
    status: u.status,
    avatarUrl: u.avatarUrl,
    teamId: u.teamId,
    teamName: u.team?.name ?? null,
    managerId: u.managerId,
  }));

  return <UsersView users={rows} teams={teams} managers={managers} />;
}
