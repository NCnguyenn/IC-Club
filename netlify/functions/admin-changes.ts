import { and, eq } from "drizzle-orm";
import { requireAccount } from "../../server/auth/permissions";
import { withSessionCookie } from "../../server/auth/session";
import { changesSince } from "../../server/changes";
import { createDbClient } from "../../server/db/client";
import { users } from "../../server/db/schema";
import { json } from "../../server/http";

export const config = { path: "/api/admin-changes" };

export default async function handle(request: Request) {
  if (request.method !== "GET") {
    return json({ error: "Phương thức không được hỗ trợ." }, 405, { allow: "GET" });
  }
  try {
    const access = await requireAccount(request, "admin.refresh");
    if (access instanceof Response) return access;
    const params = new URL(request.url).searchParams;
    const after = params.get("after") ?? "";
    if (params.size !== 1 || !/^(0|[1-9]\d*)$/.test(after) || !Number.isSafeInteger(Number(after))) {
      return withSessionCookie(json({ error: "Mốc cập nhật không hợp lệ." }, 400), access);
    }
    const { db, close } = createDbClient();
    try {
      const result = await db.transaction(async tx => {
        const [actor] = await tx.select({ id: users.id }).from(users).where(and(
          eq(users.id, access.user.id), eq(users.roleCode, access.user.role),
          eq(users.authVersion, access.authVersion), eq(users.emailVerified, true),
        )).for("share");
        return actor ? changesSince(tx, Number(after)) : null;
      });
      if (!result || !(Date.parse(access.expiresAt) > Date.now())) {
        return json({ error: "Vui lòng đăng nhập lại." }, 401);
      }
      return withSessionCookie(json(result), access);
    } finally {
      await close();
    }
  } catch {
    return json({ error: "Chưa thể tải thay đổi. Vui lòng thử lại." }, 503);
  }
}
