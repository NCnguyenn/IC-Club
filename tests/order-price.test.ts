import { randomUUID } from "node:crypto";
import { resolve } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";
import adminOrders from "../netlify/functions/admin-orders";
import orders from "../netlify/functions/orders";
import { saveProduct } from "../server/catalog/write";
import * as schema from "../server/db/schema";

const client = new PGlite();
const db = drizzle(client, { schema });
vi.mock("../server/db/client", () => ({ createDbClient: () => ({ db, close: async () => {} }) }));
const users = ["CUSTOMER", "CUSTOMER", "ADMIN", "SUB_ADMIN"].map(role => ({ role, id: randomUUID() }));
const [a, b, admin, deputy] = users;
let account: typeof a | null = a;
vi.mock("../server/auth/session", async importOriginal => ({
  ...await importOriginal<typeof import("../server/auth/session")>(),
  currentSession: async () => account ? {
    user: account, authVersion: 0, refreshCookie: "sample=1", expiresAt: new Date(Date.now() + 60000).toISOString(),
  } : null,
}));

const item = { productId: "board", quantity: 1, price: 120000, priceVersion: 1 };
const line = { userId: a.id, productId: item.productId, quantity: 1 };
const body = {
  requestId: randomUUID(), source: "cart", name: "Khách thử nghiệm", phone: "000 000 000",
  confirmed: true, method: "delivery", address: "Địa chỉ thử", note: "Gọi trước", items: [item],
};
const origin = "https://shop.example.test";
const direct = { ...body, source: "direct" };
const board = eq(schema.products.id, item.productId);
function call(data?: unknown, path = "orders", id: string | undefined = account?.id, source = origin, type = "application/json") {
  const headers = new Headers({ origin: source, "content-type": type });
  if (id) headers.set("X-Account-Id", id);
  const handler = path.startsWith("admin-orders") ? adminOrders : orders;
  return handler(new Request(origin + "/api/" + path, {
    method: data === undefined ? "GET" : "POST", headers,
    body: typeof data === "string" ? data : JSON.stringify(data),
  }));
}

beforeAll(async () => {
  await migrate(db, { migrationsFolder: resolve("drizzle") });
  await db.insert(schema.roles).values([...new Set(users.map(u => u.role))].map(code => ({ code, name: code })));
  await db.insert(schema.users).values(users.map(({ id, role }, i) => ({
    id, neonAuthId: randomUUID(), fullName: role, roleCode: role, email: i + "@example.test", emailVerified: true,
  })));
  await db.insert(schema.categories).values({ id: "boards", name: "Mạch", sortOrder: 0 });
  await db.insert(schema.products).values(["board", "extra"].map(id => ({
    id, name: "Bo mạch", categoryId: "boards", price: 120000, summary: "", details: "", sortOrder: 0,
  })));
});
afterAll(async () => { await client.close(); });
beforeEach(async () => {
  account = a;
  await client.exec("TRUNCATE orders, order_items");
  await db.update(schema.users).set({ authVersion: 0, emailVerified: true, orderWindowStart: null, orderAttempts: 0 });
  await db.update(schema.categories).set({ isVisible: true });
  await db.update(schema.products).set({ name: "Bo mạch", price: 120000, version: 1, priceVersion: 1, isVisible: true });
  await db.delete(schema.settings);
  await db.delete(schema.cartItems);
  await db.insert(schema.cartItems).values(line);
});

it("120.000 → 160.000 chưa tạo đơn trước khi duyệt, bấm hai lần chỉ chốt một đơn", async () => {
  const updated = await saveProduct(db, { user: deputy, authVersion: 0, expiresAt: new Date(Date.now()+60_000).toISOString() }, {
    id: item.productId, isVisible: true, version: 1,
    content: { name: "Bo mạch", price: 160000, categoryId: "boards", summary: "Mẫu", details: "Mẫu" },
  });
  expect(updated.status).toBe(200);
  const stale = await call(body);
  expect(stale.status).toBe(409);
  const change = { productId: item.productId, price: 160000, priceVersion: 2 };
  expect(await stale.json()).toEqual({ reason: "price", error: expect.any(String), changes: [change] });
  expect(await db.select().from(schema.orders)).toEqual([]);
  expect(await db.select().from(schema.orderItems)).toEqual([]);
  expect(await db.select().from(schema.cartItems)).toEqual([line]);
  const accepted = { ...body, items: [{ ...item, ...change }] };
  const both = await Promise.all([call(accepted), call(accepted)]);
  expect(both.map(r => r.status).sort()).toEqual([200, 201]);
  const result = await both[0].json();
  expect(new Date(result.order.createdAt).toISOString()).toBe(result.order.createdAt);
  expect(await both[1].json()).toEqual(result);
  expect(result.order).toEqual({
    code: expect.stringMatching(/^DH-\d{4,}$/), createdAt: expect.any(String), status: "PENDING",
    name: body.name, phone: "000000000", address: body.address, method: "delivery", note: body.note, total: 160000,
    items: [{ productId: "board", name: "Bo mạch", price: 160000, quantity: 1 }],
  });
  expect(await db.select().from(schema.orders)).toMatchObject([{ userId: a.id, total: 160000, code: result.order.code }]);
  expect(await db.select().from(schema.orderItems)).toMatchObject(result.order.items);
  expect(await db.select().from(schema.cartItems)).toEqual([]);
  await db.insert(schema.cartItems).values(line);
  await db.update(schema.products).set({ name: "Tên mới", price: 240000, priceVersion: 3, isVisible: false });
  const retry = await call(accepted);
  expect(retry.status).toBe(200);
  expect(await retry.json()).toEqual(result);
  expect(await db.select().from(schema.cartItems)).toEqual([line]);
  const path = "orders?code=" + result.order.code;
  expect(await (await call(undefined, path)).json()).toEqual(result);
  for (const staff of [admin, deputy]) {
    account = staff;
    const response = await call(undefined, "admin-" + path);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("set-cookie")).toBe("sample=1");
    expect(await response.json()).toEqual(result);
  }
});

