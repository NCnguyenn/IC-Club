import { randomUUID } from "node:crypto";
import { resolve } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, beforeEach, expect, it, onTestFinished, vi } from "vitest";
import cart from "../netlify/functions/cart";
import favorites from "../netlify/functions/favorites";
import products from "../netlify/functions/products";
import { seedDemo } from "../scripts/seed-demo";
import * as schema from "../server/db/schema";

const client = new PGlite();
const db = drizzle(client, { schema });
vi.mock("../server/db/client", () => ({ createDbClient: () => ({ db, close: async () => {} }) }));

const users = ["CUSTOMER", "CUSTOMER", "ADMIN", "SUB_ADMIN"].map(role => ({ role, id: randomUUID() }));
const [a, b] = users;
const origin = "https://shop.example.test";
let account: typeof a | null = a;
vi.mock("../server/auth/session", async importOriginal => ({
  ...await importOriginal<typeof import("../server/auth/session")>(),
  currentSession: async () => account ? { user: account, authVersion: 0, refreshCookie: "sample=1" } : null,
}));

beforeAll(async () => {
  vi.stubEnv("CLUB_STORAGE", "");
  await migrate(db, { migrationsFolder: resolve("drizzle") });
  await seedDemo(db);
  await db.insert(schema.users).values(users.map(({ id, role }, i) => ({
    id, neonAuthId: randomUUID(), fullName: role, roleCode: role, email: i + "@example.test", emailVerified: true,
  })));
});
beforeEach(async () => {
  account = a;
  await db.delete(schema.cartItems);
  await db.delete(schema.favorites);
});
afterAll(async () => { vi.unstubAllEnvs(); await client.close(); });

const routes: Record<string, typeof products> = { cart, favorites, products };
function call(path: string, method = "GET", body?: unknown, id: string | undefined = account?.id, source = origin) {
  const headers = new Headers({ "Content-Type": "application/json", origin: source });
  if (id) headers.set("X-Account-Id", id);
  return routes[path.split("?")[0]](new Request(origin + "/api/" + path, {
    method, headers, body: typeof body === "string" ? body : JSON.stringify(body),
  }));
}

async function ok(path: string, method = "GET", body?: unknown) {
  const response = await call(path, method, body);
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(response.headers.get("set-cookie")).toBe("sample=1");
  return response.json();
}
const esp = { productId: "esp32" };
const add = { ...esp, quantity: 1 };
const remove = { ...esp, expectedQuantity: 1 };
const saved = "products?saved=1";

it("không đọc bộ lọc đã lưu của B khi tab cũ vẫn gửi ID của A", async () => {
  account = b;
  expect((await call(saved, "GET", undefined, a.id)).status).toBe(403);
});

it("PostgreSQL từ chối dòng trùng, sai số lượng và tham chiếu không có thật", async () => {
  const pair = { userId: a.id, productId: "esp32" };
  await db.insert(schema.favorites).values(pair);
  await db.insert(schema.cartItems).values({ ...pair, quantity: 99 });
  await expect(db.insert(schema.favorites).values(pair)).rejects.toMatchObject({ cause: { code: "23505" } });
  await expect(db.insert(schema.cartItems).values({ ...pair, quantity: 1 })).rejects.toMatchObject({ cause: { code: "23505" } });
  await expect(db.insert(schema.favorites).values({ ...pair, userId: randomUUID() }))
    .rejects.toMatchObject({ cause: { code: "23503" } });
  await expect(db.insert(schema.cartItems).values({ ...pair, productId: "missing", quantity: 1 }))
    .rejects.toMatchObject({ cause: { code: "23503" } });
  for (const quantity of [0, 100]) {
    await expect(db.insert(schema.cartItems).values({ ...pair, productId: "uno", quantity }))
      .rejects.toMatchObject({ cause: { code: "23514" } });
  }
});

it("lọc yêu thích theo chủ trước khi đếm, tìm, xếp và chia trang", async () => {
  await db.insert(schema.favorites).values(["esp32", "uno", "robot-vo-xam"].map(productId => ({ userId: a.id, productId })));
  expect(await ok(saved + "&q=bo+mach&category=boards&sort=price-desc&page=2&pageSize=1"))
    .toMatchObject({ total: 2, products: [{ id: "esp32" }] });
  account = b;
  expect(await ok(saved)).toMatchObject({ total: 0, products: [] });
  for (const query of ["saved=0", "saved=1&saved=1", "saved=1&id=uno", "saved=1&userId=any"]) {
    expect((await call("products?" + query)).status).toBe(400);
  }
});

