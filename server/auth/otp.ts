import { and, eq, sql } from "drizzle-orm";
import { createDbClient } from "../db/client";
import { users } from "../db/schema";
import { json, readJson } from "../http";
import { currentSession, sameOrigin, withSessionCookie } from "./session";
import { proofSecret } from "./proof";
import { verifiedIdentity } from "./roles";

export const badInput = () => json({ error: "Kiểm tra lại thông tin đã nhập." }, 400);
export const denied = () => json({ error: "Không thể xác thực. Hãy kiểm tra thông tin và lối đăng nhập." }, 401);

export async function readAuth(request: Request, limitedPath: string) {
  // Netlify có thể chuyển cả đường dẫn có dấu / cuối tới cùng Function.
  if (new URL(request.url).pathname !== limitedPath) return json({ error: "Không tìm thấy đường dẫn." }, 404);
  if (request.method !== "POST") return json({ error: "Phương thức không được hỗ trợ." }, 405, { allow: "POST" });
  if (!sameOrigin(request)) return json({ error: "Nguồn yêu cầu không hợp lệ." }, 403);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return json({ error: "Vui lòng gửi dữ liệu JSON." }, 415);
  }
  const input = await readJson(request, 4096).catch(() => null);
  if (input instanceof Response) return input;
  if (!input || typeof input !== "object" || Array.isArray(input)) return badInput();
  const data = input as Record<string, unknown>;
  const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return badInput();
  proofSecret();
  const current = await currentSession(request);
  if (current) return withSessionCookie(json({ error: "Vui lòng đăng xuất trước khi dùng tài khoản khác." }, 403), current);
  return { data, email };
}

export async function lookupAccount(email: string) {
  const { db, close } = createDbClient("read");
  try {
    const rows = await db.select({
      uid: users.neonAuthId, role: users.roleCode, version: users.authVersion, verified: sql<boolean>`${verifiedIdentity}`,
    }).from(users).where(sql`lower(btrim(${users.email})) = ${email}`).limit(2);
    if (rows.length > 1) return { staff: null, customer: false };
    const account = rows[0];
    const customer = !account || account.role === "CUSTOMER";
    const staff = account?.verified && (account.role === "ADMIN" || account.role === "SUB_ADMIN") ? account : null;
    return { staff, customer, uid: account?.uid, version: account?.version };
  } finally {
    await close();
  }
}

// Chỉ dùng mật khẩu được thiết lập sau khi được cấp quyền quản trị.
export async function hasStaffPassword(uid: string, version: number) {
  const { db, close } = createDbClient("read");
  try {
    const [row] = await db.select({ id: users.id }).from(users).where(and(
      eq(users.neonAuthId, uid), eq(users.authVersion, version),
      sql`exists (select 1 from neon_auth.account a
        where a."userId" = ${users.neonAuthId} and a."providerId" = 'credential'
        and a.password is not null and a."updatedAt" >= ${users.updatedAt})`,
    ));
    return !!row;
  } finally {
    await close();
  }
}

export async function invalidateStaffSessions(staff: { uid: string; role: string; version: number }) {
  const { db, close } = createDbClient();
  try {
    const changed = await db.update(users).set({ authVersion: sql`${users.authVersion} + 1` })
      .where(and(eq(users.neonAuthId, staff.uid), eq(users.roleCode, staff.role),
        eq(users.emailVerified, true), eq(users.authVersion, staff.version))).returning({ id: users.id });
    return changed.length === 1;
  } finally {
    await close();
  }
}