it("giữ thứ tự và tính đủ tổng của 50 dòng × 99 sản phẩm theo giá nguyên lớn nhất", async () => {
  const items = Array.from({ length: 50 }, (_, i) => ({
    productId: "test-" + (50 - i), price: 2147483647, quantity: 99, priceVersion: 1,
  }));
  await db.insert(schema.products).values(items.map(({ productId, price }) => ({
    id: productId, name: "Mạch " + productId, categoryId: "boards", price, summary: "", details: "", sortOrder: 1,
  })));
  await db.insert(schema.cartItems).values(items.map(({ productId, quantity }) => ({ userId: a.id, productId, quantity })));
  const response = await call({ ...body, items });
  expect(response.status).toBe(201);
  const { order } = await response.json();
  expect(order.total).toBe(50 * 99 * 2147483647);
  expect(order.items).toEqual(items.map(({ productId, price, quantity }) => ({
    productId, name: "Mạch " + productId, price, quantity,
  })));
  expect(await db.select().from(schema.cartItems)).toEqual([line]);
});

it("so cả giá và phiên bản, chỉ báo từng dòng đổi, không lộ giá ẩn", async () => {
  const extra = { ...item, productId: "extra" };
  await db.insert(schema.cartItems).values({ ...line, productId: extra.productId });
  const cart = { ...body, items: [item, extra] };
  for (const patch of [{ price: 1 }, { priceVersion: 9 }]) {
    const stale = await call({ ...cart, items: [{ ...item, ...patch }, extra] });
    expect(stale.status).toBe(409);
    expect(await stale.json()).toEqual({ error: expect.any(String), reason: "price",
      changes: [{ productId: "board", price: 120000, priceVersion: 1 }] });
  }
  await db.update(schema.products).set({ price: null, priceVersion: 2 }).where(board);
  expect(await (await call(cart)).json()).toEqual({ error: expect.any(String), reason: "unavailable",
    changes: [{ productId: "board", price: null, priceVersion: 2 }] });
  await db.update(schema.products).set({ isVisible: false }).where(board);
  await db.update(schema.products).set({ priceVersion: 3 }).where(eq(schema.products.id, "extra"));
  expect(await (await call(cart)).json()).toEqual({ error: expect.any(String), reason: "unavailable",
    changes: [{ productId: "board", price: null, priceVersion: null },
      { productId: "extra", price: 120000, priceVersion: 3 }] });
  await db.update(schema.categories).set({ isVisible: false });
  for (const productId of ["extra", "missing"]) {
    const response = await call({ ...direct, items: [{ ...item, productId }] });
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ error: expect.any(String), reason: "unavailable",
      changes: [{ productId, price: null, priceVersion: null }] });
  }
  expect(await db.select().from(schema.orders)).toEqual([]);
  expect(await db.select().from(schema.orderItems)).toEqual([]);
});

