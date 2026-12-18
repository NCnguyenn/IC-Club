import { googleLogin } from "../../server/auth/oauth";
import { badInput, denied, hasStaffPassword, invalidateStaffSessions, lookupAccount, readAuth } from "../../server/auth/otp";
import { finishLogin, neonAuth } from "../../server/auth/session";
import { json } from "../../server/http";

export const config = {
  path: ["/api/auth", "/api/auth-google", "/api/auth-google/callback"],
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ["ip", "domain"] },
};

export default async function handle(request: Request) {
  try {
    const path = new URL(request.url).pathname;
    if (path === "/api/auth-google" || path === "/api/auth-google/callback") return await googleLogin(request);
    const input = await readAuth(request, config.path[0]);
    if (input instanceof Response) return input;
    const { data, email } = input;
    const { action, password, otp } = data;
    const validOtp = typeof otp === "string" && /^[0-9]{6}$/.test(otp);
    const only = (...keys: string[]) => Object.keys(data).every(key => ["action", "email", ...keys].includes(key));
    const provider = neonAuth(request);
    if (action === "verify-otp") {
      if (!validOtp || !only("otp")) return badInput();
      const { customer, uid, version } = await lookupAccount(email);
      if (!customer) return denied();
      const result = await provider.call("/sign-in/email-otp", { email, otp }).catch(() => null);
      if (!result?.ok) return denied();
      const login = await finishLogin(request, result, "otp", { email, uid, version });
      return login.status === 401 || login.status === 403 ? denied() : login;
    }

    if (action !== "staff-login" && action !== "staff-reset-password") return badInput();
    const reset = action === "staff-reset-password";
    if (typeof password !== "string" || [...password].length < 8 || password.length > 128 ||
      (reset ? !validOtp || !only("otp", "password") : !only("password"))) return badInput();
    const { staff } = await lookupAccount(email);
    if (!staff) return denied();
    if (reset) {
      const result = await provider.call("/email-otp/reset-password", { email, otp, password }).catch(() => null);
      if (!result?.ok || (await result.json())?.success !== true || !await invalidateStaffSessions(staff)) return denied();
      return json({ success: true });
    }
    if (!await hasStaffPassword(staff.uid, staff.version)) return denied();
    const result = await provider.call("/sign-in/email", { email, password, rememberMe: false }).catch(() => null);
    if (!result?.ok) return denied();
    const login = await finishLogin(request, result, "password", { email, uid: staff.uid, version: staff.version });
    return login.status === 401 || login.status === 403 ? denied() : login;
  } catch {
    return json({ error: "Không thể xác thực. Vui lòng thử lại." }, 503);
  }
}
