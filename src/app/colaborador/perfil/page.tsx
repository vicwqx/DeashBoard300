import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { ProfileCard } from "@/components/profile/profile-card";
import { ChangePasswordForm } from "@/components/profile/change-password-form";

export default async function ColaboradorProfilePage() {
  const session = await requireRole(["COLABORADOR", "ADMIN"]);
  const me = await prisma.user.findUnique({ where: { id: session.user.id }, include: { team: { select: { name: true } } } });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Meu Perfil</h1>
        <p className="text-sm text-muted-foreground">Suas informações e segurança da conta.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {me && (
          <ProfileCard
            name={me.name}
            email={me.email}
            role={me.role}
            position={me.position}
            phone={me.phone}
            avatarUrl={me.avatarUrl}
            admissionDate={me.admissionDate?.toISOString()}
            teamName={me.team?.name}
          />
        )}
        <ChangePasswordForm />
      </div>
    </div>
  );
}
