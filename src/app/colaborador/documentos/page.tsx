import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { DocumentsView, type DocumentRow } from "@/components/colaborador/documents-view";

export default async function ColaboradorDocumentsPage() {
  const session = await requireRole(["COLABORADOR", "ADMIN"]);
  const documents = await prisma.document.findMany({
    where: { userId: session.user.id },
    orderBy: { uploadedAt: "desc" },
  });

  const rows: DocumentRow[] = documents.map((d) => ({
    id: d.id,
    name: d.name,
    url: d.url,
    category: d.category,
    uploadedAt: d.uploadedAt.toISOString(),
  }));

  return <DocumentsView documents={rows} />;
}
