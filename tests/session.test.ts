import { resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import auth, { config } from "../netlify/functions/auth";
import me from "../netlify/functions/me";
import * as schema from "../server/db/schema";
import { safeDestination } from "../web/src/auth/client";

const client = new PGlite();
const db = drizzle(client, { schema });
vi.mock("../server/db/client", () => ({
  createDbClient: () => ({ db, close: async () => {} }),
}));

const origin = "https://preview.example.test";
const upstream = "https://ep-test.neonauth.ap-southeast-1.aws.neon.tech/neondb/auth";
const neonCookie = "__Secure-neon-auth.session_token=opaque%2Bsigned";
const cookie = "__Host-btec-session=opaque%2Bsigned";
const signup = {
  action: "register", name: "Khách thử", email: "demo@example.test",
  password: "mật khẩu thử dài hơn 15",
};
const remote = vi.fn<typeof fetch>();

function request(method = "GET", payload?: unknown, token = "", source = origin) {
  return new Request(origin + (method === "POST" ? "/api/auth" : "/api/me"), {
    method,
    headers: { origin: source, cookie: token, "content-type": "application/json" },
    body: payload ? JSON.stringify(payload) : undefined,
  });
}

function session(id: string, verified = false, expires = Date.now() + 3600000) {
  return {
    user: { id, name: signup.name, email: id + "@example.test", emailVerified: verified, role: "admin" },
    session: { userId: id, token: "never-serialize", expiresAt: new Date(expires).toISOString() },
  };
}

beforeAll(async () => {
  await migrate(db, { migrationsFolder: resolve(import.meta.dirname, "../drizzle") });
  await db.insert(schema.roles).values([
    { code: "CUSTOMER", name: "Khách" }, { code: "SUB_ADMIN", name: "Phó Admin" },
  ]);
});
beforeEach(() => {
  remote.mockReset();
  vi.stubGlobal("fetch", remote);
  vi.stubEnv("NEON_AUTH_BASE_URL", upstream);
  vi.stubEnv("NEON_AUTH_REQUIRE_EMAIL_VERIFICATION", "false");
});
afterAll(async () => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  await client.close();
});

describe("A01 — chỉ quay về trang nội bộ", () => {
  it.each(["/tai-khoan", "/theo-doi-yeu-cau.html?nguon=a#ma=abc", "/yeu-cau?ma=HT-0002#tin"])(
    "giữ nguyên %s", (target) => expect(safeDestination(target)).toBe(target),
  );
  it.each([null, "https://outside.test", "//outside.test", "/\\outside.test", "/%2foutside.test",
    "/%252Foutside.test", "/..//outside.test", "/%2e%2e//outside.test", "/\noutside.test",
    "javascript:alert(1)", "/dang-nhap?tiep=//outside.test", "/.netlify/functions/me", "/api/me", "/admin"])(
    "từ chối %s", (target) => expect(safeDestination(target)).toBe("/"),
  );
});

