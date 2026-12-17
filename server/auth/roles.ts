import { eq, inArray } from "drizzle-orm";
import { createDbClient } from "../db/client";
import { users } from "../db/schema";
import { can } from "./permissions";

export type DeputyChange = { userId: string; action: "grant" | "revoke"; expectedUpdatedAt: string };

export async function changeDeputyRole(actorId: string, { userId, action, expectedUpdatedAt }: DeputyChange) {
  if (actorId === userId) return "forbidden";
  const { db, close } = createDbClient();
  try {
    return await db.transaction(async tx => {
      // Khóa theo cùng thứ tự kể cả khi hai yêu cầu đảo vai người thao tác và người nhận.
      const accounts = await tx.select({ id: users.id, role: users.roleCode, updatedAt: users.updatedAt }).from(users)
        .where(inArray(users.id, [actorId, userId])).orderBy(users.id).for("update");
      const actor = accounts.find(account => account.id === actorId);
      if (!actor || !can(actor.role, "deputy.change")) return "forbidden";
      const target = accounts.find(account => account.id === userId);
      if (!target) return "missing";
      if (target.role === "ADMIN") return "forbidden";
      if (target.updatedAt.toISOString() !== expectedUpdatedAt) return "conflict";
      if (target.role !== (action === "grant" ? "CUSTOMER" : "SUB_ADMIN")) return "conflict";

      const roleCode = action === "grant" ? "SUB_ADMIN" : "CUSTOMER";
      const updatedAt = new Date(Math.max(Date.now(), target.updatedAt.getTime() + 1));
      await tx.update(users).set({ roleCode, updatedAt }).where(eq(users.id, userId));
      return "changed";
    });
  } finally {
    await close();
  }
}
