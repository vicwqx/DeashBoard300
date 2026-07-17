import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Users,
  Target,
  Trophy,
  FileBarChart,
  Megaphone,
  ShieldCheck,
  Settings,
  UsersRound,
  Kanban,
  ClipboardCheck,
  CalendarDays,
  Bell,
  FolderOpen,
  GraduationCap,
  UploadCloud,
  NotebookPen,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const adminNav: NavItem[] = [
  { href: "/admin", label: "Visão Geral", icon: LayoutDashboard },
  { href: "/admin/quadro", label: "Quadro Geral", icon: Kanban },
  { href: "/admin/usuarios", label: "Usuários", icon: Users },
  { href: "/admin/equipes", label: "Equipes", icon: UsersRound },
  { href: "/admin/metas", label: "Metas", icon: Target },
  { href: "/admin/ranking", label: "Ranking", icon: Trophy },
  { href: "/admin/relatorios", label: "Relatórios", icon: FileBarChart },
  { href: "/admin/comunicados", label: "Comunicados", icon: Megaphone },
  { href: "/admin/auditoria", label: "Auditoria", icon: ShieldCheck },
  { href: "/admin/configuracoes", label: "Configurações", icon: Settings },
];

export const gestorNav: NavItem[] = [
  { href: "/gestor", label: "Visão Geral", icon: LayoutDashboard },
  { href: "/gestor/quadro", label: "Quadro", icon: Kanban },
  { href: "/gestor/equipe", label: "Minha Equipe", icon: UsersRound },
  { href: "/gestor/importar", label: "Importar Leads", icon: UploadCloud },
  { href: "/gestor/lancamentos", label: "Lançamentos", icon: NotebookPen },
  { href: "/gestor/metas", label: "Metas", icon: Target },
  { href: "/gestor/ranking", label: "Ranking", icon: Trophy },
  { href: "/gestor/aprovacoes", label: "Aprovações", icon: ClipboardCheck },
  { href: "/gestor/relatorios", label: "Relatórios", icon: FileBarChart },
  { href: "/gestor/comunicados", label: "Comunicados", icon: Megaphone },
];

export const colaboradorNav: NavItem[] = [
  { href: "/colaborador", label: "Meu Painel", icon: LayoutDashboard },
  { href: "/colaborador/leads", label: "Meus Leads", icon: Kanban },
  { href: "/colaborador/lancamentos", label: "Lançamento Diário", icon: NotebookPen },
  { href: "/colaborador/metas", label: "Metas", icon: Target },
  { href: "/colaborador/ranking", label: "Ranking", icon: Trophy },
  { href: "/colaborador/agenda", label: "Agenda", icon: CalendarDays },
  { href: "/colaborador/comunicados", label: "Avisos", icon: Bell },
  { href: "/colaborador/documentos", label: "Documentos", icon: FolderOpen },
  { href: "/colaborador/treinamentos", label: "Treinamentos", icon: GraduationCap },
];
