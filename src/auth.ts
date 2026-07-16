import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "@/auth.config";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { loginSchema } from "@/lib/definitions";
import { logAudit } from "@/lib/audit";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "E-mail", type: "email" },
        password: { label: "Senha", type: "password" },
      },
      async authorize(rawCredentials) {
        const parsed = loginSchema.safeParse(rawCredentials);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || user.status !== "ACTIVE") return null;

        const isValid = await verifyPassword(password, user.passwordHash);
        if (!isValid) {
          await logAudit({
            actorId: user.id,
            action: "LOGIN_FAILED",
            entity: "User",
            entityId: user.id,
            details: `Tentativa de login com senha incorreta para ${email}`,
          });
          return null;
        }

        await logAudit({ actorId: user.id, action: "LOGIN", entity: "User", entityId: user.id });

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          teamId: user.teamId,
          managerId: user.managerId,
          avatarUrl: user.avatarUrl,
        };
      },
    }),
  ],
});
