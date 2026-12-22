import { afterEach, beforeEach, expect, it, vi } from "vitest";
import google, { config } from "../netlify/functions/auth";

const { call, currentSession, finishLogin } = vi.hoisted(() => ({
  call: vi.fn(), currentSession: vi.fn(), finishLogin: vi.fn(),
}));
vi.mock("../server/auth/session", () => ({ currentSession, finishLogin, neonAuth: () => ({ call }) }));

const origin = "https://preview.example.test";
const start = origin + "/api/auth-google";
const authorize = "https://accounts.google.com/o/oauth2/v2/auth?state=provider";
const challenge = "__Secure-neon-auth.session_challenge=opaque%2Bsigned";
const local = "__Host-btec-oauth-challenge";
const destination = "/yeu-cau?ma=HT-0002#tin";
const session = "__Host-btec-session=app-session; Path=/; HttpOnly; Secure; SameSite=Lax";

beforeEach(() => {
  vi.stubEnv("AUTH_PROOF_SECRET", "t".repeat(32));
  currentSession.mockResolvedValue(null);
});
afterEach(() => {
  vi.resetAllMocks();
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

function provider(url = authorize, cookie = challenge) {
  return Response.json({ url, redirect: false }, {
    headers: { "set-cookie": cookie + "; Path=/; HttpOnly; Secure; SameSite=None" },
  });
}

async function begin(target = destination, cookie = challenge) {
  call.mockResolvedValueOnce(provider(authorize, cookie));
  const params = new URLSearchParams({ tiep: target, callbackURL: "https://outside.test" });
  const response = await google(new Request(start + "?" + params, { headers: { "sec-fetch-site": "same-origin" } }));
  expect(response.status).toBe(303);
  const body = call.mock.calls.at(-1)![1];
  const callback = new URL(body.callbackURL);
  const header = response.headers.getSetCookie()[0];
  return { response, body, callback, header, cookie: header.split(";")[0] };
}

function complete(callback: URL, cookie: string, query = "neon_auth_session_verifier=one%2Btime") {
  return google(new Request(callback + (callback.search ? "&" : "?") + query,
    { headers: { cookie, "sec-fetch-site": "cross-site" } }));
}

function expectClean(response: Response, location: string) {
  expect(response.status).toBe(303);
  expect(response.headers.get("location")).toBe(location);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(response.headers.get("referrer-policy")).toBe("no-referrer");
  expect(response.headers.getSetCookie()).toContainEqual(expect.stringMatching(/^__Host-btec-oauth-challenge=;.*Max-Age=0/));
  expect(response.body).toBeNull();
}

it("định tuyến Google và callback vào Function có giới hạn tần suất", () => {
  expect(config).toMatchObject({
    path: ["/api/auth", "/api/auth-google", "/api/auth-google/callback"],
    rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ["ip", "domain"] },
  });
});

it("không khởi tạo Google khi còn tham số chọn tư cách cũ", async () => {
  const response = await google(new Request(start + "?accountType=MEMBER", { headers: { origin } }));
  expect(response.status).toBe(400);
  expect(call).not.toHaveBeenCalled();
});

it("chỉ khởi tạo bằng GET từ ứng dụng và khi chưa có phiên", async () => {
  expect((await google(new Request(start, { method: "POST" }))).status).toBe(405);
  const invalid: HeadersInit[] = [{}, { origin: "https://outside.test" }, { "sec-fetch-site": "cross-site", origin }];
  for (const headers of invalid) {
    expect((await google(new Request(start, { headers }))).status).toBe(403);
  }
  const insecure = start.replace("https:", "http:");
  expect((await google(new Request(insecure, { headers: { "sec-fetch-site": "same-origin" } }))).status).toBe(403);
  vi.stubEnv("APP_ENV", "production");
  const localhost = new Request("https://localhost/api/auth-google", { headers: { "sec-fetch-site": "same-origin" } });
  expect((await google(localhost)).status).toBe(403);
  currentSession.mockResolvedValue({ user: { role: "CUSTOMER" } });
  expect((await google(new Request(start, { headers: { origin } }))).status).toBe(403);
  expect(call).not.toHaveBeenCalled();
});

it("chỉ gửi nonce tới callback cố định, giữ đích trong cookie bảo vệ", async () => {
  const { response, body, callback, header } = await begin();
  expect(call.mock.calls[0][0]).toBe("/sign-in/social");
  expect(body).toMatchObject({ provider: "google", disableRedirect: true });
  expect(JSON.stringify(body)).not.toMatch(/tiep|outside|yeu-cau|HT-0002|#tin|CUSTOMER/);
  expect(callback.origin + callback.pathname).toBe(start + "/callback");
  expect([...callback.searchParams.keys()]).toEqual(["state"]);
  expect(callback.searchParams.get("state")).toMatch(/^[\w-]{32,}$/);
  expect((await begin()).callback.href).not.toBe(callback.href);
  expect(response.headers.get("location")).toBe(authorize + "#");
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(response.headers.get("referrer-policy")).toBe("no-referrer");
  expect(response.headers.getSetCookie()).toHaveLength(1);
  for (const part of [local + "=", "Path=/", "HttpOnly", "Secure", "SameSite=Lax", "Max-Age=300"]) {
    expect(header).toContain(part);
  }
  expect(header).not.toMatch(/Domain=|opaque/);
});

it("từ chối đích giả mạo, thiếu challenge và lỗi dịch vụ", async () => {
  for (const response of [provider("https://accounts.google.com.outside.test/"), provider("http://accounts.google.com/"),
    provider("blob:https://accounts.google.com/fake"),
    provider(authorize, "other=secret"), Response.json({ error: "sensitive" }, { status: 500 })]) {
    call.mockResolvedValueOnce(response);
    expectClean(await google(new Request(start, { headers: { origin } })), "/dang-nhap?loi=google");
  }
});

it.each(["/admin/san-pham", "/admin/don-hang", "/admin/phieu?ma=HT-0003", "/dat-lam-rieng", "/ho-tro-ky-thuat?san-pham=robot",
  "/yeu-cau?ma=YC-0001#khoa=thu-nghiem"])("giữ đích nội bộ %s sau xác thực", async target => {
  const { callback, cookie, body } = await begin(target);
  expect(JSON.stringify(body)).not.toMatch(/thu-nghiem|YC-0001|san-pham|yeu-cau/);
  call.mockResolvedValueOnce(Response.json({ session: {}, user: {} }));
  finishLogin.mockResolvedValueOnce(Response.json({ success: true }, { headers: { "set-cookie": session } }));
  expectClean(await complete(callback, cookie, "neon_auth_session_verifier=valid"), target);
});

it.each(["challenge", "challange"])("đổi verifier bằng đúng cookie Neon session_%s", async key => {
  const token = challenge.replace("challenge", key);
  const { callback, cookie } = await begin(destination, token);
  const exchange = Response.json({ session: {}, user: {} });
  call.mockResolvedValueOnce(exchange);
  finishLogin.mockResolvedValueOnce(Response.json({ success: true }, { headers: { "set-cookie": session } }));
  const response = await complete(callback, "other=private; " + cookie,
    "neon_auth_session_verifier=one%2Btime&tiep=//outside.test&accountType=CUSTOMER");
  expect(call).toHaveBeenLastCalledWith("/get-session?neon_auth_session_verifier=one%2Btime", undefined, undefined,
    { cookie: token, "x-neon-auth-middleware": "true" });
  expect(finishLogin).toHaveBeenCalledWith(expect.any(Request), exchange, "google", {oauthExpiresAt:expect.any(Number)});
  expectClean(response, destination);
  expect(response.headers.getSetCookie()).toContain(session);
});

it("callback sai phương thức xóa thử thách, không gọi Neon", async () => {
  const response = await google(new Request(start + "/callback", { method: "POST" }));
  expect(response.status).toBe(405);
  expect(response.headers.get("allow")).toBe("GET");
  expect(response.headers.getSetCookie()).toContainEqual(expect.stringMatching(/^__Host-btec-oauth-challenge=;.*Max-Age=0/));
  expect(call).not.toHaveBeenCalled();
});

it("không chuyển hướng ngoài, tới API hoặc tới trang đăng nhập lồng nhau", async () => {
  for (const target of ["//outside.test", "/%2Foutside.test", "/api/me", "/dang-nhap?tiep=/", "/?a=\\b", "/#\ntin"]) {
    const { callback, cookie } = await begin(target);
    call.mockResolvedValueOnce(Response.json({}));
    finishLogin.mockResolvedValueOnce(Response.json({ success: true }, { headers: { "set-cookie": session } }));
    expectClean(await complete(callback, cookie), "/");
    expect(finishLogin).toHaveBeenLastCalledWith(expect.any(Request), expect.any(Response), "google", {oauthExpiresAt:expect.any(Number)});
  }
});

it("từ chối cookie giả, thiếu, khác giao dịch, hết hạn hoặc callback sai tham số trước khi gọi Neon", async () => {
  vi.useFakeTimers();
  const { callback, cookie } = await begin("/");
  for (const invalid of ["", cookie + "a", cookie + "; " + cookie, (await begin("/")).cookie]) {
    expectClean(await complete(callback, invalid), "/dang-nhap?loi=google");
  }
  const other = new URL(callback);
  other.searchParams.set("state", "wrong");
  expectClean(await complete(other, cookie), "/dang-nhap?loi=google");
  other.search = "";
  expectClean(await complete(other, cookie), "/dang-nhap?loi=google");
  other.search = callback.search;
  other.hostname = "outside.test";
  expectClean(await complete(other, cookie), "/dang-nhap?loi=google");
  for (const query of ["state=x", "state=x&neon_auth_session_verifier=a", "neon_auth_session_verifier=",
    "neon_auth_session_verifier=%0A", "neon_auth_session_verifier=" + "x".repeat(1025),
    "neon_auth_session_verifier=a&neon_auth_session_verifier=b", "error=denied&neon_auth_session_verifier=a"]) {
    expectClean(await complete(callback, cookie, query), "/dang-nhap?loi=google");
  }
  vi.advanceTimersByTime(300_000);
  expectClean(await complete(callback, cookie), "/dang-nhap?loi=google");
  expect(call).toHaveBeenCalledTimes(2);
  expect(finishLogin).not.toHaveBeenCalled();
});

it("sau callback thành công, tải lại URL không còn cookie giao dịch không cấp phiên mới", async () => {
  const { callback, cookie } = await begin("/");
  call.mockResolvedValueOnce(Response.json({}));
  finishLogin.mockResolvedValueOnce(Response.json({ success: true }, { headers: { "set-cookie": session } }));
  expectClean(await complete(callback, cookie), "/");
  const again = await complete(callback, session.split(";")[0]);
  expectClean(again, "/dang-nhap?loi=google");
  expect(again.headers.getSetCookie()).toHaveLength(1);
  expect(call).toHaveBeenCalledTimes(2);
  expect(finishLogin).toHaveBeenCalledTimes(1);
});

it("không cấp phiên khi Neon từ chối verifier đã dùng hoặc xảy ra lỗi mạng", async () => {
  const { callback, cookie } = await begin();
  call.mockResolvedValueOnce(Response.json({ error: "sensitive" }, { status: 401 }))
    .mockRejectedValueOnce(new Error("sensitive"));
  for (let i = 0; i < 2; i++) {
    const response = await complete(callback, cookie);
    expectClean(response, "/dang-nhap?loi=google&tiep=" + encodeURIComponent(destination));
    expect(response.headers.getSetCookie()).toHaveLength(1);
  }
  expect(finishLogin).not.toHaveBeenCalled();
});

it.each([[401, "google"], [403, "mat-khau"]] as const)("chỉ hướng dẫn dùng mật khẩu khi đã xác minh (%i)", async (status, error) => {
  const { callback, cookie } = await begin();
  call.mockResolvedValueOnce(Response.json({}));
  finishLogin.mockResolvedValueOnce(Response.json({ error: "private" }, { status }));
  const response = await complete(callback, cookie);
  expectClean(response, "/dang-nhap?loi=" + error + "&tiep=" + encodeURIComponent(destination));
  expect(response.headers.getSetCookie()).toHaveLength(1);
});

it("chỉ cho phép bước khởi tạo trung gian trên đúng nhánh Neon với một mã tạm", async () => {
  const base = "https://ep-demo.neonauth.c-4.ap-southeast-1.aws.neon.tech/neondb/auth";
  vi.stubEnv("NEON_AUTH_BASE_URL", base);
  const init = base + "/sign-in/social/init?token=test";
  for (const url of [init, init.replace("ep-demo", "ep-other"), init.replace("/init", "/other"),
    init + "&redirect=https://example.test", init.replace("?token=test", "")]) {
    call.mockResolvedValueOnce(provider(url));
    const r = await google(new Request(start, {headers:{origin}}));
    expect(r.headers.get("location")).toBe(url === init ? init + "#" : "/dang-nhap?loi=google");
  }
});
