import { randomUUID } from "node:crypto";
import { resolve } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { readMigrationFiles } from "drizzle-orm/migrator";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";
import adminOrders from "../netlify/functions/admin-orders";
import orders from "../netlify/functions/orders";
import * as schema from "../server/db/schema";
import type { Order } from "../shared/orders";

const client = new PGlite();
const logQuery = vi.fn<(query: string) => void>();
const db = drizzle(client, { schema, logger: { logQuery } });
const migrationsFolder = resolve("drizzle");
const users = ["CUSTOMER", "ADMIN", "SUB_ADMIN"].map(role => ({ role, id: randomUUID() }));
const [customer, admin, deputy] = users;
vi.mock("../server/db/client", () => ({ createDbClient: () => ({ db, close: async () => {} }) }));
vi.mock("../server/auth/session", async importOriginal => ({
  ...await importOriginal<typeof import("../server/auth/session")>(),
  currentSession: async (request: Request) => {
    const user = users.find(u => u.id === request.headers.get("x-test-session"));
    return user ? {
      user, authVersion: 0, refreshCookie: "sample=1", expiresAt: new Date(Date.now() + 60000).toISOString(),
    } : null;
  },
}));

const origin = "https://shop.example.test";
const purchase = {
  requestId: randomUUID(), source: "direct", name: "Đặng Ngọc Thu", phone: "000 000 0123",
  confirmed: true, method: "delivery", address: "Đường số 8, Cái Răng", note: "Gọi trước",
  items: [{ productId: "board", price: 160000, quantity: 2, priceVersion: 1 }],
};
const filters = { q: "", status: "", page: 1 };
let saved: Order;

function call(user: typeof admin | null, method: string, data?: unknown, path = "admin-orders", headers: Record<string, string> = {}) {
  const handler = path.startsWith("admin-orders") ? adminOrders : orders;
  return handler(new Request(origin + "/api/" + path, {
    method, body: typeof data === "string" ? data : JSON.stringify(data),
    headers: { origin, "content-type": "application/json", "x-test-session": user?.id ?? "",
      "X-Account-Id": user?.id ?? "", ...headers },
  }));
}

async function seed(database: typeof db) {
  await database.insert(schema.roles).values(users.map(({ role }) => ({ code: role, name: role })));
  await database.insert(schema.users).values(users.map(({ id, role }) => ({
    id, neonAuthId: randomUUID(), fullName: role, roleCode: role, email: role + "@example.test", emailVerified: true,
  })));
  await database.insert(schema.categories).values({ id: "boards", name: "Mạch", sortOrder: 0 });
  await database.insert(schema.products).values({
    id: "board", name: "Bo mạch", categoryId: "boards", price: 160000, summary: "", details: "", sortOrder: 0,
  });
}

beforeAll(async () => {
  await migrate(db, { migrationsFolder });
  await seed(db);
});
afterAll(async () => { await client.close(); });
beforeEach(async () => {
  await client.exec("TRUNCATE orders, order_items, notifications");
  await db.update(schema.users).set({ orderWindowStart: null, orderAttempts: 0 });
  await db.update(schema.products).set({ name: "Bo mạch", price: 160000, isVisible: true });
  await db.update(schema.users).set({ roleCode: deputy.role, authVersion: 0, emailVerified: true })
    .where(eq(schema.users.id, deputy.id));
  const result = await call(customer, "POST", purchase, "orders");
  expect(result.status).toBe(201);
  saved = (await result.json()).order;
});