describe("A02 — đăng ký và đăng nhập bằng Neon Auth", () => {
  it("chấp nhận hostname Neon có cell số và gọi đúng API", async () => {
    const cell = upstream.replace(".neonauth.", ".neonauth.c-12.");
    vi.stubEnv("NEON_AUTH_BASE_URL", cell);
    remote.mockResolvedValueOnce(Response.json(null));
    expect((await me(request("GET", undefined, cookie))).status).toBe(401);
    expect(remote.mock.calls[0][0]).toBe(cell + "/get-session");
  });
  it("không gửi cookie khi cell sai định dạng hoặc hostname sai hậu tố", async () => {
    for (const base of [upstream.replace(".neonauth.", ".neonauth.c-x."),
      upstream.replace(".tech/", ".tech.example.test/"), upstream.replace("https:", "http:")]) {
      vi.stubEnv("NEON_AUTH_BASE_URL", base);
      expect((await me(request("GET", undefined, cookie))).status).toBe(503);
    }
    expect(remote).not.toHaveBeenCalled();
  });
  it("giới hạn chung tần suất tại Netlify theo tên miền và IP", () => {
    expect(config.path).toBe("/api/auth");
    expect(config.rateLimit).toMatchObject({ windowLimit: 10, windowSize: 60, aggregateBy: ["ip", "domain"] });
  });
  it("chặn yêu cầu ghi khác nguồn và thiếu Origin", async () => {
    for (const source of ["https://outside.test", "null", ""]) {
      expect((await auth(request("POST", signup, "", source))).status).toBe(403);
      expect((await me(request("DELETE", undefined, cookie, source))).status).toBe(403);
    }
    expect(remote).not.toHaveBeenCalled();
  });
  it("chặn mật khẩu 14 ký tự, tên rỗng, email sai, action lạ và body sai loại", async () => {
    for (const patch of [{ password: "a".repeat(14) }, { name: " " }, { email: "abc" }, { action: "admin" }]) {
      expect((await auth(request("POST", { ...signup, ...patch }))).status).toBe(400);
    }
    const req = request("POST", signup);
    req.headers.set("content-type", "text/plain");
    expect((await auth(req)).status).toBe(415);
    expect(remote).not.toHaveBeenCalled();
  });
  it.each(["register", "login"])("chỉ gửi trường được phép tới Neon, cookie HttpOnly cho %s", async (action) => {
    const id = randomUUID();
    const identity = session(id);
    remote.mockResolvedValueOnce(Response.json({ token: "never-serialize", user: identity.user },
      { headers: { "set-cookie": neonCookie + "; HttpOnly; Secure; Path=/; Max-Age=3600" } }));
    const password = "a".repeat(15);
    const response = await auth(request("POST", { ...signup, action, password, role: "ADMIN", emailVerified: true }));
    expect(response.ok).toBe(true);
    const [url, init] = remote.mock.calls[0];
    expect(String(url)).toBe(upstream + (action === "register" ? "/sign-up/email" : "/sign-in/email"));
    expect(new Headers(init?.headers).get("origin")).toBe(origin);
    expect(JSON.parse(String(init?.body))).toEqual({ email: signup.email, password,
      ...(action === "register" ? { name: signup.name } : {}) });
    const header = response.headers.get("set-cookie");
    for (const part of [cookie, "HttpOnly", "Secure", "Path=/", "SameSite=Lax"]) expect(header).toContain(part);
    expect(header).not.toMatch(/domain=/i);
    expect(await response.text()).not.toMatch(/never-serialize|signed|example.test/);
  });
  it("demo tắt tự đăng nhập chỉ yêu cầu đăng nhập sau đăng ký", async () => {
    remote.mockResolvedValueOnce(Response.json({ token: null, user: session(randomUUID()).user }));
    const response = await auth(request("POST", signup));
    expect(response.ok).toBe(true);
    expect(response.headers.has("set-cookie")).toBe(false);
    expect(await response.json()).toEqual({ loginRequired: true });
  });
  it("chặn đăng nhập khi bắt buộc xác minh dù Neon cấp token cho email chưa xác minh", async () => {
    vi.stubEnv("NEON_AUTH_REQUIRE_EMAIL_VERIFICATION", "true");
    remote.mockResolvedValueOnce(Response.json({ token: "never-serialize", user: session(randomUUID()).user },
      { headers: { "set-cookie": neonCookie } }));
    const response = await auth(request("POST", { ...signup, action: "login" }));
    expect(response.status).toBe(403);
    expect(response.headers.has("set-cookie")).toBe(false);
    expect(await response.text()).not.toMatch(/never-serialize|signed/);
  });
  it("bật xác minh thì không cấp cookie hoặc bỏ qua lỗi gửi thư", async () => {
    vi.stubEnv("NEON_AUTH_REQUIRE_EMAIL_VERIFICATION", "true");
    remote.mockResolvedValueOnce(Response.json({ token: null, user: session(randomUUID()).user }));
    const waiting = await auth(request("POST", signup));
    expect(await waiting.json()).toMatchObject({ verificationRequired: true });
    expect(waiting.headers.has("set-cookie")).toBe(false);
    remote.mockResolvedValueOnce(Response.json({ message: "mailer internal" }, { status: 500 }));
    const failed = await auth(request("POST", signup));
    expect(failed.ok).toBe(false);
    expect(failed.headers.has("set-cookie")).toBe(false);
    expect(await failed.text()).not.toContain("mailer internal");
  });
  it.each([401, 403, 422, 429])("không lộ phản hồi gốc hoặc cấp phiên khi Neon từ chối %s", async (status) => {
    remote.mockResolvedValueOnce(Response.json({ code: "INVALID_EMAIL_OR_PASSWORD", message: "sensitive" }, { status }));
    const response = await auth(request("POST", signup));
    expect(response.ok).toBe(false);
    if (status === 429) expect(response.status).toBe(429);
    expect(response.headers.has("set-cookie")).toBe(false);
    expect(await response.text()).not.toMatch(/sensitive|INVALID_EMAIL/);
  });
});

