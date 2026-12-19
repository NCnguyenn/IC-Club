import { currentSession, sameOrigin, signOut, withSessionCookie } from "../../server/auth/session";
import { json } from "../../server/http";

export default async function handle(request: Request) {
  try {
    if (!["GET", "DELETE"].includes(request.method)) {
      return json({ error: "Phương thức không được hỗ trợ." }, 405, { allow: "GET, DELETE" });
    }
    if (request.method !== "GET" && !sameOrigin(request)) return json({ error: "Nguồn yêu cầu không hợp lệ." }, 403);
    if (request.method === "DELETE") return await signOut(request);
    const session = await currentSession(request);
    if (!session) return json({ error: "Vui lòng đăng nhập lại." }, 401);
    const { user, expiresAt } = session;
    return withSessionCookie(json({ user, expiresAt }), session);
  } catch {
    return json({ error: "Không thể xử lý phiên. Vui lòng thử lại." }, 503);
  }
}
