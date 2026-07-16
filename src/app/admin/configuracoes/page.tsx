import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { SettingsView } from "@/components/admin/settings-view";
import { ProfileCard } from "@/components/profile/profile-card";
import { ChangePasswordForm } from "@/components/profile/change-password-form";

export default async function AdminSettingsPage() {
  const session = await auth();
  const [companyNameSetting, commissionSetting, teamCount, userCount, me] = await Promise.all([
    prisma.systemSetting.findUnique({ where: { key: "company_name" } }),
    prisma.systemSetting.findUnique({ where: { key: "default_commission_rate" } }),
    prisma.team.count(),
    prisma.user.count({ where: { role: { not: "ADMIN" } } }),
    prisma.user.findUnique({ where: { id: session!.user.id } }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <SettingsView
        companyName={companyNameSetting?.value ?? "Dashboard Premium Corp"}
        defaultCommissionRate={commissionSetting?.value ?? "0.03"}
        teamCount={teamCount}
        userCount={userCount}
      />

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
          />
        )}
        <ChangePasswordForm />
      </div>
    </div>
  );
}
