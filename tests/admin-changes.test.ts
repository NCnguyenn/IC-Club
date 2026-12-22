import { randomUUID } from "node:crypto";
import { resolve } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";
import changes, { config } from "../netlify/functions/admin-changes";
import adminOrders from "../netlify/functions/admin-orders";
import adminRequests from "../netlify/functions/admin-requests";
import overview from "../netlify/functions/admin-overview";
import adminProducts from "../netlify/functions/admin-products";
import { sessionCookie } from "../server/auth/session";
import { recordChange } from "../server/changes";
import * as schema from "../server/db/schema";

const client = new PGlite();
const queries: string[] = [];
const db = drizzle(client, { schema, logger: { logQuery(query) { queries.push(query); } } });
const closeDb = vi.fn(async () => {});
vi.mock("../server/db/client", () => ({ createDbClient: () => ({ db, close: closeDb }) }));

const users = ["CUSTOMER", "ADMIN", "SUB_ADMIN"].map(roleCode => ({
  id: randomUUID(), neonAuthId: randomUUID(), roleCode, fullName: roleCode,
  email: roleCode.toLowerCase() + "@example.test", emailVerified: true,
}));
const [customer, admin, deputy] = users;
const origin = "https://club.example.test";

function request(who: typeof admin | null, path: string, id: string | undefined = who?.id, body?: object) {
  const headers = new Headers({ origin, "content-type": "application/json" });
  if (id) headers.set("X-Account-Id", id);
  if (who) headers.set("cookie", sessionCookie({
    token: who.neonAuthId, uid: who.neonAuthId, version: 0, exp: Date.now() + 60000,
    method: who === customer ? "otp" : "password",
  }).split(";")[0]);
  return new Request(origin + "/api/" + path, {
    method: body ? "POST" : "GET", headers, body: JSON.stringify(body),
  });
}

function poll(who: typeof admin | null, after = 0, id: string | undefined = who?.id) {
  return changes(request(who, "admin-changes?after=" + after, id));
}

beforeAll(async () => {
  await migrate(db, { migrationsFolder: resolve("drizzle") });
  await db.insert(schema.roles).values(users.map(({ roleCode }) => ({ code: roleCode, name: roleCode })));
  vi.stubEnv("AUTH_PROOF_SECRET", "x".repeat(40));
  vi.stubEnv("NEON_AUTH_BASE_URL", "https://ep-test.neonauth.ap-southeast-1.aws.neon.tech/neondb/auth");
  vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
    const who = users.find(row => new Headers(init.headers).get("cookie")?.endsWith("=" + row.neonAuthId));
    return Response.json(who ? {
      user: { id: who.neonAuthId, email: who.email, emailVerified: true },
      session: { userId: who.neonAuthId, expiresAt: new Date(Date.now() + 3600000).toISOString() },
    } : null);
  });
});
beforeEach(async () => {
  closeDb.mockReset();
  await client.exec("TRUNCATE notifications, users CASCADE");
  await db.insert(schema.users).values(users);
  queries.length = 0;
});
afterAll(async () => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  await client.close();
});

it("G06 chỉ đọc cho đúng tài khoản Ban Chủ nhiệm, kể cả khi vừa thu hồi quyền", async () => {
  expect((await overview(request(null, "admin-overview"))).status).toBe(401);
  expect((await overview(request(customer, "admin-overview"))).status).toBe(403);
  expect((await overview(request(admin, "admin-overview", deputy.id))).status).toBe(403);
  expect((await overview(request(admin, "admin-overview?role=ADMIN"))).status).toBe(400);
  expect((await overview(request(admin, "admin-overview", admin.id, {}))).status).toBe(405);
  const session = request(deputy, "admin-overview");
  const result = await overview(session);
  expect(result.headers.get("cache-control")).toBe("no-store");
  expect(await result.json()).toEqual({cursor:0, counts:{pending:0, fresh:0, waiting:0, quotes:0},
    orders:[], tickets:[], products:[]});
  await db.update(schema.users).set({roleCode:"CUSTOMER", authVersion:1}).where(eq(schema.users.id, deputy.id));
  expect((await overview(session)).status).toBe(401);
});