it("tách hai Customer, gộp dòng và giữ nguyên giỏ khi xem hàng để mua ngay", async () => {
  await ok("cart", "POST", add);
  expect(await ok("cart", "POST", add)).toMatchObject({
    items: [{ id: "esp32", quantity: 2, price: 125000, priceVersion: 1, available: true }],
  });
  await ok("favorites", "PUT", esp);
  expect(await ok("favorites", "PUT", esp)).toEqual({ ids: ["esp32"] });
  await ok("products?id=uno");
  account = b;
  expect(await ok("cart")).toEqual({ items: [] });
  expect(await ok("favorites")).toEqual({ ids: [] });
  await ok("cart", "POST", add);
  await ok("favorites", "PUT", esp);
  await ok("cart", "PUT", { ...remove, quantity: 2 });
  expect(await ok("cart", "DELETE", { ...esp, expectedQuantity: 2 })).toEqual({ items: [] });
  expect(await ok("favorites", "DELETE", esp)).toEqual({ ids: [] });
  account = a;
  expect(await ok("cart")).toMatchObject({ items: [{ id: "esp32", quantity: 2 }] });
  expect(await ok("favorites")).toEqual({ ids: ["esp32"] });
});

it("chỉ trả trường công khai, số lượng, trạng thái và ảnh nhỏ đã ký trong giỏ", async () => {
  vi.stubEnv("CLUB_STORAGE", JSON.stringify({
    endpoint: "https://test.storage.ap-southeast-1.aws.neon.tech", region: "ap-southeast-1",
    bucket: "test-images", accessKeyId: "fixture", secretAccessKey: "fixture",
  }));
  onTestFinished(() => { vi.stubEnv("CLUB_STORAGE", ""); });
  const { items: [item] } = await ok("cart", "POST", add);
  const { products: [card] } = await ok("products?q=esp32");
  expect(new URL(item.image).pathname).toBe("/test-images/products/esp32/v1-thumb.webp");
  expect(item).toEqual({ ...card, image: item.image, quantity: 1, priceVersion: 1, available: true });
});

it.each(users.slice(2))("khu khách của $role chỉ sửa và xem giỏ, yêu thích riêng", async staff => {
  await ok("cart", "POST", add);
  await ok("favorites", "PUT", esp);
  account = staff;
  expect(await ok("cart")).toEqual({ items: [] });
  expect(await ok("favorites")).toEqual({ ids: [] });
  expect((await call("cart", "DELETE", remove)).status).toBe(409);
  await ok("favorites", "DELETE", esp);
  await ok("cart", "POST", add);
  await ok("favorites", "PUT", esp);
  account = a;
  expect(await ok("cart")).toMatchObject({ items: [{ id: "esp32", quantity: 1 }] });
  expect(await ok("favorites")).toEqual({ ids: ["esp32"] });
});

it("chặn Guest, thiếu ID và phiên B với header A kể cả khi ghi", async () => {
  for (const [path, method, data] of [
    [saved, "GET"], ["cart", "GET"], ["cart", "POST", add], ["cart", "PUT", { ...remove, quantity: 2 }],
    ["cart", "DELETE", remove], ["favorites", "GET"], ["favorites", "PUT", esp], ["favorites", "DELETE", esp],
  ] as const) {
    account = null;
    expect((await call(path, method, data, a.id)).status).toBe(401);
    account = b;
    for (const id of ["", a.id]) {
      expect((await call(path, method, data, id)).status).toBe(403);
    }
    if (method !== "GET") expect((await call(path, method, data, b.id, "https://other.test")).status).toBe(403);
  }
  expect(await ok("cart")).toEqual({ items: [] });
  expect(await ok("favorites")).toEqual({ ids: [] });
});

it("chặn tham số thừa, giả chủ hoặc giá, sai kiểu và nội dung quá dài", async () => {
  for (const path of ["cart", "favorites"]) {
    expect((await call(path + "?userId=" + b.id)).status).toBe(400);
    expect((await call(path, "PATCH", add)).status).toBe(405);
    for (const data of ["{", null, [], {}, { productId: "../uno" }, { ...esp, userId: b.id }, add]) {
      expect((await call(path, "PUT", data)).status).toBe(400);
    }
  }
  expect((await call("cart", "POST", { ...add, price: 1 })).status).toBe(400);
  expect((await call("cart", "POST", { ...add, userId: b.id })).status).toBe(400);
  expect((await call("favorites", "POST", esp)).status).toBe(405);
  expect((await call("cart", "DELETE", esp)).status).toBe(400);
  expect((await call("cart", "POST", "a".repeat(5000))).status).toBe(413);
  const text = new Request(origin + "/api/cart", {
    method: "POST", body: JSON.stringify(add), headers: { origin, "X-Account-Id": a.id },
  });
  expect((await cart(text)).status).toBe(415);
  for (const quantity of [0, -1, 1.5, 100, "2", null]) {
    expect((await call("cart", "POST", { ...esp, quantity })).status).toBe(400);
    expect((await call("cart", "DELETE", { ...esp, expectedQuantity: quantity })).status).toBe(400);
  }
  expect(await ok("cart")).toEqual({ items: [] });
});

