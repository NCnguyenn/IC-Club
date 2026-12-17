import { createHash } from "node:crypto";
import { count, desc, eq } from "drizzle-orm";
import { requirePermission } from "../../server/auth/permissions";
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
    if (!page || !pageSize) return json({ error: "Thông số phân trang không hợp lệ." }, 400);

    const { db, close } = createDbClient();
    try {
      // Đọc tổng và trang trong cùng một ảnh chụp dữ liệu, tránh lệch khi đổi vai trò.
      const result = await db.transaction(async tx => {
        const isCustomer = eq(users.roleCode, "CUSTOMER");
        const [{ total }] = await tx.select({ total: count() }).from(users).where(isCustomer);
        const customers = await tx.select({
          fullName: users.fullName, email: users.email, createdAt: users.createdAt,
        }).from(users).where(isCustomer).orderBy(desc(users.createdAt), desc(users.id))
          .limit(pageSize).offset((page - 1) * pageSize);
        return { customers, total, page, pageSize };
      }, { isolationLevel: "repeatable read", accessMode: "read only" });
      const etag = '"' + createHash("sha256").update(JSON.stringify(result)).digest("hex") + '"';
      if (request.headers.get("if-none-match") === etag) return json(undefined, 304, { etag });
      return json(result, 200, { etag });
    } finally {
      await close();
    }
  } catch {
    return json({ error: "Chưa thể tải danh sách. Vui lòng thử lại." }, 503);
  }
}
