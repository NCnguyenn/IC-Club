import { randomUUID } from "node:crypto";
import { resolve } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import customers from "../netlify/functions/admin-customers";
import roles from "../netlify/functions/admin-roles";
import auth from "../netlify/functions/auth";
import me from "../netlify/functions/me";
import { initializeAdmin } from "../scripts/initial-admin";
import { can } from "../server/auth/permissions";
import * as schema from "../server/db/schema";

const client = new PGlite();
const db = drizzle(client, { schema });
vi.mock("../server/db/client", () => ({
  createDbClient: () => ({ db, close: async () => {} }),
}));

const origin = "https://preview.example.test";
const branch = "br-preview-qa";
const people = ["admin", "deputy", "first", "second"].map((label, index) => ({
  id: randomUUID(), neonAuthId: randomUUID(), email: label + "@example.test",
  fullName: "QA " + index, createdAt: new Date(2026, 10, index + 1), phone: "private",
  updatedAt: new Date("2026-11-20T00:00:00.000Z"),
}));
const [admin, deputy, first, second] = people;
type Person = typeof admin;

function settings(who = admin) {
  return {
    APP_ENV: "preview",
    INITIAL_ADMIN_BRANCH_ID: branch,
    INITIAL_ADMIN_EMAIL: " " + who.email.toUpperCase() + " ",
    INITIAL_ADMIN_NEON_AUTH_ID: who.neonAuthId,
  };
}

function request(who?: Person, query = "", body?: unknown, source = origin) {
  const write = body !== undefined;
  return new Request(origin + (write ? "/api/admin-roles" : "/api/admin-customers") + query, {
    method: write ? "POST" : "GET",
    headers: {
      cookie: who ? "__Host-btec-session=" + who.neonAuthId : "",
      origin: source,
      "content-type": "application/json",
      "x-user-role": "ADMIN",
    },
    body: write ? JSON.stringify(body) : undefined,
  });
}

const provider = vi.fn<typeof fetch>();
beforeAll(async () => {
  await migrate(db, { migrationsFolder: resolve(import.meta.dirname, "../drizzle") });
  await db.insert(schema.roles).values(["CUSTOMER", "SUB_ADMIN", "ADMIN"].map(code => ({ code, name: code })));
  // Mô phỏng schema do Neon quản lý trong bộ nhớ PGlite của bài thử.
  await client.exec('CREATE SCHEMA neon_auth; CREATE TABLE neon_auth."user" (id uuid PRIMARY KEY, email text NOT NULL)');
  await db.execute(sql`SELECT set_config('neon.branch_id', ${branch}, false)`);
  vi.stubEnv("NEON_AUTH_BASE_URL", "https://ep-test.neonauth.ap-southeast-1.aws.neon.tech/neondb/auth");
  vi.stubEnv("NEON_AUTH_REQUIRE_EMAIL_VERIFICATION", "false");
  vi.stubGlobal("fetch", provider);
  provider.mockImplementation(async (_url, init) => {
    const who = people.find(p => new Headers(init?.headers).get("cookie")?.endsWith("=" + p.neonAuthId));
    if (!who) return Response.json(null);
    return Response.json({
      user: { id: who.neonAuthId, email: who.email, name: who.fullName, emailVerified: false, role: "admin" },
      session: { userId: who.neonAuthId, expiresAt: new Date(Date.now() + 60000).toISOString() },
    });
  });
});
beforeEach(async () => {
  provider.mockClear();
  await db.delete(schema.users);
  await client.exec('DELETE FROM neon_auth."user"');
  await db.insert(schema.users).values(people);
  for (const p of people) {
    await db.execute(sql`INSERT INTO neon_auth."user" VALUES (${p.neonAuthId}, ${p.email})`);
  }
});
afterAll(async () => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  await client.close();
});

const admins = () => db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.roleCode, "ADMIN"));

