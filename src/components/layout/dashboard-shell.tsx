"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Sparkles } from "lucide-react";
import type { Notification } from "@/generated/prisma/client";

import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { SidebarNav } from "./sidebar-nav";
import { NotificationBell } from "./notification-bell";
import { UserMenu } from "./user-menu";
import { adminNav, gestorNav, colaboradorNav } from "./nav-config";

const NAV_BY_ROLE = {
  ADMIN: adminNav,
  GESTOR: gestorNav,
  COLABORADOR: colaboradorNav,
} as const;

export function DashboardShell({
  role,
  homeHref,
  user,
  notifications,
  settingsHref,
  children,
}: {
  role: keyof typeof NAV_BY_ROLE;
  homeHref: string;
  user: { name?: string | null; email?: string | null; role: string; avatarUrl?: string | null };
  notifications: Notification[];
  settingsHref: string;
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navItems = NAV_BY_ROLE[role];

  return (
    <div className="min-h-dvh">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar backdrop-blur-xl lg:flex">
        <Link href={homeHref} className="flex items-center gap-2 px-5 py-5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent shadow-lg shadow-primary/20">
            <Sparkles className="size-4 text-white" />
          </span>
          <span className="text-sm font-semibold tracking-tight">Nexus</span>
        </Link>
        <div className="mt-2 flex-1 overflow-y-auto scrollbar-thin">
          <SidebarNav items={navItems} />
        </div>
        <p className="px-5 py-3 text-[10px] text-muted-foreground/50">Desenvolvido por Victor Luis</p>
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent">
                <Sparkles className="size-3.5 text-white" />
              </span>
              Nexus
            </SheetTitle>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto scrollbar-thin">
            <SidebarNav items={navItems} onNavigate={() => setMobileOpen(false)} />
          </div>
          <p className="px-4 py-3 text-[10px] text-muted-foreground/50">Desenvolvido por Victor Luis</p>
        </SheetContent>
      </Sheet>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-background/70 px-4 backdrop-blur-xl md:px-6">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileOpen(true)}>
            <Menu className="size-5" />
            <span className="sr-only">Abrir menu</span>
          </Button>
          <div className="flex-1" />
          <NotificationBell notifications={notifications} />
          <UserMenu
            name={user.name ?? "Usuário"}
            email={user.email ?? ""}
            role={user.role}
            avatarUrl={user.avatarUrl}
            settingsHref={settingsHref}
          />
        </header>
        <main className="mx-auto max-w-[1600px] px-4 py-6 md:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
