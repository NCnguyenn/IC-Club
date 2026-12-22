import { requireAccount } from "../../server/auth/permissions";
import { withSessionCookie } from "../../server/auth/session";
import { changesSince } from "../../server/changes";
import { accountTransaction } from "../../server/auth/transaction";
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
    return await accountTransaction(access, "share", async tx => json(await changesSince(tx, Number(after))));
  } catch {
    return json({ error: "Chưa thể tải thay đổi. Vui lòng thử lại." }, 503);
  }
}
