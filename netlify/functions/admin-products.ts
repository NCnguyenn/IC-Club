import { requirePermission } from "../../server/auth/permissions";
import { sameOrigin, withSessionCookie } from "../../server/auth/session";
import { accountTransaction } from "../../server/auth/transaction";
import { readAdminProducts } from "../../server/catalog/read";
import { parseProductChange, saveProduct } from "../../server/catalog/write";
import { createDbClient } from "../../server/db/client";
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
    if (reading) return await accountTransaction(access, "list", async tx => {
      const result = await readAdminProducts(tx, params);
      if (result === 400) return json({error:"Bộ lọc không hợp lệ."},400);
      if (result === 404) return json({error:"Không tìm thấy sản phẩm."},404);
      return json(result);
    });
    const change = await parseProductChange(request);
    if (change instanceof Response) return respond(change);
    const {db,close} = createDbClient();
    try {
      const result = await saveProduct(db, access, change);
      return result.status === 401 ? result : respond(result);
    } finally {
      await close();
    }
  } catch {
    return json({error:reading ? "Không thể tải sản phẩm." : "Không thể lưu sản phẩm. Vui lòng thử lại."},503);
  }
}