it("nâng từ 0004 giữ nguyên đơn, dòng hàng và ràng buộc trạng thái P0", async () => {
  const old = new PGlite();
  try {
    const previous = drizzle(old, { schema });
    const files = readMigrationFiles({ migrationsFolder });
    for (const file of files.slice(0, 5)) await old.exec(file.sql.join("\n"));
    await seed(previous);
    const { name, phone, method, address, note, total } = saved;
    const [row] = await previous.insert(schema.orders).values({
      name, phone, method, address, note, total, userId: customer.id, requestId: purchase.requestId, requestHash: "test",
    }).returning();
    const lines = await previous.insert(schema.orderItems).values({
      ...saved.items[0], orderId: row.id, position: 0,
    }).returning();
    for (const file of files.slice(5)) await old.exec(file.sql.join("\n"));
    expect(await previous.select().from(schema.orders)).toEqual([row]);
    expect(await previous.select().from(schema.orderItems)).toEqual(lines);
    await old.query("UPDATE orders SET status = 'CONFIRMED'");
    await expect(old.query("UPDATE orders SET status = 'SHIPPING'")).rejects.toMatchObject({ code: "23514" });
  } finally {
    await old.close();
  }
});

it("trả 5 đơn mới nhất, chỉ đủ thông tin danh sách và lùi về trang cuối còn đơn", async () => {
  const createdAt = new Date("2025-01-01T00:00:00Z");
  const extra = await db.insert(schema.orders).values(Array.from({ length: 6 }, (_, i) => ({
    requestId: randomUUID(), requestHash: "test", userId: customer.id, createdAt, name: "Người thử " + i,
    phone: "0000000456", method: "pickup" as const, address: "Điểm thử", note: "", total: 160000,
  }))).returning();
  const first = await call(deputy, "POST", filters);
  expect(first.status).toBe(200);
  expect(first.headers.get("cache-control")).toBe("no-store");
  expect(first.headers.get("set-cookie")).toBe("sample=1");
  const rows = [saved, ...extra.reverse()].map(({ code, name, method, createdAt, status, total }) => ({
    code, name, method, createdAt: new Date(createdAt).toISOString(), status, total,
  }));
  expect(await first.json()).toEqual({ orders: rows.slice(0, 5), page: 1, pageSize: 5, total: 7, cursor: 1 });
  const last = await call(admin, "POST", { ...filters, page: 99 });
  expect(await last.json()).toEqual({ orders: rows.slice(5), page: 2, pageSize: 5, total: 7, cursor: 1 });
});

it("tìm theo mã, tên, điện thoại, địa chỉ kết hợp trạng thái và xử lý khi hết kết quả", async () => {
  const [confirmed] = await db.insert(schema.orders).values({
    requestId: randomUUID(), requestHash: "test", userId: customer.id, name: "Ngọc Anh", method: "pickup",
    phone: "0000000456", address: "Điểm thử", note: "", total: 160000, status: "CONFIRMED",
  }).returning();
  async function search(q: string, status = "") {
    const result = await call(deputy, "POST", { q, status, page: 3 });
    expect(result.status).toBe(200);
    return result.json();
  }
  for (const q of [saved.code.toLowerCase(), "  dang NGỌC ", "000 000-0123", "000-0123", "cai rang"]) {
    expect(await search(q)).toMatchObject({ orders: [{ code: saved.code }], total: 1, page: 1 });
  }
  expect(await search("Ngọc")).toMatchObject({ total: 2 });
  expect(await search("Ngọc", "CONFIRMED")).toMatchObject({ orders: [{ code: confirmed.code }], total: 1 });
  expect(await search("", "PENDING")).toMatchObject({ orders: [{ code: saved.code }], total: 1 });
  expect(await search(saved.note)).toMatchObject({ total: 0 });
  for (const q of ["%", "_", "' OR 1=1 --", "Đặng"]) {
    expect(await search(q, "CONFIRMED")).toEqual({ orders: [], page: 1, pageSize: 5, total: 0, cursor: 1 });
  }
  await client.exec("TRUNCATE orders, order_items");
  expect(await search("")).toEqual({ orders: [], page: 1, pageSize: 5, total: 0, cursor: 1 });
});

