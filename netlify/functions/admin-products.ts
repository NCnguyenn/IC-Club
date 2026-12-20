import { and, eq } from "drizzle-orm";
import { requirePermission } from "../../server/auth/permissions";
import { sameOrigin, withSessionCookie } from "../../server/auth/session";
import { readAdminProducts } from "../../server/catalog/read";
import { parseProductChange, saveProduct } from "../../server/catalog/write";
import { createDbClient } from "../../server/db/client";
import { users } from "../../server/db/schema";
import { json } from "../../server/http";

export const config = { path: "/api/admin-products" };

export default async function handle(request: Request) {
  const reading = request.method === "GET";
  if (!reading && request.method !== "POST" && request.method !== "PATCH") {
    return json({error:"Phương thức không được hỗ trợ."},405,{allow:"GET, POST, PATCH"});
  }
  try {
    const access = await requirePermission(request,"products.manage");
    if (access instanceof Response) return access;
    const respond = (response:Response) => withSessionCookie(response,access);
    if (!reading && !sameOrigin(request)) return respond(json({error:"Nguồn yêu cầu không hợp lệ."},403));
    const params = new URL(request.url).searchParams;
    if (!reading && params.size) return respond(json({error:"Tham số không hợp lệ."},400));
    const change = reading ? null : await parseProductChange(request);
    if (change instanceof Response) return respond(change);
    const {db,close} = createDbClient();
    try {
      if (change) return respond(await saveProduct(db, access, change));
      const result = await db.transaction(async tx => {
        const [actor] = await tx.select({ id: users.id }).from(users).where(and(
          eq(users.id, access.user.id), eq(users.roleCode, access.user.role),
          eq(users.authVersion, access.authVersion), eq(users.emailVerified, true),
        ));
        if (!actor) return null;
        return readAdminProducts(tx, params);
      }, { isolationLevel: "repeatable read", accessMode: "read only" });
      if (result === null) return json({ error: "Vui lòng đăng nhập lại." }, 401);
      if (result === 400) return respond(json({error:"Bộ lọc không hợp lệ."},400));
      if (result === 404) return respond(json({error:"Không tìm thấy sản phẩm."},404));
      return respond(json(result));
    } finally {
      await close();
    }
  } catch {
    return json({error:reading ? "Không thể tải sản phẩm." : "Không thể lưu sản phẩm. Vui lòng thử lại."},503);
  }
}
