import { requireAccount, requirePermission } from "../../server/auth/permissions";
import { withSessionCookie } from "../../server/auth/session";
import { catalogQuery, readCatalog, readProduct } from "../../server/catalog/read";
import { createDbClient } from "../../server/db/client";
import { json } from "../../server/http";

export const config = { path: "/api/products" };

export default async function handle(request: Request) {
  if (request.method !== "GET") return json({ error: "Phương thức không được hỗ trợ." }, 405, { allow: "GET" });
  try {
    const params = new URL(request.url).searchParams;
    const saved = params.get("saved") === "1";
    const access = saved ? await requireAccount(request, "favorites.own") : await requirePermission(request, "content.read");
    if (access instanceof Response) return access;
    if (saved && !params.has("id") && params.getAll("saved").length === 1) params.delete("saved");
    const query = catalogQuery(params);
    if (!query) return withSessionCookie(json({ error: "Điều kiện tìm kiếm không hợp lệ." }, 400), access);
    const { db, close } = createDbClient();
    try {
      const data = "id" in query ? await readProduct(db, query.id) : await readCatalog(db, query, saved ? access.user.id : undefined);
      const response = data ? json(data) : json({ error: "Không tìm thấy sản phẩm." }, 404);
      return withSessionCookie(response, access);
    } finally {
      await close();
    }
  } catch {
    return json({ error: "Chưa tải được sản phẩm. Vui lòng thử lại." }, 503);
  }
}
