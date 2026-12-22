import { randomInt, randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { PGlite } from "@electric-sql/pglite";
import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import auth, { config as authConfig } from "../netlify/functions/auth";
import me from "../netlify/functions/me";
import customers from "../netlify/functions/admin-customers";
import changes from "../netlify/functions/admin-changes";
import overview from "../netlify/functions/admin-overview";
import products from "../netlify/functions/admin-products";
import requests from "../netlify/functions/admin-requests";
import orders from "../netlify/functions/admin-orders";
import { roles, users } from "../server/db/schema";

describe("P0 — chính sách Netlify", () => {
  const headers = readFileSync(new URL("../netlify.toml", import.meta.url), "utf8").split(/^\s*\[\[headers\]\]/m);

  it("giới hạn mã thực thi, nhúng trang và nguồn trên mọi đường dẫn", () => {
    const site = headers.find(block => /^\s*for\s*=\s*"\/\*"/m.test(block)) ?? "";
    expect(site).toMatch(/^\s*X-Content-Type-Options\s*=\s*"nosniff"/mi);
    expect(site).toMatch(/^\s*Referrer-Policy\s*=\s*"same-origin"/mi);
    expect(site).toMatch(/^\s*X-Frame-Options\s*=\s*"DENY"/mi);
    const csp = site.match(/^\s*Content-Security-Policy\s*=\s*"([^"]+)"/mi)?.[1] ?? "";
    expect(csp.split(";").map(rule => rule.trim())).toEqual(expect.arrayContaining([
      "default-src 'self'", "script-src 'self'", "object-src 'none'", "base-uri 'none'", "frame-ancestors 'none'",
    ]));
  });

  it("không lưu trang quản trị và không cho máy tìm kiếm lập chỉ mục", () => {
    const admin = headers.find(block => /^\s*for\s*=\s*"\/admin\/\*"/m.test(block)) ?? "";
    expect(admin).toMatch(/^\s*Cache-Control\s*=\s*"no-store"/mi);
    expect(admin).toMatch(/^\s*X-Robots-Tag\s*=\s*"noindex,\s*nofollow"/mi);
  });

  it("gộp hạn mức đăng nhập theo cả IP và tên miền", () => {
    expect(authConfig.rateLimit.aggregateBy).toEqual(["ip", "domain"]);
  });

  it("gói trình duyệt không chứa cấu hình xác thực, lưu trữ hay kết nối máy chủ", () => {
    const dist = resolve(import.meta.dirname, "../dist");
    const files = readdirSync(dist, { recursive: true, encoding: "utf8" })
      .filter(file => /\.(?:html|m?js|css|json|map|txt|svg)$/i.test(file));
    expect(files.some(file => file.endsWith(".js"))).toBe(true);
    const serverOnly = /AUTH_PROOF_SECRET|NEON_AUTH_BASE_URL|INITIAL_ADMIN_|DATABASE_URL|CLUB_STORAGE|PRODUCT_STORAGE_WRITE|postgres(?:ql)?:\/\/|\.neonauth\./i;
    for (const file of files) {
      expect(serverOnly.test(readFileSync(join(dist, file), "utf8")), file).toBe(false);
    }
  });
});

const client = new PGlite();
const db = drizzle(client);
vi.mock("../server/db/client", () => ({
  createDbClient: () => ({ db, close: async () => {} }),
}));

const origin = "https://club.test";
const provider = vi.fn<typeof fetch>();
const password = randomUUID();
const passwordHash = randomUUID();
const proofKey = randomUUID();
const upstreamToken = randomUUID();
const rotatedToken = randomUUID();
const otp = String(randomInt(100000, 1000000));
const privateFields = { password, passwordHash, token: upstreamToken };
const privateValues = [password, passwordHash, proofKey, upstreamToken, rotatedToken];
const denied = { error: "Không thể xác thực. Hãy kiểm tra thông tin và lối đăng nhập." };

function upstream(body: object, status = 200, token = upstreamToken) {
  return Response.json(body, { status, headers: { "set-cookie": "__Secure-neon-auth.session_token=" + token + "; Secure; HttpOnly" } });
}

async function staff(roleCode: "ADMIN" | "SUB_ADMIN", ready = true) {
  const [account] = await db.insert(users).values({
    neonAuthId: randomUUID(), fullName: "Ban Chủ nhiệm", email: randomUUID() + "@example.test",
    emailVerified: true, roleCode, phone: "0900000000", defaultAddress: "Địa chỉ thử",
  }).returning();
  await db.execute(sql`INSERT INTO neon_auth."user" VALUES (${account.neonAuthId}, ${account.email}, true)`);
  if (ready) await db.execute(sql`INSERT INTO neon_auth.account VALUES (
    ${account.neonAuthId}, 'credential', now(), ${passwordHash})`);
  return account;
}

function submit(email: string, reset = false) {
  const operation = reset ? { action: "staff-reset-password", otp } : { action: "staff-login" };
  return auth(new Request(origin + "/api/auth", {
    method: "POST", headers: { origin, "content-type": "application/json" },
    body: JSON.stringify({ ...operation, email, password }),
  }));
}