it("Mua ngay giữ giỏ, chốt nơi nhận tại CLB và tổng vượt giới hạn integer", async () => {
  const price = 2147483647;
  await db.update(schema.products).set({ price }).where(board);
  const pickup = { ...direct, address: "Điểm thử", method: "pickup", items: [{ ...item, quantity: 99, price }] };
  expect((await call(pickup)).status).toBe(422);
  expect(await db.select().from(schema.orders)).toEqual([]);
  expect(await db.select().from(schema.orderItems)).toEqual([]);
  await db.insert(schema.settings).values({ key: "pickup_address", value: "Điểm thử" });
  const changed = await call({ ...pickup, address: "Địa điểm khách đã xem" });
  expect(changed.status).toBe(422);
  expect((await changed.json()).error).toContain("đã thay đổi");
  expect(await db.select().from(schema.orders)).toEqual([]);
  const saved = await call(pickup);
  expect(saved.status).toBe(201);
  const result = await saved.json();
  expect(result.order).toMatchObject({ address: "Điểm thử", method: "pickup", total: price * 99 });
  await db.update(schema.settings).set({ value: "Địa điểm mới" });
  expect(await (await call(pickup)).json()).toEqual(result);
  expect(await db.select().from(schema.cartItems)).toEqual([line]);
});

it("giỏ thiếu dòng hoặc đổi số lượng phải duyệt lại, giữ dòng chưa mua và giỏ khác", async () => {
  const untouched = [{ ...line, userId: b.id }, { ...line, productId: "extra" }];
  await db.insert(schema.cartItems).values(untouched);
  for (const quantity of [2, 0]) {
    if (quantity) await db.update(schema.cartItems).set({ quantity }).where(eq(schema.cartItems.userId, a.id));
    else await db.delete(schema.cartItems).where(eq(schema.cartItems.userId, a.id));
    const response = await call(body);
    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({ reason: "cart" });
    expect(await db.select().from(schema.orders)).toEqual([]);
  }
  await db.insert(schema.cartItems).values([line, untouched[1]]);
  expect((await call(body)).status).toBe(201);
  expect(await db.select().from(schema.cartItems)).toEqual(expect.arrayContaining(untouched));
  expect(await db.select().from(schema.cartItems)).toHaveLength(2);
});

it("mã lần đặt chỉ dùng lại khi đúng nội dung trong cùng tài khoản", async () => {
  const result = await (await call(direct)).json();
  const same = Object.fromEntries(Object.entries(direct).reverse());
  expect(await (await call(same)).json()).toEqual(result);
  for (const patch of [{ note: "" }, { address: "Khác" }, { name: "Khác" }, { phone: "111111111" },
    { source: "cart" }, { method: "pickup" }, { items: [{ ...item, quantity: 2 }] },
    { items: [{ ...item, priceVersion: 2 }] }, { items: [{ ...item, price: 0 }] }]) {
    const response = await call({ ...direct, ...patch });
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ reason: "reused", error: expect.any(String) });
  }
  account = b;
  const other = await call(direct);
  expect(other.status).toBe(201);
  expect((await other.json()).order.code).not.toBe(result.order.code);
  expect(await db.select().from(schema.orders)).toHaveLength(2);
});

it("hoàn tác cả đơn, các dòng và giỏ khi PostgreSQL chặn ghi chi tiết", async () => {
  await client.exec("ALTER TABLE order_items ADD CONSTRAINT test_failure CHECK (false)");
  try {
    const response = await call(body);
    expect(response.status).toBe(503);
    expect(await response.text()).not.toContain("test_failure");
    expect(await db.select().from(schema.orders)).toEqual([]);
    expect(await db.select().from(schema.orderItems)).toEqual([]);
    expect(await db.select().from(schema.cartItems)).toEqual([line]);
  } finally {
    await client.exec("ALTER TABLE order_items DROP CONSTRAINT test_failure");
  }
  expect((await call(body)).status).toBe(201);
});

it("giới hạn 5 đơn mới trong 60 giây theo chủ, luôn cho thử lại đúng đơn", async () => {
  expect((await call(direct)).status).toBe(201);
  const attempts = await Promise.all(Array.from({ length: 5 }, () => call({ ...direct, requestId: randomUUID() })));
  expect(attempts.map(r => r.status).sort()).toEqual([201, 201, 201, 201, 429]);
  expect((await call(direct)).status).toBe(200);
  account = b;
  expect((await call(direct)).status).toBe(201);
  account = a;
  await db.update(schema.orders).set({ createdAt: sql`now() - interval '61 seconds'` });
  expect((await call(body)).status).toBe(409);
  expect((await call({ ...body, requestId: randomUUID() })).status).toBe(201);
});

