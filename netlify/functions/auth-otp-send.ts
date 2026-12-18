import { badInput, lookupAccount, readAuth } from "../../server/auth/otp";
import { neonAuth } from "../../server/auth/session";
import { json } from "../../server/http";

export const config = {
  path: "/api/auth-otp-send",
  rateLimit: { windowLimit: 3, windowSize: 60, aggregateBy: ["ip", "domain"] },
};

export default async function handle(request: Request) {
  try {
    const input = await readAuth(request, config.path);
    if (input instanceof Response) return input;
    const { data, email } = input;
    if (Object.keys(data).length !== 2 || (data.purpose !== "sign-in" && data.purpose !== "forget-password")) return badInput();
    const login = data.purpose === "sign-in";
    const { customer, staff } = await lookupAccount(email);
    const provider = neonAuth(request);
    if (login ? customer : staff) {
      const result = login
        ? provider.call("/email-otp/send-verification-otp", { email, type: "sign-in" })
        : provider.call("/email-otp/request-password-reset", { email });
      await result.catch(() => null);
    }
    // Netlify giới hạn theo IP. Không để kết quả theo từng địa chỉ tiết lộ nhóm tài khoản.
    return json({ success: true }, 202);
  } catch {
    return json({ error: "Chưa thể xử lý yêu cầu gửi mã." }, 503);
  }
}