describe("A03 — xác minh phiên và hồ sơ", () => {
  it("chuẩn hóa email trước khi tạo, so sánh và cập nhật hồ sơ", async () => {
    const id = randomUUID();
    const data = session(id);
    const email = data.user.email;
    const load = async (value: string) => {
      data.user.email = value;
      remote.mockResolvedValueOnce(Response.json(data));
      expect((await me(request("GET", undefined, cookie))).status).toBe(200);
      const [row] = await db.select().from(schema.users).where(eq(schema.users.neonAuthId, id));
      return row;
    };
    const first = await load(" " + email.toUpperCase() + " ");
    expect(first.email).toBe(email);
    expect((await load(email)).updatedAt).toEqual(first.updatedAt);
    const edited = await load("New-" + email.toUpperCase());
    expect(edited.id).toBe(first.id);
    expect(edited.email).toBe("new-" + email);
  });
  it.each([401, 403])("đăng xuất xóa cookie cả khi Neon báo phiên không còn hợp lệ (%s)", async status => {
    remote.mockResolvedValueOnce(new Response(null, { status }));
    const response = await me(request("DELETE", undefined, cookie));
    expect(response.status).toBe(200);
    expect(response.headers.get("set-cookie")).toMatch(/^__Host-btec-session=;.*Max-Age=0/);
    expect(await response.json()).toEqual({ success: true });
  });
  it("Guest nhận 401, không gọi Neon, không lưu đệm", async () => {
    const response = await me(request());
    expect(response.status).toBe(401);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(remote).not.toHaveBeenCalled();
  });
  it("không chấp nhận phiên sai chủ, hết hạn, bị thu hồi hoặc chưa xác minh khi bắt buộc", async () => {
    const id = randomUUID();
    const wrong = session(id, true);
    wrong.session.userId = randomUUID();
    vi.stubEnv("NEON_AUTH_REQUIRE_EMAIL_VERIFICATION", "true");
    for (const value of [wrong, session(id, true, Date.now() - 1000), null, session(id)]) {
      remote.mockResolvedValueOnce(Response.json(value));
      expect((await me(request("GET", undefined, cookie))).status).toBe(401);
    }
    expect(await db.select().from(schema.users).where(eq(schema.users.neonAuthId, id))).toHaveLength(0);
  });
  it("demo không cần SMTP, một ID chỉ tạo một Customer, không suy quyền từ email hoặc Neon", async () => {
    const id = randomUUID();
    const data = session(id);
    vi.stubEnv("INITIAL_ADMIN_EMAIL", data.user.email);
    remote.mockImplementation(async () => Response.json(data));
    const load = () => me(request("GET", undefined, cookie + "; other=private"));
    const responses = await Promise.all([load(), load(), load()]);
    const rows = await db.select().from(schema.users).where(eq(schema.users.neonAuthId, id));
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ roleCode: "CUSTOMER", emailVerified: false });
    for (const response of responses) {
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({
        user: { id: rows[0].id, fullName: signup.name, email: data.user.email, role: "CUSTOMER", emailVerified: false },
        expiresAt: data.session.expiresAt,
      });
    }
    expect(new Headers(remote.mock.calls[0][1]?.headers).get("cookie")).toBe(neonCookie);
    await db.update(schema.users).set({ roleCode: "SUB_ADMIN" }).where(eq(schema.users.neonAuthId, id));
    expect(await (await load()).json()).toMatchObject({ user: { role: "SUB_ADMIN" } });
  });
  it("nhận người đã xác minh khi bật yêu cầu xác minh", async () => {
    vi.stubEnv("NEON_AUTH_REQUIRE_EMAIL_VERIFICATION", "true");
    remote.mockResolvedValueOnce(Response.json(session(randomUUID(), true)));
    expect(await (await me(request("GET", undefined, cookie))).json()).toMatchObject({
      user: { role: "CUSTOMER", emailVerified: true },
    });
  });
  it("thiếu cấu hình hoặc lỗi mạng phải đóng quyền và giấu lỗi nội bộ", async () => {
    remote.mockRejectedValueOnce(new Error("private internal error"));
    const failed = await me(request("GET", undefined, cookie));
    expect(failed.status).toBeGreaterThanOrEqual(500);
    expect(await failed.text()).not.toContain("private");
    vi.stubEnv("NEON_AUTH_BASE_URL", "");
    expect((await auth(request("POST", signup))).status).toBeGreaterThanOrEqual(500);
    expect(remote).toHaveBeenCalledTimes(1);
  });
  it("Neon lỗi khi đăng xuất thì báo lỗi và giữ cookie để thử lại", async () => {
    remote.mockResolvedValueOnce(Response.json({ message: "private" }, { status: 500 }));
    const response = await me(request("DELETE", undefined, cookie));
    expect(response.status).toBeGreaterThanOrEqual(500);
    expect(response.headers.has("set-cookie")).toBe(false);
    expect(await response.json()).toEqual({ error: expect.not.stringContaining("private") });
  });
  it("đăng xuất thu hồi phiên Neon và xóa cookie", async () => {
    remote.mockResolvedValueOnce(Response.json({ success: true }));
    const response = await me(request("DELETE", undefined, cookie));
    expect(response.ok).toBe(true);
    expect(String(remote.mock.calls[0][0])).toBe(upstream + "/sign-out");
    expect(new Headers(remote.mock.calls[0][1]?.headers).get("cookie")).toBe(neonCookie);
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
  });
});
