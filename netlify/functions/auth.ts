import { neonAuth, sameOrigin, sessionCookie } from "../../server/auth/session";
import { json } from "../../server/http";

export const config = {
  path: "/api/auth",
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ["ip", "domain"] },
};

async function credentials(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const bytes = new Uint8Array(4096);
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (size + value.length > bytes.length) {
      await reader.cancel();
      return json({ error: "Dữ liệu gửi quá lớn." }, 413);
    }
    bytes.set(value, size);
    size += value.length;
  }
  const { action, name, email, password } = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(0, size)));
  if (typeof email !== "string" || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    || typeof password !== "string" || [...password].length < 15 || password.length > 128) return null;
  const fields = { email: email.trim(), password };
  if (action === "login") return fields;
  if (action === "register" && typeof name === "string" && name.trim() && name.length <= 120) {
    return { ...fields, name: name.trim() };
  }
  return null;
}

export default async function handle(request: Request) {
  if (request.method !== "POST") {
    return json({ error: "Phương thức không được hỗ trợ." }, 405, { allow: "POST" });
  }
  if (!sameOrigin(request)) return json({ error: "Nguồn yêu cầu không hợp lệ." }, 403);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return json({ error: "Vui lòng gửi dữ liệu JSON." }, 415);
  }
  const fields = await credentials(request).catch(() => null);
  if (fields instanceof Response) return fields;
  if (!fields) return json({ error: "Kiểm tra họ tên, email và mật khẩu từ 15 đến 128 ký tự." }, 400);
  const register = "name" in fields;
  try {
    const auth = neonAuth(request);
    const response = await auth.call(register ? "/sign-up/email" : "/sign-in/email", fields);
    if (response.status === 429) return json({ error: "Quá nhiều yêu cầu. Vui lòng thử lại sau." }, 429);
    if (response.status >= 500) return json({ error: "Dịch vụ xác thực tạm gián đoạn. Vui lòng thử lại." }, 502);
    if (!response.ok) {
      return register
        ? json({ error: "Không thể đăng ký. Kiểm tra thông tin hoặc đăng nhập nếu đã có tài khoản." }, 400)
        : json({ error: "Kiểm tra email, mật khẩu và trạng thái xác minh email." }, 401);
    }
    const { token, user } = await response.json();
    if (typeof user?.emailVerified !== "boolean") return json({ error: "Phản hồi xác thực không hợp lệ." }, 502);
    if (register && auth.requireVerification) return json({ verificationRequired: true });
    if (register && token === null) return json({ loginRequired: true });
    if (auth.requireVerification && !user.emailVerified) return json({ error: "Vui lòng xác minh email trước khi đăng nhập." }, 403);
    if (!token) return json({ error: "Chưa thể tạo phiên đăng nhập." }, 502);
    return json({ success: true }, 200, { "set-cookie": sessionCookie(response) });
  } catch {
    return json({ error: "Không thể xác thực. Vui lòng thử lại." }, 503);
  }
}