it("đọc lại quyền đúng một lần nếu khóa người trực xung đột với giao dịch thu hồi quyền", async () => {
  const conflict = new Error("transaction", { cause: { code: "40001" } });
  const tx = vi.spyOn(db, "transaction");
  try {
    tx.mockImplementationOnce(async () => {
      await db.update(schema.users).set({ roleCode: customer.role, authVersion: 1 }).where(eq(schema.users.id, deputy.id));
      throw conflict;
    });
    const result = await call(deputy, "POST", filters);
    expect(result.status).toBe(401);
    expect(await result.json()).not.toHaveProperty("orders");
    expect(tx).toHaveBeenCalledTimes(2);
    tx.mockRejectedValueOnce(conflict).mockRejectedValueOnce(conflict);
    expect((await call(admin, "POST", filters)).status).toBe(503);
    expect(tx).toHaveBeenCalledTimes(4);
    tx.mockRejectedValueOnce(conflict);
    expect((await call(admin, "PATCH", { code: saved.code, expectedStatus: "PENDING", status: "CANCELLED" })).status).toBe(503);
    expect(tx).toHaveBeenCalledTimes(5);
  } finally {
    tx.mockRestore();
  }
});

it("chỉ tìm kiếm bằng JSON hợp lệ trong thân POST, chặn trường lạ và phân trang sai", async () => {
  for (const change of [{ status: "ALL" }, { status: null }, { page: 0 }, { page: 1.5 }, { page: "1" },
    { q: 1 }, { q: "\0" }, { q: "x".repeat(301) }, { pageSize: 100 }, { userId: customer.id }]) {
    expect((await call(admin, "POST", { ...filters, ...change })).status).toBe(400);
  }
  expect((await call(admin, "GET", undefined, "admin-orders?q=test")).status).toBe(400);
  expect((await call(admin, "POST", filters, "admin-orders?q=test")).status).toBe(400);
});

it.each(["account", "list", "order", "order-status"])("phiên hết hạn lúc chờ %s, không trả dữ liệu hay ghi dở", async step => {
  const cart = { userId: customer.id, productId: "board", quantity: 2 };
  if (step === "order") await db.insert(schema.cartItems).values(cart);
  const later = Date.now() + 120000;
  const clock = vi.spyOn(Date, "now");
  try {
    logQuery.mockReset().mockImplementation(query => {
      const wait = step === "account" ? /from "users".*for share/i
        : step === "list" ? /from "orders".*limit/i : /lock table "notifications"/i;
      if (wait.test(query)) clock.mockReturnValue(later);
    });
    const result = step === "order" ? await call(customer, "POST", { ...purchase, source: "cart", requestId: randomUUID() }, "orders")
      : step === "order-status" ? await call(admin, "PATCH", { code: saved.code, expectedStatus: "PENDING", status: "CONFIRMED" })
      : await call(admin, "POST", filters);
    expect(Date.now()).toBe(later);
    expect(result.status).toBe(401);
    expect(result.headers.has("set-cookie")).toBe(false);
    expect(await result.json()).toEqual({ error: expect.any(String) });
    if (step === "account") {
      expect(logQuery.mock.calls.some(([query]) => query.includes('from "notifications"'))).toBe(false);
    }
    expect(await db.select().from(schema.orders)).toMatchObject([{ code: saved.code, status: "PENDING" }]);
    expect(await db.select().from(schema.orderItems)).toHaveLength(1);
    expect(await db.select().from(schema.notifications)).toMatchObject([{ id: 1, kind: "order" }]);
    if (step === "order") {
      expect(await db.select().from(schema.cartItems)).toEqual([cart]);
      expect(await db.select().from(schema.users).where(eq(schema.users.id, customer.id))).toMatchObject([{ orderAttempts: 1 }]);
    }
  } finally {
    logQuery.mockReset();
    clock.mockRestore();
    if (step === "order") await db.delete(schema.cartItems);
  }
});

