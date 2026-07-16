import type { NextAuthConfig } from "next-auth";
import { ROLE_HOME } from "@/lib/definitions";

export const authConfig = {
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60, // 8 horas
  },
  callbacks: {
    authorized({ auth, request }) {
      const isLoggedIn = !!auth?.user;
      const { pathname } = request.nextUrl;

      const isProtected =
        pathname.startsWith("/admin") ||
        pathname.startsWith("/gestor") ||
        pathname.startsWith("/colaborador");

      if (isProtected) {
        if (!isLoggedIn) return false;

        const role = auth.user.role;
        if (pathname.startsWith("/admin") && role !== "ADMIN") {
          return Response.redirect(new URL(ROLE_HOME[role] ?? "/login", request.nextUrl));
        }
        if (pathname.startsWith("/gestor") && role !== "GESTOR" && role !== "ADMIN") {
          return Response.redirect(new URL(ROLE_HOME[role] ?? "/login", request.nextUrl));
        }
        if (pathname.startsWith("/colaborador") && role !== "COLABORADOR" && role !== "ADMIN") {
          return Response.redirect(new URL(ROLE_HOME[role] ?? "/login", request.nextUrl));
        }
        return true;
      }

      if (pathname === "/login" && isLoggedIn) {
        return Response.redirect(new URL(ROLE_HOME[auth.user.role] ?? "/", request.nextUrl));
      }

      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.teamId = user.teamId ?? null;
        token.managerId = user.managerId ?? null;
        token.avatarUrl = user.avatarUrl ?? null;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as "ADMIN" | "GESTOR" | "COLABORADOR";
        session.user.teamId = token.teamId as string | null;
        session.user.managerId = token.managerId as string | null;
        session.user.avatarUrl = token.avatarUrl as string | null;
      }
      return session;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
