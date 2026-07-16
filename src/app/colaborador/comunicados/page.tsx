import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { AnnouncementsView, type AnnouncementRow } from "@/components/announcements/announcements-view";

export default async function ColaboradorAnnouncementsPage() {
  const session = await requireRole(["COLABORADOR", "ADMIN"]);
  const me = await prisma.user.findUnique({ where: { id: session.user.id }, select: { teamId: true } });

  const announcements = await prisma.announcement.findMany({
    where: { OR: [{ teamId: me?.teamId ?? undefined }, { teamId: null }] },
    orderBy: { createdAt: "desc" },
    include: { author: { select: { name: true, avatarUrl: true } }, team: { select: { name: true } } },
  });

  const rows: AnnouncementRow[] = announcements.map((a) => ({
    id: a.id,
    title: a.title,
    body: a.body,
    priority: a.priority,
    createdAt: a.createdAt.toISOString(),
    authorName: a.author.name,
    authorAvatar: a.author.avatarUrl,
    teamName: a.team?.name ?? null,
  }));

  return <AnnouncementsView announcements={rows} canManage={false} />;
}
