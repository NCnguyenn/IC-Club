import { and, eq, inArray, sql } from "drizzle-orm";
import { createDbClient } from "../db/client";
import { users } from "../db/schema";
import { can } from "./permissions";
import { assertSessionActive, ExpiredSession } from "./transaction";

export type DeputyChange = { userId: string; action: "grant" | "revoke"; expectedUpdatedAt: string };

// Dùng giờ DB để đối chiếu mật khẩu Neon và giữ mốc ISO tăng sau khi đổi sang Date.
export const roleChangeFields = {
  authVersion: sql`${users.authVersion} + 1`,
  updatedAt: sql`greatest(clock_timestamp(), ${users.updatedAt} + interval '1 millisecond')`,
};

// Chỉ cấp quyền khi cả hai nguồn đã xác minh và email khớp đúng một ID Neon.
export const verifiedIdentity = and(
  eq(users.emailVerified, true),
  sql`(SELECT count(*) = 1 AND bool_and(n.id = ${users.neonAuthId} AND n."emailVerified" IS TRUE)
       FROM neon_auth."user" n WHERE lower(btrim(n.email)) = lower(btrim(${users.email})))`,
);

export async function changeDeputyRole(
  actorId: string, actorVersion: number, expiresAt: string, { userId, action, expectedUpdatedAt }: DeputyChange,
) {
  if (actorId === userId) return "forbidden";
  const { db, close } = createDbClient();
  try {
    return await db.transaction(async tx => {
      // Khóa theo cùng thứ tự kể cả khi hai yêu cầu đảo vai người thao tác và người nhận.
      const accounts = await tx.select({
        id: users.id, role: users.roleCode, updatedAt: users.updatedAt,
        authVersion: users.authVersion, emailVerified: users.emailVerified,
      }).from(users)
        .where(inArray(users.id, [actorId, userId])).orderBy(users.id).for("update");
      const actor = accounts.find(account => account.id === actorId);
      if (!actor?.emailVerified || actor.authVersion !== actorVersion) return "expired";
      assertSessionActive(expiresAt);
      if (!can(actor.role, "deputy.change")) return "forbidden";
      const target = accounts.find(account => account.id === userId);
      if (!target) return "missing";
      if (target.role === "ADMIN") return "forbidden";
      if (target.updatedAt.toISOString() !== expectedUpdatedAt) return "conflict";
      if (target.role !== (action === "grant" ? "CUSTOMER" : "SUB_ADMIN")) return "conflict";

      const roleCode = action === "grant" ? "SUB_ADMIN" : "CUSTOMER";
      const updated = await tx.update(users).set({ roleCode, ...roleChangeFields })
        .where(and(eq(users.id, userId), action === "grant" ? verifiedIdentity : undefined))
        .returning({ id: users.id });
      assertSessionActive(expiresAt);
      return updated.length === 1 ? "changed" : "forbidden";
    });
  } catch (error) {
    if (error instanceof ExpiredSession) return "expired";
    throw error;
  } finally {
    await close();
  }
}