it("không ghi đè thay đổi đã lưu, không cộng dồn quá 99 đơn vị", async () => {
  await ok("cart", "POST", add);
  await ok("cart", "PUT", { ...remove, quantity: 98 });
  expect((await call("cart", "PUT", { ...remove, quantity: 7 })).status).toBe(409);
  expect((await call("cart", "DELETE", remove)).status).toBe(409);
  const attempts = await Promise.all([call("cart", "POST", add), call("cart", "POST", add)]);
  expect(attempts.map(r => r.status).sort()).toEqual([200, 409]);
  expect(await ok("cart")).toMatchObject({ items: [{ quantity: 99 }] });
});

it("giới hạn 50 dòng mỗi tài khoản, vẫn cho tăng dòng cũ khi giỏ đầy", async () => {
  const products = Array.from({ length: 49 }, (_, i) => ({
    id: "test-" + i, name: "Bo", categoryId: "boards", price: 1, summary: "", details: "", sortOrder: 100 + i,
  }));
  await db.insert(schema.products).values(products);
  await db.insert(schema.cartItems).values(products.map(p => ({ userId: a.id, productId: p.id, quantity: 1 })));
  const attempts = await Promise.all([call("cart", "POST", add), call("cart", "POST", { productId: "uno", quantity: 1 })]);
  expect(attempts.map(r => r.status).sort()).toEqual([200, 409]);
  expect((await ok("cart", "POST", { productId: "test-0", quantity: 2 })).items).toHaveLength(50);
  account = b;
  expect((await ok("cart", "POST", add)).items).toHaveLength(1);
});

it("cho lưu yêu thích hàng báo giá, không cho thêm vào giỏ và trả đúng giá mới", async () => {
  const target = eq(schema.products.id, "esp32");
  onTestFinished(async () => { await db.update(schema.products).set({ price: 125000, priceVersion: 1 }).where(target); });
  await ok("cart", "POST", add);
  await db.update(schema.products).set({ price: 160000, priceVersion: 2 }).where(target);
  expect(await ok("cart")).toMatchObject({ items: [{ price: 160000, priceVersion: 2 }] });
  await db.update(schema.products).set({ price: null, priceVersion: 3 }).where(target);
  expect(await ok("favorites", "PUT", esp)).toEqual({ ids: ["esp32"] });
  expect(await ok("cart")).toMatchObject({ items: [{ price: null, available: false }] });
  expect((await call("cart", "POST", add)).status).toBe(409);
  expect((await call("cart", "PUT", { ...remove, quantity: 2 })).status).toBe(409);
  expect(await ok("cart", "DELETE", remove)).toEqual({ items: [] });
});

it.each(["product", "category"])("ẩn %s không lộ chi tiết, vẫn cho xóa dòng cũ", async kind => {
  const table = kind === "product" ? schema.products : schema.categories;
  const target = eq(table.id, kind === "product" ? "esp32" : "boards");
  onTestFinished(async () => { await db.update(table).set({ isVisible: true }).where(target); });
  await ok("cart", "POST", add);
  await ok("favorites", "PUT", esp);
  await db.update(table).set({ isVisible: false }).where(target);
  expect(await ok("favorites")).toEqual({ ids: [] });
  expect(await ok(saved)).toMatchObject({ total: 0 });
  expect((await call("cart", "POST", add)).status).toBe(404);
  expect((await call("favorites", "PUT", esp)).status).toBe(404);
  expect(await ok("cart")).toEqual({ items: [{
    id: "esp32", name: "Sản phẩm ngừng bán", quantity: 1, price: null, priceVersion: 0, available: false,
    categoryId: "", summary: "", isSample: false, isIllustrative: false, image: null, altText: "",
  }] });
  expect(await ok("cart", "DELETE", remove)).toEqual({ items: [] });
  expect(await ok("favorites", "DELETE", esp)).toEqual({ ids: [] });
});

it("chặn phiên bị thu hồi trong lúc ghi và không lộ lỗi cơ sở dữ liệu", async () => {
  const owner = eq(schema.users.id, a.id);
  onTestFinished(async () => { await db.update(schema.users).set({ authVersion: 0 }).where(owner); });
  await db.update(schema.users).set({ authVersion: 1 }).where(owner);
  expect((await call("cart", "POST", add)).status).toBe(401);
  expect((await call("favorites", "PUT", esp)).status).toBe(401);
  const broken = vi.spyOn(db, "transaction").mockRejectedValueOnce(new Error("private-data"));
  try {
    const result = await call("cart", "POST", add);
    expect(result.status).toBe(503);
    expect(await result.text()).not.toContain("private-data");
  } finally { broken.mockRestore(); }
});