it("G06 đếm tách phiếu mới và đang chờ, lấy tin mới nhất, bỏ phiếu đã xóa hoặc hoàn tất", async () => {
  const read = async () => (await overview(request(deputy, "admin-overview"))).json();
  const queue = async () => (await adminRequests(request(admin, "admin-requests?status=WAITING"))).json();
  const [ticket] = await db.insert(schema.requests).values({
    type:"CUSTOM", quantity:1, name:"Minh", userId:customer.id, requestId:randomUUID(), email:customer.email,
    description:"Chế tạo", reference:"", subject:"Robot",
  }).returning();
  expect((await read()).counts).toMatchObject({fresh:1, waiting:0});
  const change = (status: "IN_PROGRESS" | "COMPLETED") => db.update(schema.requests).set({status});
  await change("IN_PROGRESS");
  expect((await read()).tickets[0].excerpt).toBe("Chế tạo");
  const message = (staff: boolean, body: string) => db.insert(schema.messages).values({
    ticketId:ticket.id, authorId:staff ? admin.id : customer.id, staff,
    roleCode:staff ? "ADMIN" : "CUSTOMER", requestId:randomUUID(), body,
  });
  await message(true, "Đã nhận");
  expect((await read()).counts).toMatchObject({fresh:0, waiting:0});
  await message(false, "Tin trước");
  await message(false, "Tin sau");
  const data = await read();
  expect(data.counts.waiting).toBe(1);
  expect(data.tickets).toEqual([{code:ticket.code, name:"Minh", subject:"Robot", excerpt:"Tin sau", updatedAt:expect.any(String)}]);
  expect((await queue()).tickets.map((t: {code:string}) => t.code)).toEqual([ticket.code]);
  await change("COMPLETED");
  expect((await read()).counts.waiting).toBe(0);
  await change("IN_PROGRESS");
  await db.update(schema.requests).set({deletedAt:new Date()});
  expect((await queue()).total).toBe(0);
  expect((await read()).tickets).toEqual([]);
});

it("G06 giới hạn bản xem trước, đếm đủ đơn chờ và sản phẩm hiện chưa có giá như bộ lọc", async () => {
  const rows = await db.insert(schema.orders).values(Array.from({length:5}, () => ({
    userId:customer.id, requestId:randomUUID(), requestHash:"test", method:"pickup" as const,
    name:"An", phone:"0000000000", note:"riêng", address:"CLB", total:80000,
  }))).returning();
  await db.insert(schema.categories).values({id:"kit", name:"Kit", sortOrder:0});
  await db.insert(schema.products).values(Array.from({length:9}, (_, i) => ({
    id:"kit-"+i, categoryId:"kit", name:"Kit "+i, summary:"Mẫu", details:"Chi tiết",
    sortOrder:i, price:i === 8 ? 30000 : null, isVisible:i !== 7,
  })));
  const read = async () => (await overview(request(admin, "admin-overview"))).json();
  const data = await read();
  expect(data.counts).toMatchObject({pending:5,quotes:7});
  expect(data.orders).toHaveLength(3);
  expect(data.orders[0]).toEqual({code:rows[4].code, method:"pickup", total:80000, createdAt:expect.any(String)});
  expect(data.products).toHaveLength(6);
  expect(data.products[0]).toEqual({id:"kit-0", name:"Kit 0", image:null});
  expect((await (await adminProducts(request(deputy, "admin-products?status=quote"))).json()).total).toBe(7);
  await db.update(schema.products).set({price:64000});
  await db.update(schema.orders).set({status:"CONFIRMED"});
  expect((await read()).counts).toMatchObject({pending:0,quotes:0});
});

it("chỉ nhận GET với đúng một mốc nguyên, không âm và an toàn", async () => {
  expect(config).toEqual({ path: "/api/admin-changes" });
  const post = await changes(request(admin, "admin-changes?after=0", admin.id, {}));
  expect(post.status).toBe(405);
  expect(post.headers.get("allow")).toBe("GET");
  for (const query of ["", "after=", "after=-1", "after=0.5", "after=1e3", "after=9007199254740992",
    "after=0&after=1", "after=1&limit=2"]) {
    expect((await changes(request(admin, "admin-changes?" + query))).status).toBe(400);
  }
});

it("kiểm tra tài khoản trước cả khi không có thay đổi, từ chối Guest, khách và tab cũ", async () => {
  for (const [actor, id, status] of [
    [null, admin.id, 401], [customer, customer.id, 403], [deputy, admin.id, 403], [admin, "", 403],
  ] as const) {
    const result = await poll(actor, 0, id);
    expect(result.status).toBe(status);
    expect(result.headers.get("cache-control")).toBe("no-store");
    expect(await result.json()).toEqual({ error: expect.any(String) });
  }
});

