"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { nanoid } from "nanoid";

import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { auth } from "@/auth";
import { logAudit } from "@/lib/audit";
import type { ActionResult } from "./auth-actions";

const userSchema = z.object({
  name: z.string().min(2, "Informe o nome completo."),
  email: z.string().email("E-mail inválido."),
  role: z.enum(["ADMIN", "GESTOR", "COLABORADOR"]),
  position: z.string().optional(),
  phone: z.string().optional(),
  cpf: z.string().optional(),
  admissionDate: z.string().optional(),
  teamId: z.string().optional(),
  managerId: z.string().optional(),
  commissionRate: z.coerce.number().min(0).max(1).optional(),
});

const collaboratorSchema = z.object({
  name: z.string().min(2, "Informe o nome completo."),
  email: z.string().email("E-mail inválido."),
  position: z.string().optional(),
  phone: z.string().optional(),
  admissionDate: z.string().optional(),
});

export async function gestorCreateCollaborator(
  _prevState: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user || session.user.role !== "GESTOR" || !session.user.teamId) {
    return { success: false, message: "Acesso negado ou gestor sem equipe definida." };
  }

  const parsed = collaboratorSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    position: formData.get("position") || undefined,
    phone: formData.get("phone") || undefined,
    admissionDate: formData.get("admissionDate") || undefined,
  });
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) {
    return { success: false, message: "Já existe um usuário com este e-mail." };
  }

  const tempPassword = nanoid(10);
  const passwordHash = await hashPassword(tempPassword);

  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      role: "COLABORADOR",
      position: parsed.data.position,
      phone: parsed.data.phone,
      admissionDate: parsed.data.admissionDate ? new Date(parsed.data.admissionDate) : undefined,
      teamId: session.user.teamId,
      managerId: session.user.id,
      passwordHash,
      executiveCode: nanoid(8),
      affiliateCode: nanoid(8),
    },
  });

  await logAudit({
    actorId: session.user.id,
    action: "CREATE",
    entity: "User",
    entityId: user.id,
    details: `Colaborador ${user.name} cadastrado pelo gestor.`,
  });

  revalidatePath("/gestor/equipe");
  return { success: true, message: `Colaborador criado! Senha temporária: ${tempPassword}` };
}

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Acesso negado.");
  }
  return session;
}

function parseUserForm(formData: FormData) {
  return userSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    role: formData.get("role"),
    position: formData.get("position") || undefined,
    phone: formData.get("phone") || undefined,
    cpf: formData.get("cpf") || undefined,
    admissionDate: formData.get("admissionDate") || undefined,
    teamId: formData.get("teamId") || undefined,
    managerId: formData.get("managerId") || undefined,
    commissionRate: formData.get("commissionRate") || undefined,
  });
}

export async function createUser(_prevState: ActionResult | undefined, formData: FormData): Promise<ActionResult> {
  const session = await requireAdmin();
  const parsed = parseUserForm(formData);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) {
    return { success: false, message: "Já existe um usuário com este e-mail." };
  }

  const tempPassword = nanoid(10);
  const passwordHash = await hashPassword(tempPassword);

  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      role: parsed.data.role,
      position: parsed.data.position,
      phone: parsed.data.phone,
      cpf: parsed.data.cpf,
      admissionDate: parsed.data.admissionDate ? new Date(parsed.data.admissionDate) : undefined,
      teamId: parsed.data.teamId || undefined,
      managerId: parsed.data.managerId || undefined,
      commissionRate: parsed.data.commissionRate,
      passwordHash,
      executiveCode: nanoid(8),
      affiliateCode: nanoid(8),
    },
  });

  await logAudit({
    actorId: session.user.id,
    action: "CREATE",
    entity: "User",
    entityId: user.id,
    details: `Usuário ${user.name} (${user.email}) criado com papel ${user.role}.`,
  });

  revalidatePath("/admin/usuarios");
  return { success: true, message: `Usuário criado! Senha temporária: ${tempPassword}` };
}

export async function updateUser(
  userId: string,
  _prevState: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const session = await requireAdmin();
  const parsed = parseUserForm(formData);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const conflict = await prisma.user.findFirst({ where: { email: parsed.data.email, NOT: { id: userId } } });
  if (conflict) {
    return { success: false, message: "Já existe outro usuário com este e-mail." };
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      role: parsed.data.role,
      position: parsed.data.position,
      phone: parsed.data.phone,
      cpf: parsed.data.cpf,
      admissionDate: parsed.data.admissionDate ? new Date(parsed.data.admissionDate) : undefined,
      teamId: parsed.data.teamId || null,
      managerId: parsed.data.managerId || null,
      commissionRate: parsed.data.commissionRate,
    },
  });

  await logAudit({
    actorId: session.user.id,
    action: "UPDATE",
    entity: "User",
    entityId: userId,
    details: `Dados do usuário atualizados.`,
  });

  revalidatePath("/admin/usuarios");
  return { success: true, message: "Usuário atualizado com sucesso." };
}

export async function deleteUser(userId: string) {
  const session = await requireAdmin();
  if (session.user.id === userId) {
    throw new Error("Você não pode excluir sua própria conta.");
  }

  const target = await prisma.user.findUnique({ where: { id: userId } });
  await prisma.user.delete({ where: { id: userId } });

  await logAudit({
    actorId: session.user.id,
    action: "DELETE",
    entity: "User",
    entityId: userId,
    details: `Usuário ${target?.name ?? userId} excluído.`,
  });

  revalidatePath("/admin/usuarios");
}

export async function toggleUserStatus(userId: string) {
  const session = await requireAdmin();
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const newStatus = user.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

  await prisma.user.update({ where: { id: userId }, data: { status: newStatus } });

  await logAudit({
    actorId: session.user.id,
    action: "STATUS_CHANGE",
    entity: "User",
    entityId: userId,
    details: `Status alterado para ${newStatus}.`,
  });

  revalidatePath("/admin/usuarios");
}

export async function adminResetPassword(userId: string): Promise<string> {
  const session = await requireAdmin();
  const newPassword = nanoid(10);
  const passwordHash = await hashPassword(newPassword);

  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });

  await logAudit({
    actorId: session.user.id,
    action: "PASSWORD_RESET",
    entity: "User",
    entityId: userId,
    details: "Senha redefinida pelo administrador.",
  });

  revalidatePath("/admin/usuarios");
  return newPassword;
}