describe("Khởi tạo Admin chính", () => {
  it.each([
    ["email trống", { INITIAL_ADMIN_EMAIL: "  " }],
    ["thiếu xác nhận độc lập", { INITIAL_ADMIN_NEON_AUTH_ID: "" }],
    ["ID sai định dạng", { INITIAL_ADMIN_NEON_AUTH_ID: "abc" }],
    ["ID của người khác", { INITIAL_ADMIN_NEON_AUTH_ID: first.neonAuthId }],
    ["email không có hồ sơ", { INITIAL_ADMIN_EMAIL: "unknown@example.test" }],
    ["khác nhánh", { INITIAL_ADMIN_BRANCH_ID: "br-other" }],
    ["sai môi trường", { APP_ENV: "production" }],
  ] as const)("từ chối khi %s và gỡ biến tạm", async (_case, patch) => {
    const env = { ...settings(), ...patch };
    expect(await initializeAdmin(db, env)).toBe(false);
    expect(await admins()).toHaveLength(0);
    expect(env).not.toHaveProperty("INITIAL_ADMIN_EMAIL");
    expect(env).not.toHaveProperty("INITIAL_ADMIN_NEON_AUTH_ID");
  });
  it("từ chối trùng email sau chuẩn hóa trong hồ sơ", async () => {
    await db.update(schema.users).set({ email: admin.email.toUpperCase() }).where(eq(schema.users.id, first.id));
    expect(await initializeAdmin(db, settings())).toBe(false);
    expect(await admins()).toHaveLength(0);
  });
  it("từ chối khi dữ liệu danh tính Neon khác hồ sơ hoặc trùng", async () => {
    await db.execute(sql`UPDATE neon_auth."user" SET email = ${admin.email} WHERE id = ${first.neonAuthId}`);
    expect(await initializeAdmin(db, settings())).toBe(false);
    await db.execute(sql`DELETE FROM neon_auth."user" WHERE id = ${admin.neonAuthId}`);
    expect(await initializeAdmin(db, settings())).toBe(false);
    expect(await admins()).toHaveLength(0);
  });
  it("khớp email và UUID tin cậy, chạy lại với chính mình hoặc người khác không đổi quyền", async () => {
    const env = settings();
    expect(await initializeAdmin(db, env)).toBe(true);
    expect(env).not.toHaveProperty("INITIAL_ADMIN_EMAIL");
    expect(env).not.toHaveProperty("INITIAL_ADMIN_NEON_AUTH_ID");
    expect(await initializeAdmin(db, settings())).toBe(false);
    expect(await initializeAdmin(db, settings(first))).toBe(false);
    expect(await admins()).toEqual([{ id: admin.id }]);
  });
  it("hai lời gọi cùng lúc trên PGlite chỉ khởi tạo một lần", async () => {
    const results = await Promise.all([initializeAdmin(db, settings()), initializeAdmin(db, settings(second))]);
    expect(results.sort()).toEqual([false, true]);
    expect(await admins()).toHaveLength(1);
  });
});

describe("Ma trận quyền mặc định từ chối", () => {
  it.each([
    ["GUEST", true, false, false, false],
    ["CUSTOMER", false, true, false, false],
    ["SUB_ADMIN", false, true, true, false],
    ["ADMIN", false, true, true, true],
  ] as const)("%s", (role, guest, member, staff, owner) => {
    expect(can(role, "auth.enter")).toBe(guest);
    for (const key of ["profile.own", "content.read", "cart.own", "orders.own", "tickets.own", "session.logout"]) {
      expect(can(role, key)).toBe(member);
    }
    for (const key of ["orders.status", "products.manage", "tickets.handle", "notifications.own"]) {
      expect(can(role, key)).toBe(staff);
    }
    for (const key of ["tickets.delete", "customers.list", "deputy.change", "audit.read", "categories.manage"]) {
      expect(can(role, key)).toBe(owner);
    }
    for (const key of ["constructor", "__proto__", "orders.reprice", "roles.admin", "messages.edit"]) {
      expect(can(role, key)).toBe(false);
    }
    expect(can("OTHER", "customers.list")).toBe(false);
    expect(can("constructor", "auth.enter")).toBe(false);
  });
});

