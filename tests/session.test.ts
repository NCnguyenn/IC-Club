import { resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { sql } from "drizzle-orm";
import send, { config as sendConfig } from "../netlify/functions/auth-otp-send";
import { finishLogin, sessionCookie } from "../server/auth/session";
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
const signup = {
  action: "register", name: "Khách thử", email: "demo@example.test",
  password: "mật khẩu thử dài hơn 15",
};
const remote = vi.fn<typeof fetch>();

function request(method = "GET", payload?: unknown, token = "", source = origin,
  path = method === "POST" ? "/api/auth" : "/api/me") {
  return new Request(origin + path, {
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
  await client.exec('CREATE SCHEMA neon_auth; CREATE TABLE neon_auth.account ("userId" uuid, "providerId" text, "updatedAt" timestamptz, password text); CREATE TABLE neon_auth."user" (id uuid, email text, "emailVerified" boolean)');
  await db.insert(schema.roles).values([
    { code: "CUSTOMER", name: "Khách" }, { code: "SUB_ADMIN", name: "Phó Admin" },
  ]);
});
beforeEach(async () => {
  await db.delete(schema.users);
  await client.exec('DELETE FROM neon_auth.account; DELETE FROM neon_auth."user"');
  vi.stubEnv("AUTH_PROOF_SECRET", "x".repeat(40));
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

const verify = { action: "verify-otp", email: "demo@example.test", otp: "012345" };
const staffId = randomUUID();
const staff = { action: "staff-login", email: "staff@example.test", password: "x".repeat(8) };
async function makeStaff(ready = true) {
  await db.execute(sql`INSERT INTO neon_auth."user" VALUES (${staffId}, ${staff.email}, true)`);
  await db.insert(schema.users).values({ neonAuthId: staffId, fullName: "QA", roleCode: "SUB_ADMIN",
    emailVerified: true, email: staff.email, updatedAt: new Date("2026-01-01") });
  await db.execute(sql`INSERT INTO neon_auth.account VALUES (${staffId}, 'credential',
    ${ready ? "2026-02-01" : "2025-01-01"}::timestamptz, 'test')`);
}
function loginResponse(identity: ReturnType<typeof session>) {
  return Response.json({ user: identity.user, token: "never-serialize" }, { headers: { "set-cookie": neonCookie + "; HttpOnly; Secure; Path=/" } });
}
function loginMock(identity: ReturnType<typeof session>) {
  remote.mockResolvedValueOnce(loginResponse(identity)).mockResolvedValueOnce(Response.json(identity));
}
function readCookie(response: Response) {
  return response.headers.get("set-cookie")?.split(";")[0] ?? "";
}
function signed(exp = Date.now()+60000, uid: string = randomUUID(), method: "password"|"otp" = "otp") {
  return sessionCookie({ token:"opaque%2Bsigned", uid, method, version:0, exp }).split(";")[0];
}

describe("4B.3 — hợp đồng xác thực", () => {
  it("chặn đường dẫn phụ ngoài quy tắc giới hạn xác thực", async () => {
    for (const [handler, name] of [[auth, "auth"], [send, "auth-otp-send"]] as const) {
      for (const path of ["/api/" + name + "/", "/.netlify/functions/" + name]) {
        const result = await handler(request("POST", {}, "", origin, path));
        expect(result.status).toBe(404);
      }
    }
    expect(remote).not.toHaveBeenCalled();
  });
  it("tách hạn mức gửi khỏi đăng nhập, kiểm tra JSON và Origin", async () => {
    expect(config).toMatchObject({ path: ["/api/auth", "/api/auth-google", "/api/auth-google/callback"], rateLimit: { windowLimit: 10, windowSize: 60 } });
    expect(sendConfig).toMatchObject({ path: "/api/auth-otp-send",
      rateLimit: { windowLimit: 3, windowSize: 60, aggregateBy: ["ip", "domain"] } });
    for (const handler of [auth, send]) {
      const method = "POST";
      const path = handler === send ? sendConfig.path : undefined;
      for (const ref of ["https://other.test", "", "null"]) {
        expect((await handler(request(method, {}, "", ref, path))).status).toBe(403);
      }
      const r = request(method, {}, "", origin, path);
      r.headers.set("content-type", "text/plain");
      expect((await handler(r)).status).toBe(415);
    }
    expect(remote).not.toHaveBeenCalled();
  });
  it("đóng cả đăng ký mật khẩu, login cũ và dữ liệu không hợp lệ", async () => {
    for (const data of [signup, { ...signup, action: "login" }, { ...verify, otp: "1234" },
      { ...verify, otp: 123456 }, { ...verify, email: "abc" }, { ...verify, role: "ADMIN" },
      { ...staff, password: "a".repeat(7) }, { ...staff, password: "a".repeat(129) }]) {
      expect((await auth(request("POST", data))).status).toBe(400);
    }
    expect(remote).not.toHaveBeenCalled();
  });
  it("giấu địa chỉ có quyền, chỉ gửi đúng loại OTP cho đúng nhóm", async () => {
    await makeStaff();
    remote.mockImplementation(async () => Response.json({ success: true }));
    const answers = [];
    for (const purpose of ["sign-in", "forget-password"]) {
      for (const email of [staff.email, verify.email]) {
        const response = await send(request("POST", { email, purpose }, "", origin, sendConfig.path));
        answers.push([response.status, await response.text()]);
      }
    }
    expect(new Set(answers.map(x => JSON.stringify(x))).size).toBe(1);
    expect(remote.mock.calls.map(([path, opts]) => [path, JSON.parse(String(opts?.body))])).toEqual([
      [upstream + "/email-otp/send-verification-otp", { email: verify.email, type: "sign-in" }],
      [upstream + "/email-otp/request-password-reset", { email: staff.email }],
    ]);
  });
  it("chặn mã đăng nhập cho quản trị và mật khẩu cho khách trước Neon", async () => {
    await makeStaff();
    const results = [];
    for (const data of [{ ...staff, email: verify.email }, { ...verify, email: staff.email },
      { ...staff, email: verify.email, action: "staff-reset-password", otp: verify.otp }]) {
      const r = await auth(request("POST", data));
      results.push([r.status, await r.text()]);
    }
    expect(results[0][0]).toBe(401);
    expect(results[1]).toEqual(results[0]);
    expect(results[2]).toEqual(results[0]);
    expect(remote).not.toHaveBeenCalled();
  });
  it.each(["sai ID", "chưa xác minh", "trùng"])("khóa thao tác mật khẩu khi danh tính Neon %s", async mismatch => {
    await makeStaff();
    if (mismatch === "sai ID") await db.execute(sql`UPDATE neon_auth."user" SET id = ${randomUUID()}`);
    if (mismatch === "chưa xác minh") await client.exec('UPDATE neon_auth."user" SET "emailVerified" = false');
    if (mismatch === "trùng") await db.execute(sql`INSERT INTO neon_auth."user" VALUES (${randomUUID()}, ${staff.email}, true)`);
    remote.mockImplementation(async () => Response.json({ success: true }));
    expect((await send(request("POST", { email: staff.email, purpose: "forget-password" }, "", origin, sendConfig.path))).status).toBe(202);
    expect((await auth(request("POST", { ...staff, action: "staff-reset-password", otp: verify.otp }))).status).toBe(401);
    expect(remote).not.toHaveBeenCalled();
    expect((await db.select().from(schema.users))[0].authVersion).toBe(0);
  });
  it("thiết lập mật khẩu chỉ cho nhân sự, không tự đăng nhập", async () => {
    await makeStaff();
    remote.mockResolvedValueOnce(Response.json({ success: true }));
    const r = await auth(request("POST", { ...staff, action: "staff-reset-password", otp: verify.otp }));
    expect(r.status).toBe(200);
    expect(r.headers.has("set-cookie")).toBe(false);
    expect(remote.mock.calls[0][0]).toBe(upstream + "/email-otp/reset-password");
    expect(JSON.parse(String(remote.mock.calls[0][1]?.body))).toEqual({ email: staff.email, otp: verify.otp, password: staff.password });
  });
  it("không dùng mật khẩu demo cũ sau khi cấp quyền", async () => {
    await makeStaff(false);
    expect((await auth(request("POST", staff))).status).toBe(401);
    expect(remote).not.toHaveBeenCalled();
  });
  it("Ban Chủ nhiệm có mật khẩu mới dùng phiên ngắn, không giữ đăng nhập trên thiết bị", async () => {
    await makeStaff();
    const identity = session(staffId, true);
    identity.user.email = staff.email;
    loginMock(identity);
    const r = await auth(request("POST", staff));
    expect(r.status).toBe(200);
    expect(r.headers.get("set-cookie")).not.toMatch(/Max-Age|Expires/i);
    expect(remote.mock.calls[0][0]).toBe(upstream + "/sign-in/email");
    expect(JSON.parse(String(remote.mock.calls[0][1]?.body)).rememberMe).toBe(false);
    remote.mockResolvedValueOnce(Response.json(identity));
    expect((await (await me(request("GET", undefined, readCookie(r)))).json()).user.role).toBe("SUB_ADMIN");
  });
  it.each([400, 401, 403, 422, 429, 503])("lỗi Neon %s không lộ phản hồi gốc", async status => {
    remote.mockResolvedValueOnce(Response.json({ error: "private-error" }, { status }));
    const r = await auth(request("POST", verify));
    expect(r.status).toBe(401);
    expect(r.headers.has("set-cookie")).toBe(false);
    expect(await r.text()).not.toContain("private-error");
  });
});

describe("4B.3 — bằng chứng phiên", () => {
  it("Guest và cookie cũ không được đưa lên Neon", async () => {
    for (const raw of ["", "__Host-btec-session=legacy"]) {
      const r = await me(request("GET", undefined, raw));
      expect(r.status).toBe(401);
      expect(r.headers.get("cache-control")).toBe("no-store");
    }
    expect(remote).not.toHaveBeenCalled();
  });
  it("chỉ gửi cookie tới đúng máy chủ Neon có cell hợp lệ", async () => {
    const cell = upstream.replace(".neonauth.", ".neonauth.c-12.");
    vi.stubEnv("NEON_AUTH_BASE_URL", cell);
    remote.mockResolvedValueOnce(Response.json(null));
    const raw = signed();
    expect((await me(request("GET", undefined, raw))).status).toBe(401);
    expect(remote.mock.calls[0][0]).toBe(cell + "/get-session");
    for (const base of [cell.replace(".c-12.", ".c-x."), cell.replace(".tech/", ".tech.example.test/"), cell.replace("https:", "http:")]) {
      vi.stubEnv("NEON_AUTH_BASE_URL", base);
      expect((await me(request("GET", undefined, raw))).status).toBe(503);
    }
    expect(remote).toHaveBeenCalledTimes(1);
  });
  it.each(["otp", "google"] as const)("từ chối %s khi chưa xác minh kể cả demo và thu hồi phiên", async method => {
    const identity = session(randomUUID());
    remote.mockResolvedValueOnce(Response.json(identity)).mockResolvedValueOnce(Response.json({ success: true }));
    const r = await finishLogin(request(), loginResponse(identity), method);
    expect(r.status).toBe(401);
    expect(r.headers.has("set-cookie")).toBe(false);
    expect(remote.mock.calls.at(-1)?.[0]).toBe(upstream + "/sign-out");
    expect(await db.select().from(schema.users)).toHaveLength(0);
  });
  it("không cấp phiên nếu giao dịch Google hết hạn trong lúc đổi verifier", async () => {
    const clock = vi.spyOn(Date, "now");
    const start = Date.now();
    try {
      clock.mockReturnValue(start);
      const identity = session(randomUUID(), true);
      remote.mockResolvedValueOnce(Response.json({ url: "https://accounts.google.com/o/oauth2/v2/auth" }, {
        headers: { "set-cookie": "__Secure-neon-auth.session_challenge=temporary; Secure; HttpOnly" },
      }));
      const begin = await auth(request("GET", undefined, "", origin, "/api/auth-google"));
      const cookie = readCookie(begin);
      const callback = JSON.parse(String(remote.mock.calls[0][1]?.body)).callbackURL;
      remote.mockImplementationOnce(async () => {
        clock.mockReturnValue(start + 300_000);
        return loginResponse(identity);
      }).mockImplementation(async url => Response.json(String(url).endsWith("/sign-out") ? {success:true} : identity));
      const result = await auth(new Request(callback + "&neon_auth_session_verifier=temporary", {headers:{cookie}}));
      expect(result.status).toBe(303);
      expect(result.headers.get("location")).toBe("/dang-nhap?loi=google");
      expect(result.headers.getSetCookie()).toHaveLength(1);
      expect(result.headers.get("set-cookie")).toMatch(/^__Host-btec-oauth-challenge=;.*Max-Age=0/);
      expect(remote.mock.calls.at(-1)?.[0]).toBe(upstream + "/sign-out");
      expect(await db.select().from(schema.users)).toHaveLength(0);
    } finally {
      clock.mockRestore();
    }
  });
  it("chặn Google cho quản trị, thu hồi phiên không cấp cookie", async () => {
    await makeStaff();
    const identity = session(staffId, true);
    identity.user.email = staff.email;
    remote.mockResolvedValueOnce(Response.json(identity)).mockResolvedValueOnce(Response.json({ success: true }));
    const r = await finishLogin(request(), loginResponse(identity), "google");
    expect(r.status).toBe(403);
    expect(r.headers.has("set-cookie")).toBe(false);
    expect(remote.mock.calls.at(-1)?.[0]).toBe(upstream + "/sign-out");
  });
  it("phiên OTP đúng ID, tên tạm, thời gian gốc, không nhận quyền Neon, cookie bền", async () => {
    const identity = session(randomUUID(), true);
    Object.assign(identity.user, { email: verify.email.toUpperCase(), name: "", createdAt: "2026-08-01T01:02:03Z" });
    loginMock(identity);
    const r = await auth(request("POST", verify));
    expect(r.status).toBe(200);
    expect(remote.mock.calls[0][0]).toBe(upstream + "/sign-in/email-otp");
    expect(JSON.parse(String(remote.mock.calls[0][1]?.body))).toEqual({ email: verify.email, otp: verify.otp });
    expect(r.headers.get("set-cookie")).toMatch(/Path=\/; HttpOnly; Secure; SameSite=Lax; Max-Age=35\d\d|Max-Age=3600/);
    expect(await r.text()).not.toContain("never-serialize");
    const [row] = await db.select().from(schema.users);
    expect(row).toMatchObject({ fullName: "Khách hàng", email: verify.email, emailVerified: true, roleCode: "CUSTOMER",
      createdAt: new Date("2026-08-01T01:02:03Z") });
    remote.mockResolvedValueOnce(Response.json(identity));
    const response = await me(request("GET", undefined, readCookie(r)));
    const snapshot = await response.json();
    expect(Object.keys(snapshot).sort()).toEqual(["expiresAt", "user"]);
    expect(Object.keys(snapshot.user).sort()).toEqual(["email", "emailVerified", "fullName", "id", "role"]);
  });
  it("tạo đồng thời một hồ sơ, trùng email khác UUID không tự liên kết", async () => {
    const identity = session(randomUUID(), true);
    remote.mockImplementation(async () => Response.json(identity));
    const results = await Promise.all(["otp", "google"].map(m =>
      finishLogin(request(), loginResponse(identity), m as "google" | "otp")));
    expect(results.map(r => r.status)).toEqual([200,200]);
    const other = session(randomUUID(), true);
    other.user.email = identity.user.email;
    remote.mockResolvedValueOnce(Response.json(other)).mockResolvedValueOnce(Response.json({ success: true }));
    expect((await finishLogin(request(), loginResponse(other), "otp")).status).toBe(401);
    expect(await db.select().from(schema.users)).toHaveLength(1);
  });
  it("chặn thiếu khóa, khóa ngắn hoặc dùng chung cấu hình kết nối", async () => {
    const raw = signed();
    for (const weak of ["", "abc", upstream]) {
      vi.stubEnv("AUTH_PROOF_SECRET", weak);
      expect((await me(request("GET", undefined, raw))).status).toBe(503);
    }
    expect(remote).not.toHaveBeenCalled();
  });
  it("chặn chữ ký sửa, hết hạn, cookie trùng và khóa môi trường khác", async () => {
    const raw = signed();
    for (const bad of [raw + "x", raw + "; " + raw, signed(Date.now() - 1000)]) {
      expect((await me(request("GET", undefined, bad))).status).toBe(401);
    }
    vi.stubEnv("AUTH_PROOF_SECRET", "z".repeat(40));
    expect((await me(request("GET", undefined, raw))).status).toBe(401);
    expect(remote).not.toHaveBeenCalled();
  });
  it("đối chiếu chủ, hạn, cờ xác minh, phương thức và phiên bản trên từng API", async () => {
    const id = randomUUID();
    const identity = session(id, true);
    await db.insert(schema.users).values({ neonAuthId: id, email: identity.user.email, fullName: "A", emailVerified: true });
    const raw = signed(undefined, id);
    for (const item of [session(id), session(randomUUID(), true), session(id, true, Date.now()-1000), null,
      { ...identity, session: { ...identity.session, userId: randomUUID() } }]) {
      remote.mockResolvedValueOnce(Response.json(item));
      expect((await me(request("GET", undefined, raw))).status).toBe(401);
    }
    remote.mockResolvedValueOnce(Response.json(identity));
    expect((await me(request("GET", undefined, signed(undefined, id, "password")))).status).toBe(401);
    await db.update(schema.users).set({ authVersion: 2 });
    remote.mockResolvedValueOnce(Response.json(identity));
    expect((await me(request("GET", undefined, raw))).status).toBe(401);
  });
  it.each([400, 401, 410, 429])("OTP bị Neon từ chối (%i) không tạo hồ sơ, cấp phiên hoặc đổi quyền", async status => {
    await makeStaff();
    const reset = { ...staff, action: "staff-reset-password", otp: verify.otp };
    for (const input of [verify, reset]) {
      remote.mockResolvedValueOnce(Response.json({ error: "Không trả chi tiết này cho trình duyệt" }, { status }));
      const response = await auth(request("POST", input));
      expect(response.status).toBe(401);
      expect(response.headers.has("set-cookie")).toBe(false);
      expect(await response.json()).toEqual({error:"Không thể xác thực. Hãy kiểm tra thông tin và lối đăng nhập."});
    }
    expect(remote).toHaveBeenCalledTimes(2);
    expect(await db.select({version:schema.users.authVersion}).from(schema.users)).toEqual([{version:0}]);
  });
  it("không kéo dài phiên quản trị đã hết hạn trong khi chờ Neon trả lời", async () => {
    await makeStaff();
    const end = Date.now() + 1_000;
    const cookie = signed(end, staffId, "password");
    const identity = session(staffId, true);
    identity.user.email = staff.email;
    const clock = vi.spyOn(Date, "now");
    try {
      remote.mockImplementationOnce(async () => {
        clock.mockReturnValue(end);
        return Response.json(identity);
      });
      const response = await me(request("GET", undefined, cookie));
      expect(response.status).toBe(401);
      expect(response.headers.has("set-cookie")).toBe(false);
    } finally {
      clock.mockRestore();
    }
  });
  it("14B.3 · Đọc song song hồ sơ khách có bằng chứng nhưng vẫn đợi Neon và đối chiếu email", async () => {
    const id = randomUUID();
    const identity = session(id, true);
    await db.insert(schema.users).values({ neonAuthId:id, fullName:"A", email:"another@example.test", emailVerified:true });
    let release!: () => void;
    const waiting = new Promise<void>(resolve => { release = resolve; });
    remote.mockImplementationOnce(async () => {
      await waiting;
      return Response.json(identity);
    });
    const read = vi.spyOn(db, "select");
    const response = me(request("GET", undefined, signed(undefined, id)));
    try {
      await vi.waitFor(() => expect(read).toHaveBeenCalledTimes(1), { timeout: 500 });
    } finally {
      release();
      read.mockRestore();
      expect((await response).status).toBe(401);
    }
  });

  it("14B.3 · Chỉ đo thời lượng trên Preview sau khi xác thực, không đưa vào hồ sơ", async () => {
    const id = randomUUID();
    const identity = session(id, true);
    await db.insert(schema.users).values({ neonAuthId:id, fullName:"A", email:identity.user.email, emailVerified:true });
    const preview = "https://deploy-preview-1--btec-ic-club.netlify.app";
    const req = (site = preview) => new Request(site + "/api/me", { headers: { cookie: signed(undefined, id) } });
    for (const site of [origin, preview]) {
      remote.mockResolvedValueOnce(Response.json(identity));
      const response = await me(req(site));
      expect(response.status).toBe(200);
      expect(Object.keys(await response.json()).sort()).toEqual(["expiresAt", "user"]);
      if (site !== preview) expect(response.headers.has("server-timing")).toBe(false);
      else expect(response.headers.get("server-timing")).toMatch(/^auth;dur=\d+, profile;dur=\d+$/);
    }
    remote.mockResolvedValueOnce(Response.json(null, { status: 401 }));
    const expired = await me(req());
    expect(expired.status).toBe(401);
    expect(expired.headers.has("server-timing")).toBe(false);
  });

  it("chỉ gia hạn khi Neon xác nhận hạn mới", async () => {
    const id = randomUUID();
    const identity = session(id, true);
    await db.insert(schema.users).values({ neonAuthId:id, fullName:"A", email:identity.user.email, emailVerified:true });
    remote.mockResolvedValueOnce(Response.json(identity));
    const r = await me(request("GET", undefined, signed(Date.now()+5000, id)));
    expect(r.headers.get("set-cookie")).toContain("Max-Age=");
  });
  it("mô phỏng 7 ngày: giữ hạn ban đầu, xoay theo Neon rồi từ chối cả hai cookie ở đúng hạn", async () => {
    const id = randomUUID();
    const start = Date.now();
    const week = 604_800_000;
    const clock = vi.spyOn(Date, "now").mockReturnValue(start);
    try {
      const initial = session(id, true, start + week);
      initial.user.email = verify.email;
      loginMock(initial);
      const login = await auth(request("POST", verify));
      expect(login.headers.get("set-cookie")).toContain("Max-Age=604800");
      const first = readCookie(login);
      clock.mockReturnValue(start + week - 60_000);
      remote.mockResolvedValueOnce(Response.json(initial));
      const same = await me(request("GET", undefined, first));
      expect(same.status).toBe(200);
      expect(same.headers.has("set-cookie")).toBe(false);

      const renewed = session(id, true, Date.now() + week);
      renewed.user.email = verify.email;
      remote.mockResolvedValueOnce(Response.json(renewed, {
        headers:{"set-cookie":"__Secure-neon-auth.session_token=rotated; Secure; HttpOnly"},
      }));
      const fresh = await me(request("GET", undefined, first));
      expect(fresh.headers.get("set-cookie")).toContain("Max-Age=604800");
      const next = readCookie(fresh);
      expect(next === first).toBe(false);
      clock.mockReturnValue(start + week);
      remote.mockClear();
      expect((await me(request("GET", undefined, first))).status).toBe(401);
      expect(remote).not.toHaveBeenCalled();
      remote.mockResolvedValueOnce(Response.json(renewed));
      expect((await me(request("GET", undefined, next))).status).toBe(200);
      expect(new Headers(remote.mock.calls[0][1]?.headers).get("cookie")?.endsWith("=rotated")).toBe(true);
      clock.mockReturnValue(Date.parse(renewed.session.expiresAt));
      expect((await me(request("GET", undefined, next))).status).toBe(401);
      expect(remote).toHaveBeenCalledTimes(1);
    } finally {
      clock.mockRestore();
    }
  });
  it.each([200, 401, 403, 503])("đăng xuất với mã Neon %s", async status => {
    remote.mockResolvedValueOnce(Response.json({ success: status===200 }, {status}));
    const r = await me(request("DELETE", undefined, signed()));
    expect(r.status).toBe(status===503 ? 502 : 200);
    expect(r.headers.get("set-cookie")?.includes("Max-Age=0") ?? false).toBe(status!==503);
  });
});

describe("P0 — chỉ một nhóm khách hàng", () => {
  it.each(["CUSTOMER", "MEMBER"])("không nhận accountType %s qua OTP", async accountType => {
    expect((await auth(request("POST", { ...verify, accountType }))).status).toBe(400);
    expect(remote).not.toHaveBeenCalled();
  });

  it("từ chối cập nhật hồ sơ qua PATCH, kể cả với phiên hợp lệ", async () => {
    const person = session(randomUUID(), true);
    remote.mockImplementation(async () => Response.json(person));
    const raw = readCookie(await finishLogin(request(), loginResponse(person), "otp"));
    const r = await me(request("PATCH", { fullName: "QA", major: "Điện tử", studentId: "001" }, raw));
    expect(r.status).toBe(405);
    expect(r.headers.get("allow")).toBe("GET, DELETE");
    expect((await db.select().from(schema.users))[0]).toMatchObject({
      accountType: "CUSTOMER", major: null, studentId: null, roleCode: "CUSTOMER",
    });
    expect((await me(request("DELETE", undefined, raw, "https://other.test"))).status).toBe(403);
  });
});

describe("4B.3 — chống lẫn phiên, đổi quyền và rò rỉ tài khoản", () => {
  it("không gửi mã hoặc đổi mật khẩu khi thiếu khóa ký", async () => {
    await makeStaff();
    vi.stubEnv("AUTH_PROOF_SECRET", "");
    expect((await send(request("POST", {email: verify.email, purpose:"sign-in"}, "", origin, sendConfig.path))).status).toBe(503);
    expect((await auth(request("POST", {...staff, action:"staff-reset-password", otp:verify.otp}))).status).toBe(503);
    expect(remote).not.toHaveBeenCalled();
  });
  it("đổi mật khẩu qua OTP tăng phiên bản và vô hiệu hóa cả phiên cũ còn ở Neon", async () => {
    await makeStaff();
    const cookie = signed(undefined, staffId, "password");
    remote.mockResolvedValueOnce(Response.json({success:true}));
    const r = await auth(request("POST", {...staff, action:"staff-reset-password", otp:verify.otp}));
    expect(r.status).toBe(200);
    const identity = session(staffId, true);
    identity.user.email = staff.email;
    remote.mockResolvedValueOnce(Response.json(identity));
    expect((await me(request("GET", undefined, cookie))).status).toBe(401);
    expect((await db.select().from(schema.users))[0].authVersion).toBe(1);
  });
  it("từ chối nếu quyền đổi trong khi Neon đặt mật khẩu", async () => {
    await makeStaff();
    remote.mockImplementationOnce(async () => {
      await db.update(schema.users).set({authVersion:1,roleCode:"CUSTOMER"});
      return Response.json({success:true});
    });
    const r = await auth(request("POST", {...staff, action:"staff-reset-password", otp:verify.otp}));
    expect(r.status).toBe(401);
    expect((await db.select().from(schema.users))[0].authVersion).toBe(1);
  });
  it("từ chối khi quyền bị cấp rồi thu hồi giữa lúc xác minh OTP", async () => {
    const id = randomUUID();
    const identity = session(id, true);
    identity.user.email = verify.email;
    await db.insert(schema.users).values({neonAuthId:id, fullName:"A",email:verify.email,emailVerified:true});
    remote.mockImplementationOnce(async () => {
      await db.update(schema.users).set({authVersion:2});
      return loginResponse(identity);
    }).mockResolvedValueOnce(Response.json(identity)).mockResolvedValueOnce(Response.json({success:true}));
    const r = await auth(request("POST", verify));
    expect(r.status).toBe(401);
    expect(r.headers.has("set-cookie")).toBe(false);
  });
  it("không tạo thêm hồ sơ Google trùng email đã chuẩn hóa của UUID khác", async () => {
    const identity = session(randomUUID(), true);
    await db.insert(schema.users).values({neonAuthId:randomUUID(),fullName:"B",email:" "+identity.user.email.toUpperCase()+" "});
    remote.mockResolvedValueOnce(Response.json(identity)).mockResolvedValueOnce(Response.json({ success:true }));
    expect((await finishLogin(request(),loginResponse(identity),"google")).status).toBe(401);
    expect(await db.select().from(schema.users)).toHaveLength(1);
  });
  it("lỗi nhà cung cấp khi gửi mã không để lộ nhóm tư cách qua mã HTTP", async () => {
    await makeStaff();
    for (const status of [429, 500]) {
      remote.mockResolvedValueOnce(new Response(null, {status}));
      for (const email of [staff.email, verify.email]) {
        expect((await send(request("POST", {email,purpose:"sign-in"}, "", origin, sendConfig.path))).status).toBe(202);
      }
    }
  });
  it("thu hồi phiên Neon khi đăng xuất dù phiên ngắn của BFF đã hết hạn", async () => {
    remote.mockResolvedValueOnce(Response.json({ success:true }));
    const r = await me(request("DELETE", undefined, signed(Date.now()-1,staffId,"password")));
    expect(r.status).toBe(200);
    expect(remote.mock.calls[0]?.[0]).toBe(upstream + "/sign-out");
  });
  it("không mất phiên xoay khi đọc tài khoản", async () => {
    const id = randomUUID();
    const identity = session(id,true);
    await db.insert(schema.users).values({neonAuthId:id,fullName:"A",email:identity.user.email,emailVerified:true});
    remote.mockResolvedValueOnce(Response.json(identity,{headers:{"set-cookie":neonCookie}}));
    const r = await me(request("GET", undefined, signed(undefined,id)));
    expect(r.status).toBe(200);
    expect(r.headers.has("set-cookie")).toBe(true);
  });
});