// Chỉ so sánh kết quả để Vitest không in nội dung phản hồi hoặc giá trị phiên khi lỗi.
async function checkReply(response: Response, status: number, expected: object, issueCookie = false) {
  expect(response.status).toBe(status);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(response.headers.has("location")).toBe(false);
  const headers = JSON.stringify([...response.headers]);
  expect(privateValues.some(value => headers.includes(value))).toBe(false);
  expect(isDeepStrictEqual(await response.json().catch(() => null), expected), "Sai trường hoặc giá trị JSON").toBe(true);
  const cookies = response.headers.getSetCookie();
  expect(cookies.length).toBe(issueCookie ? 1 : 0);
  if (!issueCookie) {
    expect(headers.includes(otp)).toBe(false);
    return "";
  }
  const [cookie, ...flags] = cookies[0].split(/;\s*/);
  expect(/^__Host-btec-session=.+$/.test(cookie)).toBe(true);
  expect(flags.sort()).toEqual(["HttpOnly", "Path=/", "SameSite=Lax", "Secure"]);
  return cookie;
}

describe("P0 — dữ liệu đăng nhập Ban Chủ nhiệm", () => {
  beforeAll(async () => {
    await migrate(db, { migrationsFolder: resolve(import.meta.dirname, "../drizzle") });
    await client.exec(`
      CREATE SCHEMA neon_auth;
      CREATE TABLE neon_auth."user" (id uuid, email text, "emailVerified" boolean);
      CREATE TABLE neon_auth.account ("userId" uuid, "providerId" text, "updatedAt" timestamptz, password text);
    `);
    await db.insert(roles).values([{ code: "ADMIN", name: "Admin" }, { code: "SUB_ADMIN", name: "Phó Admin" }]);
    vi.stubEnv("AUTH_PROOF_SECRET", proofKey);
    vi.stubEnv("NEON_AUTH_BASE_URL", "https://fixture.neonauth.test.aws.neon.tech/fixture/auth");
    vi.stubGlobal("fetch", provider);
  });

  const log = vi.fn();
  beforeEach(() => {
    provider.mockReset();
    log.mockClear();
    for (const level of ["log", "info", "warn", "error", "debug"] as const) {
      vi.spyOn(console, level).mockImplementation(log);
    }
  });

  afterEach(() => {
    vi.restoreAllMocks();
    expect(log.mock.calls.length, "Không ghi nhật ký khi xử lý đăng nhập").toBe(0);
    for (const [target] of provider.mock.calls) {
      const address = target instanceof Request ? target.url : String(target);
      expect([...privateValues, otp].some(value => address.includes(value)), "Dữ liệu riêng trong URL").toBe(false);
    }
  });

  afterAll(async () => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    await client.close();
  });

  it.each([
    { role: "ADMIN", providerMinutes: 1440, localMinutes: 60 },
    { role: "SUB_ADMIN", providerMinutes: 5, localMinutes: 5 },
  ] as const)("$role chỉ nhận hồ sơ cho phép và phiên tối đa $localMinutes phút cả khi xoay cookie", async ({
    role, providerMinutes, localMinutes,
  }) => {
    const { id, neonAuthId, email, fullName } = await staff(role);
    const start = Date.now();
    const clock = vi.spyOn(Date, "now").mockReturnValue(start);
    const expiresAt = new Date(start + localMinutes * 60_000).toISOString();
    const user = { id: neonAuthId, email, emailVerified: true, ...privateFields };
    const session = {
      userId: neonAuthId, expiresAt: new Date(start + providerMinutes * 60_000).toISOString(), token: upstreamToken,
    };
    provider.mockResolvedValueOnce(upstream(privateFields))
      .mockResolvedValueOnce(Response.json({ user, session }))
      .mockResolvedValueOnce(upstream({
        user, session: { ...session, token: rotatedToken, expiresAt: new Date(start + 86_400_000).toISOString() },
      }, 200, rotatedToken));

    const cookie = await checkReply(await submit(email), 200, { success: true }, true);
    clock.mockReturnValue(start + 60_000);
    const account = await me(new Request(origin + "/api/me", { headers: { cookie } }));
    const refreshed = await checkReply(account, 200, {
      user: { id, fullName, email, role, emailVerified: true }, expiresAt,
    }, true);
    expect(refreshed !== cookie).toBe(true);
    clock.mockReturnValue(Date.parse(expiresAt));
    const expired = await me(new Request(origin + "/api/me", { headers: { cookie: refreshed } }));
    await checkReply(expired, 401, { error: "Vui lòng đăng nhập lại." });
    expect(provider.mock.calls.length).toBe(3);
  });

  it.each(["ADMIN", "SUB_ADMIN"] as const)("%s · Sáu API kiểm tra lại phiên kể cả khi có ETag", async role => {
    const {id, neonAuthId, email, authVersion} = await staff(role);
    const user = {id: neonAuthId, email, emailVerified: true, ...privateFields};
    const session = {userId: neonAuthId, expiresAt: new Date(Date.now() + 60_000).toISOString(), token: upstreamToken};
    provider.mockResolvedValueOnce(upstream(privateFields))
      .mockImplementation(async () => Response.json({user, session}));
    const cookie = await checkReply(await submit(email), 200, {success: true}, true);
    const endpoints = [
      ["customers", customers], ["changes?after=0", changes], ["overview", overview],
      ["products", products], ["orders", orders], ["requests", requests],
    ] as const;
    let etag: string | null = null;
    function request(path: string) {
      const url = origin + "/api/admin-" + path;
      const headers = new Headers({cookie, "X-Account-Id": id});
      if (path === "customers" && etag) headers.set("If-None-Match", etag);
      if (path !== "orders") return new Request(url, {headers});
      headers.set("Origin", origin);
      headers.set("Content-Type", "application/json");
      return new Request(url, {headers, method: "POST", body: JSON.stringify({q: "", status: "", page: 1})});
    }
    for (const [path, read] of endpoints) {
      const response = await read(request(path));
      const denied = path === "customers" && role === "SUB_ADMIN";
      expect(response.status, path).toBe(denied ? 403 : 200);
      expect(response.headers.get("cache-control")).toBe("no-store");
      const body = await response.text();
      expect(privateValues.some(value => body.includes(value)) || body.includes(cookie)).toBe(false);
      if (denied) expect(Object.keys(JSON.parse(body))).toEqual(["error"]);
      if (path === "customers") etag = response.headers.get("etag");
    }
    if (role === "ADMIN") {
      expect(!!etag).toBe(true);
      const unchanged = await customers(request("customers"));
      expect(unchanged.status).toBe(304);
      expect(unchanged.body).toBeNull();
    }
    // Lỗi nhà cung cấp có thể chứa chi tiết riêng. Không chuyển ra API hoặc console.
    for (const [path, read] of endpoints) {
      provider.mockRejectedValueOnce(new Error(cookie));
      const failed = await read(request(path));
      expect(failed.status, path).toBe(503);
      expect(failed.headers.get("cache-control")).toBe("no-store");
      const body = await failed.text();
      expect(Object.keys(JSON.parse(body))).toEqual(["error"]);
      expect((body + JSON.stringify([...failed.headers])).includes(cookie)).toBe(false);
    }
    await db.update(users).set({authVersion: authVersion + 1}).where(eq(users.id, id));
    for (const [path, read] of endpoints) {
      const stale = await read(request(path));
      await checkReply(stale, 401, {error: "Vui lòng đăng nhập lại."});
      expect(stale.headers.has("etag")).toBe(false);
    }
  });

  it("đặt lại mật khẩu chỉ tăng phiên bản, không lưu bí mật trong hồ sơ hoặc tự cấp phiên", async () => {
    const profile = await staff("ADMIN");
    provider.mockResolvedValueOnce(upstream({ success: true, ...privateFields }));
    await checkReply(await submit(profile.email, true), 200, { success: true });
    const [updated] = await db.select().from(users).where(eq(users.id, profile.id));
    expect(isDeepStrictEqual(updated, { ...profile, authVersion: profile.authVersion + 1 })).toBe(true);
    const columns = await client.query(`
      SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'users'
      AND column_name ~* '(password|hash|secret|otp|token)'
    `);
    expect(columns.rows).toEqual([]);
  });

  it("từ chối khi nhà cung cấp chấp nhận mật khẩu nhưng phiên chưa xác minh email", async () => {
    const { neonAuthId, email } = await staff("ADMIN");
    provider.mockResolvedValueOnce(upstream(privateFields))
      .mockResolvedValueOnce(Response.json({
        user: { id: neonAuthId, email, emailVerified: false, ...privateFields },
        session: { userId: neonAuthId, expiresAt: new Date(Date.now() + 60_000).toISOString() },
      }))
      .mockResolvedValueOnce(Response.json({ success: true }));
    await checkReply(await submit(email), 401, denied);
    expect(provider.mock.calls.length).toBe(3);
  });

  it("trả cùng một lỗi cho địa chỉ lạ, chưa đặt mật khẩu, sai mật khẩu, sai OTP và lỗi mạng", async () => {
    const admin = await staff("ADMIN");
    const pending = await staff("SUB_ADMIN", false);
    await checkReply(await submit("unknown@example.test"), 401, denied);
    await checkReply(await submit(pending.email), 401, denied);
    expect(provider.mock.calls.length).toBe(0);
    provider.mockResolvedValueOnce(upstream(privateFields, 401))
      .mockResolvedValueOnce(upstream({ ...privateFields, otp }, 422))
      .mockRejectedValueOnce(new Error(password));
    await checkReply(await submit(admin.email), 401, denied);
    await checkReply(await submit(admin.email, true), 401, denied);
    await checkReply(await submit(admin.email), 401, denied);
    expect(provider.mock.calls.length).toBe(3);
  });
});