it.each([{ authVersion: 1 }, { roleCode: "CUSTOMER" }, { emailVerified: false }])(
  "chặn phiên cũ ngay cả khi hồ sơ đổi sau xác thực %o", async update => {
    expect((await poll(deputy)).status).toBe(200);
    await db.transaction(tx => recordChange(tx, "order", "DH-0001"));
    closeDb.mockImplementationOnce(async () => {
      await db.update(schema.users).set(update).where(eq(schema.users.id, deputy.id));
    });
    for (let i = 0; i < 2; i++) {
      const result = await poll(deputy);
      expect(result.status).toBe(401);
      expect(result.headers.has("set-cookie")).toBe(false);
      expect(await result.json()).toEqual({ error: expect.any(String) });
    }
  },
);

it("không trả dữ liệu hoặc gia hạn cookie khi phiên hết hạn trong lúc đọc", async () => {
  const expired = Date.now() + 120000;
  const clock = vi.spyOn(Date, "now");
  try {
    closeDb.mockImplementationOnce(async () => { clock.mockReturnValue(expired); });
    const result = await poll(admin);
    expect(result.status).toBe(401);
    expect(result.headers.has("set-cookie")).toBe(false);
    expect(await result.json()).toEqual({ error: expect.any(String) });
  } finally {
    clock.mockRestore();
  }
});

it("cả hai danh sách lấy cùng mốc trước khi đọc, không lọc mốc theo kết quả tìm kiếm", async () => {
  async function lists(cursor: number) {
    queries.length = 0;
    const order = await adminOrders(request(deputy, "admin-orders", deputy.id, { q: "không có", status: "", page: 1 }));
    const ticket = await adminRequests(request(admin, "admin-requests?type=SUPPORT"));
    expect(await order.json()).toMatchObject({ cursor, orders: [] });
    expect(await ticket.json()).toMatchObject({ cursor, tickets: [] });
    const reads = queries.map(query => query.match(/from "(notifications|orders|requests)"/)?.[1]).filter(Boolean);
    expect(reads).toEqual(["notifications", "orders", "orders", "notifications", "requests", "requests"]);
  }
  await lists(0);
  await db.transaction(tx => recordChange(tx, "delete", "YC-0001"));
  await lists(1);
  await db.transaction(tx => recordChange(tx, "order-status", "DH-0012"));
  await lists(2);
});

it("chia trang khi trùng thời điểm, không mất mốc xóa, chỉ trả loại và mã nghiệp vụ", async () => {
  const expected = Array.from({ length: 101 }, (_, i) => ({
    id: i + 1, kind: "message" as const, code: "HT-" + (1000 + i),
  }));
  await db.transaction(async tx => {
    for (const { code, kind } of expected) await recordChange(tx, kind, code);
    await recordChange(tx, "delete", "HT-1000");
  });
  expect(await db.selectDistinct({ at: schema.notifications.createdAt }).from(schema.notifications)).toHaveLength(1);
  const first = await poll(deputy);
  expect(first.headers.get("cache-control")).toBe("no-store");
  const page = await first.json();
  expect(page).toEqual({ changes: expected.slice(0, 100), cursor: 100, more: true });
  const next = await (await poll(admin, page.cursor)).json();
  expect(next).toEqual({ changes: [expected[100], { id: 102, kind: "delete", code: "HT-1000" }], cursor: 102, more: false });
  queries.length = 0;
  expect(await (await poll(deputy, next.cursor)).json()).toEqual({ cursor: 102, changes: [], more: false });
  expect(queries.join(" ")).not.toMatch(/from "(orders|requests|messages)"/);
});

it("giữ mốc liên tiếp khi một giao dịch hủy, hai người ghi và một lượt đọc lỗi", async () => {
  await expect(db.transaction(async tx => {
    await recordChange(tx, "ticket", "HT-0002");
    // PGlite chỉ có một kết nối, kiểm tra khóa thật trước khi hủy giao dịch.
    const locks = await tx.execute(sql`SELECT mode FROM pg_locks WHERE relation = 'notifications'::regclass AND granted`);
    expect(locks.rows).toContainEqual({ mode: "ShareRowExclusiveLock" });
    throw new Error("hủy");
  })).rejects.toThrow("hủy");
  const codes = ["HT-0003", "YC-0004"];
  await Promise.all(codes.map(code => db.transaction(tx => recordChange(tx, "ticket", code))));
  await client.exec("ALTER TABLE notifications RENAME TO unavailable");
  try {
    const failed = await poll(admin);
    expect(failed.status).toBe(503);
    expect(await failed.json()).toEqual({ error: expect.any(String) });
  } finally {
    await client.exec("ALTER TABLE unavailable RENAME TO notifications");
  }
  const page = await (await poll(admin)).json();
  expect(page).toMatchObject({ cursor: 2, changes: [{ id: 1 }, { id: 2 }], more: false });
  expect(page.changes.map((event: { code: string }) => event.code).sort()).toEqual(codes);
});
