import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { ApprovalsView, type ApprovalRow } from "@/components/gestor/approvals-view";

export default async function GestorApprovalsPage() {
  const session = await requireRole(["GESTOR", "ADMIN"]);
  const teamId = session.user.teamId;

  const requests = await prisma.approvalRequest.findMany({
    where: teamId ? { requester: { teamId } } : {},
    include: { requester: { select: { name: true, avatarUrl: true } } },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });

  const rows: ApprovalRow[] = requests.map((r) => ({
    id: r.id,
    type: r.type,
    description: r.description,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
    requesterName: r.requester.name,
    requesterAvatar: r.requester.avatarUrl,
  }));

  return <ApprovalsView requests={rows} />;
}
