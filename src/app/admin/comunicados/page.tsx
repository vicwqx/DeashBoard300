import { prisma } from "@/lib/prisma";
import { AnnouncementsView, type AnnouncementRow } from "@/components/announcements/announcements-view";

export default async function AdminAnnouncementsPage() {
  const [announcements, teams] = await Promise.all([
    prisma.announcement.findMany({
      orderBy: { createdAt: "desc" },
      include: { author: { select: { name: true, avatarUrl: true } }, team: { select: { name: true } } },
    }),
    prisma.team.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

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

  return <AnnouncementsView announcements={rows} canManage teams={teams} />;
}
