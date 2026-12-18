import { createHash } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { currentSession, sameOrigin, signOut, withSessionCookie } from "../../server/auth/session";
import { createDbClient } from "../../server/db/client";
import { users } from "../../server/db/schema";
import { json, readJson } from "../../server/http";

const expired = () => json({ error: "Vui lòng đăng nhập lại." }, 401);
const field = (value: unknown, max: number) =>
  typeof value === "string" && value.length <= max && !/\p{Cc}/u.test(value) ? value.trim() : "";

export default async function handle(request: Request) {
  try {
    if (!["GET", "DELETE", "PATCH"].includes(request.method)) {
      return json({ error: "Phương thức không được hỗ trợ." }, 405, { allow: "GET, DELETE, PATCH" });
    }
    if (request.method !== "GET" && !sameOrigin(request)) return json({ error: "Nguồn yêu cầu không hợp lệ." }, 403);
    if (request.method === "DELETE") return await signOut(request);
    if (request.method === "PATCH" && request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
      return json({ error: "Vui lòng gửi dữ liệu JSON." }, 415);
    }

    const session = await currentSession(request);
    if (!session) return expired();
    const { user, expiresAt, needsMemberProfile } = session;
    const etag = '"' + createHash("sha256").update(user.id + ":" + session.profileRevision).digest("hex") + '"';
    if (request.method === "GET") return withSessionCookie(json({ user, expiresAt, needsMemberProfile }, 200, { etag }), session);

    const invalid = () => withSessionCookie(json({ error: "Kiểm tra họ tên, chuyên ngành và MSSV." }, 400), session);
    if (user.role !== "CUSTOMER") return withSessionCookie(json({ error: "Không thể cập nhật hồ sơ tại đây." }, 403), session);
    const input = await readJson(request, 2048).catch(() => null);
    if (input instanceof Response) return withSessionCookie(input, session);
    if (!input || typeof input !== "object" || Array.isArray(input)) return invalid();
    const data = input as Record<string, unknown>;
    const done = () => json({ success: true }, 200, { "set-cookie": session.clearIntent() });
    if (data.skip === true && Object.keys(data).length === 1 && needsMemberProfile) return done();
    const fullName = field(data.fullName, 120);
    const major = field(data.major, 120);
    const studentId = field(data.studentId, 40);
    if (Object.keys(data).length !== 3 || !fullName || fullName === "Khách hàng" || !major || !studentId) return invalid();
    const conflict = (status: number) => withSessionCookie(json({
      error: "Hồ sơ đã thay đổi hoặc thiếu phiên bản. Hãy tải lại trang trước khi lưu.",
    }, status), session);
    if (!request.headers.has("if-match")) return conflict(428);
    if (request.headers.get("if-match") !== etag) return conflict(412);
    const { db, close } = createDbClient();
    try {
      const changed = await db.update(users).set({
        fullName, major, studentId, accountType: "MEMBER",
        updatedAt: sql`greatest(clock_timestamp(), ${users.updatedAt} + interval '1 millisecond')`,
      })
        .where(and(eq(users.id, user.id), eq(users.roleCode, "CUSTOMER"), eq(users.authVersion, session.authVersion),
          sql`extract(epoch from ${users.updatedAt})::text = ${session.profileRevision}`))
        .returning({ id: users.id });
      return changed.length ? done() : conflict(412);
    } finally {
      await close();
    }
  } catch {
    return json({ error: "Không thể xử lý phiên. Vui lòng thử lại." }, 503);
  }
}