it.each(["POST", "PATCH"])("%s chặn khách, tab cũ, mất quyền, sai nguồn hoặc dữ liệu không hợp lệ", async method => {
  const data = method === "POST" ? filters : { code: saved.code, expectedStatus: "PENDING", status: "CANCELLED" };
  expect((await call(null, method, data)).status).toBe(401);
  expect((await call(customer, method, data)).status).toBe(403);
  const invalidHeaders: Record<string, string>[] = [
    { "X-Account-Id": "" }, { "X-Account-Id": admin.id }, { origin: "" }, { origin: "https://other.test" },
  ];
  for (const headers of invalidHeaders) {
    expect((await call(deputy, method, data, "admin-orders", headers)).status).toBe(403);
  }
  expect((await call(admin, method, data, "admin-orders", { "content-type": "text/plain" })).status).toBe(415);
  expect((await call(admin, method, "a".repeat(65536))).status).toBe(413);
  for (const invalid of ["{", [], null, {}]) expect((await call(admin, method, invalid)).status).toBe(400);
  for (const change of [{ authVersion: 1 }, { roleCode: "CUSTOMER" }, { emailVerified: false }]) {
    await db.update(schema.users).set({ roleCode: deputy.role, authVersion: 0, emailVerified: true, ...change })
      .where(eq(schema.users.id, deputy.id));
    const response = await call(deputy, method, data);
    expect(response.status).toBe(401);
    expect(response.headers.has("set-cookie")).toBe(false);
    expect(await response.json()).toEqual({ error: expect.any(String) });
  }
  expect(await db.select().from(schema.orders)).toMatchObject([{ code: saved.code, status: "PENDING" }]);
});

it("Phó Admin xác nhận, Admin hoàn thành theo giá chốt, chủ đơn đọc và gửi lại nhận đúng trạng thái", async () => {
  await db.update(schema.products).set({ name: "Tên khác", price: 1, isVisible: false });
  const { code } = saved;
  const confirm = await call(deputy, "PATCH", { code, expectedStatus: "PENDING", status: "CONFIRMED" });
  expect(confirm.status).toBe(200);
  expect(confirm.headers.get("cache-control")).toBe("no-store");
  expect(await confirm.json()).toEqual({ order: { ...saved, status: "CONFIRMED" } });
  const list = await call(admin, "POST", { ...filters, status: "CONFIRMED" });
  expect(await list.json()).toMatchObject({ orders: [{ code, total: 320000 }], total: 1 });
  const complete = await call(admin, "PATCH", { code, expectedStatus: "CONFIRMED", status: "COMPLETED" });
  const final = { order: { ...saved, status: "COMPLETED" } };
  expect(complete.status).toBe(200);
  expect(await complete.json()).toEqual(final);
  for (const [user, path] of [[deputy, "admin-orders"], [customer, "orders"]] as const) {
    expect(await (await call(user, "GET", undefined, path + "?code=" + code)).json()).toEqual(final);
  }
  expect(await (await call(customer, "POST", purchase, "orders")).json()).toEqual(final);
  expect(await db.select().from(schema.orders)).toHaveLength(1);
  expect(await db.select().from(schema.notifications).orderBy(schema.notifications.id)).toMatchObject([
    { id: 1, code, kind: "order" }, { id: 2, code, kind: "order-status" }, { id: 3, code, kind: "order-status" },
  ]);
});

it.each(["PENDING", "CONFIRMED"])("hủy từ %s vẫn mở lại được toàn bộ đơn và dòng hàng", async expectedStatus => {
  if (expectedStatus === "CONFIRMED") await db.update(schema.orders).set({ status: "CONFIRMED" });
  const { code } = saved;
  const result = await call(admin, "PATCH", { code, expectedStatus, status: "CANCELLED" });
  expect(result.status).toBe(200);
  const cancelled = { order: { ...saved, status: "CANCELLED" } };
  expect(await result.json()).toEqual(cancelled);
  expect(await (await call(deputy, "GET", undefined, "admin-orders?code=" + code)).json()).toEqual(cancelled);
});

