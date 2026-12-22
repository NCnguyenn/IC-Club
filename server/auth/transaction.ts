import { and, eq } from "drizzle-orm";
import { createDbClient, type AppDatabase } from "../db/client";
import { users } from "../db/schema";
import { json } from "../http";
import { type currentSession, withSessionCookie } from "./session";

type Session = NonNullable<Awaited<ReturnType<typeof currentSession>>>;
export type Actor = Pick<Session["user"], "id" | "role">;
export class ExpiredSession extends Error {}

export function assertSessionActive(expiresAt: string) {
  if (!(Date.parse(expiresAt) > Date.now())) throw new ExpiredSession();
}

export async function accountTransaction(
  access: Session,
  mode: "share" | "update" | "list",
  run: (tx: AppDatabase, actor: Actor) => Promise<Response>,
) {
  const { db, close } = createDbClient();
  try {
    const attempt = () => db.transaction(async tx => {
      // Khóa tài khoản trước đơn, giỏ hoặc phiếu. Khi tạo mới, tuần tự hóa theo người gửi.
      const [actor] = await tx.select({ id: users.id, role: users.roleCode }).from(users).where(and(
        eq(users.id, access.user.id), eq(users.roleCode, access.user.role),
        eq(users.authVersion, access.authVersion), eq(users.emailVerified, true),
      )).for(mode === "update" ? "update" : "share");
      if (!actor) throw new ExpiredSession();
      assertSessionActive(access.expiresAt);
      const response = await run(tx, actor);
      // Hết phiên khi chờ khóa nghiệp vụ hoặc ghi mốc thì hoàn tác cả giao dịch.
      assertSessionActive(access.expiresAt);
      return response;
    }, mode === "list" ? { isolationLevel: "repeatable read" } : undefined);
    const result = await attempt().catch((error: unknown) => {
      // Chỉ đọc lại danh sách một lần nếu quyền đổi khi chờ khóa tài khoản.
      const cause = error instanceof Error ? error.cause ?? error : error;
      if (mode === "list" && cause && typeof cause === "object" && "code" in cause && cause.code === "40001") return attempt();
      throw error;
    });
    return withSessionCookie(result, access);
  } catch (error) {
    if (error instanceof ExpiredSession) return json({ error: "Vui lòng đăng nhập lại." }, 401);
    throw error;
  } finally {
    await close();
  }
}
