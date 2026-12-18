import { createHash } from "node:crypto";
import { and, count, desc, eq } from "drizzle-orm";
import { requirePermission } from "../../server/auth/permissions";
import { withSessionCookie } from "../../server/auth/session";
import { createDbClient } from "../../server/db/client";
import { users } from "../../server/db/schema";
import { json } from "../../server/http";

export const config = { path: "/api/admin-customers" };

function positiveInteger(params: URLSearchParams, name: string, fallback: number, max: number) {
  const values = params.getAll(name);
  if (!values.length) return fallback;
  if (values.length !== 1 || !/^[1-9]\d*$/.test(values[0])) return null;
  const value = Number(values[0]);
  return value <= max ? value : null;
}

export default async function handle(request: Request) {
  if (request.method !== "GET") {
    return json({ error: "Phương thức không được hỗ trợ." }, 405, { allow: "GET" });
  }
  try {
    const access = await requirePermission(request, "customers.list");
    if (access instanceof Response) return access;

    const params = new URL(request.url).searchParams;
    const page = positiveInteger(params, "page", 1, 1000000);
    const pageSize = positiveInteger(params, "pageSize", 10, 50);
    if (!page || !pageSize) return withSessionCookie(json({ error: "Thông số phân trang không hợp lệ." }, 400), access);

    const { db, close } = createDbClient();
    try {
      // Kiểm tra quyền, đếm và đọc trang trong cùng một ảnh chụp dữ liệu.
      const result = await db.transaction(async tx => {
        const [actor] = await tx.select({ id: users.id }).from(users).where(and(
          eq(users.id, access.user.id), eq(users.roleCode, access.user.role),
          eq(users.authVersion, access.authVersion), eq(users.emailVerified, true),
        ));
        if (!actor) return null;
        const isCustomer = eq(users.roleCode, "CUSTOMER");
        const [{ total }] = await tx.select({ total: count() }).from(users).where(isCustomer);
        const rows = await tx.select({
          fullName: users.fullName, email: users.email, createdAt: users.createdAt,
          accountType: users.accountType, major: users.major, studentId: users.studentId,
        }).from(users).where(isCustomer).orderBy(desc(users.createdAt), desc(users.id))
          .limit(pageSize).offset((page - 1) * pageSize);
        const customers = rows.map(({ major, studentId, ...customer }) =>
          customer.accountType === "MEMBER" ? { ...customer, major, studentId } : customer);
        return { customers, total, page, pageSize };
      }, { isolationLevel: "repeatable read", accessMode: "read only" });
      if (!result) return json({ error: "Vui lòng đăng nhập lại." }, 401);
      const etag = '"' + createHash("sha256").update(JSON.stringify(result)).digest("hex") + '"';
      const response = request.headers.get("if-none-match") === etag
        ? json(undefined, 304, { etag })
        : json(result, 200, { etag });
      return withSessionCookie(response, access);
    } finally {
      await close();
    }
  } catch {
    return json({ error: "Chưa thể tải danh sách. Vui lòng thử lại." }, 503);
  }
}