describe("API danh sách khách và quyền Phó Admin", () => {
  beforeEach(async () => {
    await db.update(schema.users).set({ roleCode: "ADMIN" }).where(eq(schema.users.id, admin.id));
    await db.update(schema.users).set({ roleCode: "SUB_ADMIN" }).where(eq(schema.users.id, deputy.id));
  });
  const grant = { action: "grant", userId: first.id, expectedUpdatedAt: first.updatedAt.toISOString() };
  const revoke = async () => {
    const [person] = await db.select().from(schema.users).where(eq(schema.users.id, first.id));
    return { action: "revoke", userId: first.id, expectedUpdatedAt: person.updatedAt.toISOString() };
  };
  it("không cho phép phát lại lệnh cấp cũ sau khi đã thu hồi", async () => {
    expect((await roles(request(admin, "", grant))).status).toBe(200);
    expect((await roles(request(admin, "", await revoke()))).status).toBe(200);
    expect((await roles(request(admin, "", grant))).status).toBe(409);
    expect((await roles(request(admin, "", { action: "grant", userId: first.id }))).status).toBe(400);
    expect((await (await me(request(first))).json()).user.role).toBe("CUSTOMER");
  });
  it("khách tạo hồ sơ muộn vẫn có ngày đăng ký từ Neon Auth", async () => {
    const registered = "2026-07-01T17:01:00.000Z";
    await db.delete(schema.users).where(eq(schema.users.id, second.id));
    provider.mockResolvedValueOnce(Response.json({
      user: { id: second.neonAuthId, email: second.email, name: second.fullName, createdAt: registered, emailVerified: false },
      session: { userId: second.neonAuthId, expiresAt: new Date(Date.now() + 60000).toISOString() },
    }));
    expect((await me(request(second))).status).toBe(200);
    const result = await (await customers(request(admin))).json();
    expect(result.customers[1]).toMatchObject({ email: second.email, createdAt: registered });
  });
  it("trả 304 khi trang không đổi, vẫn kiểm tra quyền trước khi so sánh", async () => {
    const get = (who: Person) => {
      const req = request(who);
      req.headers.set("If-None-Match", tag!);
      return customers(req);
    };
    const tag = (await customers(request(admin))).headers.get("etag");
    expect(tag).toBeTruthy();
    const same = await get(admin);
    expect(same.status).toBe(304);
    expect(same.body).toBeNull();
    expect(same.headers.get("cache-control")).toBe("no-store");
    expect(same.headers.get("etag")).toBe(tag);
    expect((await get(deputy)).status).toBe(403);
    await db.update(schema.users).set({ fullName: "Đổi tên" }).where(eq(schema.users.id, first.id));
    const changed = await get(admin);
    expect(changed.status).toBe(200);
    expect(changed.headers.get("etag")).not.toBe(tag);
  });
  it("không cho phiên đang hoạt động tạo hoặc đăng nhập chồng tài khoản", async () => {
    for (const actor of [first, deputy, admin]) {
      for (const action of ["login", "register"]) {
        const response = await auth(request(actor, "", {
          action, name: second.fullName, email: second.email, password: randomUUID(),
        }));
        expect(response.status).toBe(403);
      }
    }
    expect(provider.mock.calls.every(([url]) => String(url).endsWith("/get-session"))).toBe(true);
  });
  it.each([
    ["Guest", undefined, 401], ["Customer", first, 403], ["Phó Admin", deputy, 403],
  ] as const)("%s không được xem danh sách, số lượng, cấp hoặc thu hồi", async (_name, who, status) => {
    for (const result of [
      await customers(request(who)), await customers(request(who, "?page=-1")),
      await roles(request(who, "", grant)), await roles(request(who, "", { action: "revoke", userId: deputy.id })),
    ]) {
      expect(result.status).toBe(status);
      expect(await result.json()).toEqual({ error: expect.any(String) });
      expect(result.headers.get("cache-control")).toBe("no-store");
      expect(result.headers.get("x-content-type-options")).toBe("nosniff");
      expect(result.headers.get("referrer-policy")).toBe("same-origin");
    }
    if (!who) expect(provider).not.toHaveBeenCalled();
    expect((await admins())).toEqual([{ id: admin.id }]);
  });
  it("chỉ ADMIN đọc khách theo trang, 3 trường cho mỗi khách, mới nhất trước", async () => {
    for (const [index, p] of [second, first].entries()) {
      const result = await customers(request(admin, "?page=" + (index + 1) + "&pageSize=1"));
      expect(result.status).toBe(200);
      expect(result.headers.get("cache-control")).toBe("no-store");
      expect(await result.json()).toEqual({
        customers: [{ fullName: p.fullName, email: p.email, createdAt: p.createdAt.toISOString() }],
        total: 2, page: index + 1, pageSize: 1,
      });
    }
    const last = await customers(request(admin, "?page=9"));
    expect(await last.json()).toEqual({ customers: [], total: 2, page: 9, pageSize: 10 });
  });
  it.each(["?page=-1","?page=0","?page=1.5","?page=1&page=2","?pageSize=51","?pageSize=0","?page=9999999999999999"])(
    "chặn phân trang không hợp lệ %s", async query => {
      expect((await customers(request(admin, query))).status).toBe(400);
    },
  );
  it("từ chối sai phương thức, nguồn hoặc định dạng", async () => {
    expect((await customers(request(admin, "", grant))).status).toBe(405);
    expect((await roles(request(admin))).status).toBe(405);
    expect((await roles(request(admin, "", grant, "https://outside.test"))).status).toBe(403);
    const invalid = request(admin, "", grant);
    invalid.headers.set("content-type", "text/plain");
    expect((await roles(invalid)).status).toBe(415);
    expect((await roles(request(admin, "", { ...grant, action: "ADMIN" }))).status).toBe(400);
    expect((await roles(request(admin, "", { ...grant, userId: "bad" }))).status).toBe(400);
  });
  it("kiểm tra Origin bắt buộc, giới hạn dung lượng và người nhận hợp lệ", async () => {
    expect((await roles(request(admin, "", grant, ""))).status).toBe(403);
    expect((await roles(request(admin, "", { ...grant, extra: "x".repeat(1024) }))).status).toBe(413);
    expect((await roles(request(admin, "", { ...grant, userId: randomUUID() }))).status).toBe(404);
  });
  it("không ghi đè khi hai thao tác cấp cùng nhắm một Customer", async () => {
    const results = await Promise.all([roles(request(admin, "", grant)), roles(request(admin, "", grant))]);
    expect(results.map(r => r.status).sort()).toEqual([200, 409]);
    const reset = await revoke();
    expect((await roles(request(admin, "", reset))).status).toBe(200);
    expect((await roles(request(admin, "", reset))).status).toBe(409);
  });
  it("chặn tự đổi quyền, hạ Admin và sửa vai trò ngoài mô hình", async () => {
    expect((await roles(request(admin, "", { ...grant, action: "revoke", userId: admin.id }))).status).toBe(403);
    expect((await roles(request(admin, "", { ...grant, userId: admin.id }))).status).toBe(403);
    expect((await roles(request(admin, "", { ...grant, role: "ADMIN" }))).status).toBe(400);
    await db.update(schema.users).set({ roleCode: "ADMIN" }).where(eq(schema.users.id, second.id));
    expect((await roles(request(admin, "", { ...grant, action: "revoke", userId: second.id }))).status).toBe(403);
    expect(await admins()).toHaveLength(2);
  });
  it("cấp và thu hồi có hiệu lực ở lần gọi kế tiếp với cùng cookie", async () => {
    const userRole = async () => (await (await me(request(first))).json()).user.role;
    expect(await userRole()).toBe("CUSTOMER");
    expect((await roles(request(admin, "", grant))).status).toBe(200);
    expect(await userRole()).toBe("SUB_ADMIN");
    expect((await customers(request(first))).status).toBe(403);
    expect((await roles(request(first, "", { ...grant, userId: second.id }))).status).toBe(403);
    expect((await roles(request(admin, "", await revoke()))).status).toBe(200);
    expect(await userRole()).toBe("CUSTOMER");
    expect((await customers(request(first))).status).toBe(403);
    expect((await (await customers(request(admin))).json()).total).toBe(2);
  });
  it("khi vai trò đổi trong DB, phiên Admin cũ phải bị chặn ở lần gọi tiếp theo", async () => {
    expect((await customers(request(admin))).status).toBe(200);
    await db.update(schema.users).set({ roleCode: "CUSTOMER" }).where(eq(schema.users.id, admin.id));
    expect((await customers(request(admin))).status).toBe(403);
    expect((await roles(request(admin, "", grant))).status).toBe(403);
  });
  it("phiên hết hạn bị chặn, lỗi nhà cung cấp không làm lộ dữ liệu", async () => {
    provider.mockResolvedValueOnce(Response.json(null));
    expect((await customers(request(admin))).status).toBe(401);
    provider.mockRejectedValueOnce(new Error("private"));
    const failed = await customers(request(admin));
    expect(failed.status).toBe(503);
    expect(await failed.text()).not.toContain("private");
  });
});
