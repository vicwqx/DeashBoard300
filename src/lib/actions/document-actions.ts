"use server";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { logAudit } from "@/lib/audit";
import type { ActionResult } from "./auth-actions";

const MAX_SIZE_BYTES = 10 * 1024 * 1024;

export async function uploadDocument(_prevState: ActionResult | undefined, formData: FormData): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) {
    return { success: false, message: "Sessão expirada." };
  }

  const file = formData.get("file");
  const category = String(formData.get("category") ?? "geral");

  if (!(file instanceof File) || file.size === 0) {
    return { success: false, message: "Selecione um arquivo para enviar." };
  }
  if (file.size > MAX_SIZE_BYTES) {
    return { success: false, message: "O arquivo deve ter no máximo 10MB." };
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const uniqueName = `${Date.now()}-${safeName}`;
  const userDir = path.join(process.cwd(), "public", "uploads", session.user.id);
  await mkdir(userDir, { recursive: true });

  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(userDir, uniqueName), buffer);

  const document = await prisma.document.create({
    data: {
      userId: session.user.id,
      name: file.name,
      url: `/uploads/${session.user.id}/${uniqueName}`,
      category,
    },
  });

  await logAudit({
    actorId: session.user.id,
    action: "CREATE",
    entity: "Document",
    entityId: document.id,
    details: `Documento "${file.name}" enviado.`,
  });

  revalidatePath("/colaborador/documentos");
  return { success: true, message: "Documento enviado com sucesso." };
}

export async function deleteDocument(documentId: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Sessão expirada.");

  const doc = await prisma.document.findUnique({ where: { id: documentId } });
  if (!doc || doc.userId !== session.user.id) throw new Error("Documento não encontrado.");

  await prisma.document.delete({ where: { id: documentId } });

  await logAudit({
    actorId: session.user.id,
    action: "DELETE",
    entity: "Document",
    entityId: documentId,
    details: `Documento "${doc.name}" removido.`,
  });

  revalidatePath("/colaborador/documentos");
}
