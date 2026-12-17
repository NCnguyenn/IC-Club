import { currentSession, sameOrigin, signOut } from "../../server/auth/session";
import { json } from "../../server/http";

export default async function handle(request: Request) {
  try {
    if (request.method === "DELETE") {
      if (!sameOrigin(request)) return json({ error: "Nguồn yêu cầu không hợp lệ." }, 403);
      return await signOut(request);
    }
    if (request.method !== "GET") {
      return json({ error: "Phương thức không được hỗ trợ." }, 405, { allow: "GET, DELETE" });
    }
    const session = await currentSession(request);
    return session ? json(session) : json({ error: "Vui lòng đăng nhập lại." }, 401);
  } catch {
    return json({ error: "Không thể xử lý phiên. Vui lòng thử lại." }, 503);
  }
}