it("chặn lượt đặt thứ 16 kể cả xung đột, trừ thử lại đúng đơn, tách chủ và đặt lại sau 60 giây", async () => {
  const owner = eq(schema.users.id, a.id);
  const [before] = await db.select().from(schema.users).where(owner);
  const saved = await (await call(direct)).json();
  expect((await call({ ...direct, confirmed: false })).status).toBe(400);
  expect((await call(undefined, "orders?code=" + saved.order.code)).status).toBe(200);
  expect(await (await call(direct)).json()).toEqual(saved);
  await db.update(schema.products).set({ isVisible: false }).where(eq(schema.products.id, "extra"));
  const conflicts = [
    { ...direct, note: "Khác" },
    { ...direct, requestId: randomUUID(), items: [{ ...item, price: 1 }] },
    { ...direct, requestId: randomUUID(), items: [{ ...item, productId: "extra" }] },
    { ...body, requestId: randomUUID(), items: [{ ...item, quantity: 2 }] },
  ];
  for (let i = 0; i < 13; i++) {
    expect((await call(conflicts[i % conflicts.length])).status).toBe(409);
  }
  const burst = await Promise.all([call(conflicts[1]), call(conflicts[2])]);
  expect(burst.map(r => r.status).sort()).toEqual([409, 429]);
  for (const data of [...conflicts, { ...direct, requestId: randomUUID() }]) {
    const response = await call(data);
    expect(response.status).toBe(429);
    expect(await response.json()).toEqual({ error: expect.any(String) });
  }
  expect(await (await call(direct)).json()).toEqual(saved);
  expect(JSON.stringify(saved)).not.toMatch(/order_?(attempts|window_?start)/i);
  const [after] = await db.select().from(schema.users).where(owner);
  expect(after).toEqual({ ...before, orderWindowStart: expect.any(Date), orderAttempts: 15 });
  account = b;
  expect((await call(direct)).status).toBe(201);
  account = a;
  await db.update(schema.users).set({ orderWindowStart: sql`now() - interval '61 seconds'` }).where(owner);
  expect((await call({ ...body, requestId: randomUUID() })).status).toBe(201);
  const [reset] = await db.select().from(schema.users).where(owner);
  expect(reset).toEqual({ ...before, orderWindowStart: expect.any(Date), orderAttempts: 1 });
});

it("không trả dữ liệu chéo chủ, thiếu phiên, tab cũ hoặc sau khi thu hồi", async () => {
  const result = await (await call(body)).json();
  const path = "orders?code=" + result.order.code;
  for (const actor of [b, admin, deputy]) {
    account = actor;
    expect((await call(undefined, path)).status).toBe(404);
    expect((await call(undefined, "admin-" + path)).status).toBe(actor === b ? 403 : 200);
  }
  for (const route of [path, "admin-" + path, "orders"]) {
    const data = route === "orders" ? body : undefined;
    account = null;
    expect((await call(data, route, a.id)).status).toBe(401);
    account = route.startsWith("admin") ? deputy : a;
    for (const id of ["", b.id]) expect((await call(data, route, id)).status).toBe(403);
    await db.update(schema.users).set({ authVersion: 1 });
    expect((await call(data, route)).status).toBe(401);
  }
});

it("kiểm tra Origin, JSON, tên, điện thoại, địa chỉ, ghi chú và từng dòng", async () => {
  expect((await call(body, "orders", a.id, "https://other.test")).status).toBe(403);
  expect((await call(body, "orders", a.id, origin, "text/plain")).status).toBe(415);
  expect((await call("a".repeat(65536))).status).toBe(413);
  expect((await call(body, "admin-orders")).status).toBe(403);
  account = admin;
  expect((await call(body, "admin-orders")).status).toBe(400);
  account = a;
  expect((await call(body, "orders?userId=x")).status).toBe(400);
  for (const data of ["{", null, [], {}, { ...body, items: [null] }]) {
    expect((await call(data)).status).toBe(400);
  }
  for (const route of ["orders", "orders?code=DH-0001&code=DH-0001", "orders?code=x", "orders?userId=x"]) {
    expect((await call(undefined, route)).status).toBe(400);
  }
  for (const patch of [{ requestId: "123" }, { source: "web" }, { name: "  " }, { name: " KHÁCH   HÀNG " },
    { name: "x".repeat(121) }, { name: "\u200b" }, { address: "\u200b" },
    { confirmed: false }, { phone: "0".repeat(16) }, { phone: "12345678" },
    { phone: "+123456789x" }, { method: "pickup", address: "" }, { method: "ship" }, { address: "" }, { address: "x".repeat(301) },
    { note: null }, { note: "a".repeat(1001) }, { note: "\0" }, { total: 1 }, { userId: b.id }, { items: [] },
    { items: [item, item] }, { items: Array.from({ length: 51 }, (_, i) => ({ ...item, productId: "p" + i })) }]) {
    expect((await call({ ...body, ...patch })).status).toBe(400);
  }
  for (const patch of [{ productId: "../x" }, { quantity: 0 }, { quantity: 100 }, { quantity: 1.1 }, { quantity: "1" },
    { price: null }, { price: -1 }, { price: 1.1 }, { priceVersion: 0 }, { priceVersion: "1" }, { name: "x" }]) {
    expect((await call({ ...body, items: [{ ...item, ...patch }] })).status).toBe(400);
  }
  expect(await db.select().from(schema.orders)).toEqual([]);
});
