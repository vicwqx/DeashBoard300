"use server";

import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/password";
import { forgotPasswordSchema, resetPasswordSchema, changePasswordSchema } from "@/lib/definitions";
import { logAudit } from "@/lib/audit";
import { auth } from "@/auth";
import { nanoid } from "nanoid";

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hora

export type ActionResult = { success: true; message: string } | { success: false; message: string };

export async function requestPasswordReset(_prevState: ActionResult | undefined, formData: FormData): Promise<ActionResult> {
  const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "E-mail inválido." };
  }

  const genericMessage = "Se o e-mail informado estiver cadastrado, você receberá instruções de recuperação.";

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!user || user.status !== "ACTIVE") {
    return { success: true, message: genericMessage };
  }

  const token = nanoid(48);
  await prisma.passwordResetToken.create({
    data: {
      token,
      userId: user.id,
      expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
    },
  });

  const resetUrl = `${process.env.NEXTAUTH_URL ?? "http://localhost:3000"}/reset-password?token=${token}`;

  // Em produção este link seria enviado por e-mail (SES/SendGrid/Resend).
  // Para fins de desenvolvimento/demo, registramos no log do servidor.
  console.log(`[password-reset] Link de recuperação para ${user.email}: ${resetUrl}`);

  await logAudit({
    actorId: user.id,
    action: "PASSWORD_RESET",
    entity: "User",
    entityId: user.id,
    details: "Solicitação de recuperação de senha gerada.",
  });

  return { success: true, message: genericMessage };
}

export async function resetPassword(_prevState: ActionResult | undefined, formData: FormData): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const resetToken = await prisma.passwordResetToken.findUnique({ where: { token: parsed.data.token } });
  if (!resetToken || resetToken.usedAt || resetToken.expiresAt < new Date()) {
    return { success: false, message: "Link de recuperação inválido ou expirado. Solicite um novo." };
  }

  const passwordHash = await hashPassword(parsed.data.password);

  await prisma.$transaction([
    prisma.user.update({ where: { id: resetToken.userId }, data: { passwordHash } }),
    prisma.passwordResetToken.update({ where: { id: resetToken.id }, data: { usedAt: new Date() } }),
  ]);

  await logAudit({
    actorId: resetToken.userId,
    action: "PASSWORD_CHANGE",
    entity: "User",
    entityId: resetToken.userId,
    details: "Senha redefinida via link de recuperação.",
  });

  return { success: true, message: "Senha redefinida com sucesso. Você já pode fazer login." };
}

export async function changePassword(_prevState: ActionResult | undefined, formData: FormData): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) {
    return { success: false, message: "Sessão expirada. Faça login novamente." };
  }

  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) {
    return { success: false, message: "Usuário não encontrado." };
  }

  const isValid = await verifyPassword(parsed.data.currentPassword, user.passwordHash);
  if (!isValid) {
    return { success: false, message: "Senha atual incorreta." };
  }

  const passwordHash = await hashPassword(parsed.data.newPassword);
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });

  await logAudit({
    actorId: user.id,
    action: "PASSWORD_CHANGE",
    entity: "User",
    entityId: user.id,
    details: "Senha alterada pelo próprio usuário.",
  });

  return { success: true, message: "Senha alterada com sucesso." };
}