it("hai người trực cập nhật từ cùng phiên bản chỉ ghi một lần, trả 409 cho người còn lại", async () => {
  const change = { code: saved.code, expectedStatus: "PENDING", status: "CONFIRMED" };
  const responses = await Promise.all([
    call(deputy, "PATCH", change), call(admin, "PATCH", { ...change, status: "CANCELLED" }),
  ]);
  expect(responses.map(r => r.status).sort()).toEqual([200, 409]);
  const [winner, loser] = responses[0].ok ? responses : responses.reverse();
  const accepted = await winner.json();
  expect(await loser.json()).toEqual({ error: expect.any(String) });
  expect((await call(admin, "PATCH", change)).status).toBe(409);
  expect(await db.select().from(schema.notifications).orderBy(schema.notifications.id)).toMatchObject([
    { id: 1, kind: "order" }, { id: 2, kind: "order-status" },
  ]);
  expect(await (await call(admin, "GET", undefined, "admin-orders?code=" + saved.code)).json()).toEqual(accepted);
});

it("không đổi trạng thái đơn nếu không thể ghi mốc, thử lại không bỏ số", async () => {
  const change = { code: saved.code, expectedStatus: "PENDING", status: "CONFIRMED" };
  await client.exec("ALTER TABLE notifications ADD CONSTRAINT test_failure CHECK (kind = 'order')");
  try {
    expect((await call(admin, "PATCH", change)).status).toBe(503);
    expect(await db.select().from(schema.orders)).toMatchObject([{ status: "PENDING" }]);
  } finally {
    await client.exec("ALTER TABLE notifications DROP CONSTRAINT test_failure");
  }
  expect((await call(admin, "PATCH", change)).status).toBe(200);
  expect(await db.select().from(schema.notifications).orderBy(schema.notifications.id)).toMatchObject([
    { id: 1, kind: "order" }, { id: 2, kind: "order-status" },
  ]);
});

it("không bỏ bước, lùi lại hoặc thay đổi trạng thái kết thúc", async () => {
  const blocked = {
    PENDING: ["PENDING", "COMPLETED"],
    CONFIRMED: ["PENDING", "CONFIRMED"],
    COMPLETED: ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"],
    CANCELLED: ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"],
  };
  for (const expectedStatus of ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"] as const) {
    await db.update(schema.orders).set({ status: expectedStatus });
    for (const status of blocked[expectedStatus]) {
      const result = await call(deputy, "PATCH", { code: saved.code, expectedStatus, status });
      expect(result.status).toBe(400);
    }
    expect(await db.select().from(schema.orders)).toMatchObject([{ status: expectedStatus }]);
  }
});

it("chặn xóa, sửa giá hay đổi trường khác và từ chối mã đơn không tồn tại", async () => {
  const data = { code: saved.code, expectedStatus: "PENDING", status: "CONFIRMED" };
  for (const change of [{ code: "DH-12" }, { expectedStatus: null }, { expectedStatus: undefined }, { status: "SHIPPING" },
    { code: [saved.code] }, { status: ["CONFIRMED"] }, { total: 0 }, { items: [] }, { userId: admin.id }]) {
    expect((await call(admin, "PATCH", { ...data, ...change })).status).toBe(400);
  }
  expect((await call(admin, "PATCH", data, "admin-orders?total=0")).status).toBe(400);
  expect((await call(admin, "PATCH", { ...data, code: "DH-999999" })).status).toBe(404);
  expect((await call(admin, "PATCH", data, "orders")).status).toBe(405);
  for (const user of [admin, deputy]) {
    expect((await call(user, "DELETE", data)).status).toBe(405);
    expect((await call(user, "PUT", data)).status).toBe(405);
  }
  expect(await (await call(customer, "GET", undefined, "orders?code=" + saved.code)).json()).toEqual({ order: saved });
});
