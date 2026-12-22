import { requirePermission } from "../../server/auth/permissions";
import { changeDeputyRole, type DeputyChange } from "../../server/auth/roles";
import { sameOrigin, withSessionCookie } from "../../server/auth/session";
import { json, readJson } from "../../server/http";

export const config = { path: "/api/admin-roles" };

async function readChange(request: Request): Promise<DeputyChange | Response | null> {
  const body = await readJson(request, 1024);
  if (body instanceof Response) return body;
  if (!body || typeof body !== "object" || Object.keys(body).length !== 3) return null;
  const { action, userId, expectedUpdatedAt } = body as Record<string, unknown>;
  if (action !== "grant" && action !== "revoke") return null;
  if (typeof userId !== "string" || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(userId)) return null;
  if (typeof expectedUpdatedAt !== "string" || !Number.isFinite(Date.parse(expectedUpdatedAt))
    || new Date(expectedUpdatedAt).toISOString() !== expectedUpdatedAt) return null;
  return { action, userId: userId.toLowerCase(), expectedUpdatedAt };
}

export default async function handle(request: Request) {
  if (request.method !== "POST") {
    return json({ error: "Phương thức không được hỗ trợ." }, 405, { allow: "POST" });
  }
  if (!sameOrigin(request)) return json({ error: "Nguồn yêu cầu không hợp lệ." }, 403);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return json({ error: "Vui lòng gửi dữ liệu JSON." }, 415);
  }
  try {
    const access = await requirePermission(request, "deputy.change");
    if (access instanceof Response) return access;
    const change = await readChange(request).catch(() => null);
    const respond = (error: string, status: number) => withSessionCookie(json({ error }, status), access);
    if (change instanceof Response) return withSessionCookie(change, access);
    if (!change) return respond("Yêu cầu đổi quyền không hợp lệ.", 400);

    const result = await changeDeputyRole(access.user.id, access.authVersion, access.expiresAt, change);
    if (result === "expired") return json({ error: "Vui lòng đăng nhập lại." }, 401);
    if (result === "forbidden") return respond("Bạn không có quyền thực hiện thao tác này.", 403);
    if (result === "missing") return respond("Không tìm thấy tài khoản.", 404);
    if (result === "conflict") return respond("Vai trò hiện tại không phù hợp với thao tác này.", 409);
    return withSessionCookie(json({ success: true }), access);
  } catch {
    return json({ error: "Không thể cập nhật quyền. Vui lòng thử lại." }, 503);
  }
}
