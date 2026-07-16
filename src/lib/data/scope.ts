import type { Prisma } from "@/generated/prisma/client";

export type Scope = { level: "GLOBAL" } | { level: "TEAM"; teamId: string } | { level: "USER"; userId: string };

export function saleScopeWhere(scope: Scope): Prisma.SaleWhereInput {
  switch (scope.level) {
    case "GLOBAL":
      return {};
    case "TEAM":
      return { teamId: scope.teamId };
    case "USER":
      return { userId: scope.userId };
  }
}

export function userScopeWhere(scope: Scope): Prisma.UserWhereInput {
  switch (scope.level) {
    case "GLOBAL":
      return { role: { not: "ADMIN" } };
    case "TEAM":
      return { teamId: scope.teamId };
    case "USER":
      return { id: scope.userId };
  }
}
