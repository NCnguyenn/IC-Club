import { resolve } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import products from "../netlify/functions/products";
import { seedDemo } from "../scripts/seed-demo";
import { seedProducts } from "../scripts/fixtures/club";
import * as schema from "../server/db/schema";
import type { CatalogPage, ProductInfo } from "../shared/catalog";
import { safeDestination } from "../web/src/auth/client";

const client = new PGlite();
const db = drizzle(client, { schema });
const close = vi.fn();
vi.mock("../server/db/client", () => ({ createDbClient: () => ({ db, close }) }));
let role: string | null = "CUSTOMER";
vi.mock("../server/auth/session", () => ({
  currentSession: async () => role ? { user: { role }, refreshCookie: "sample=1" } : null,
  withSessionCookie: (response: Response, access: {refreshCookie: string}) => {
    response.headers.set("set-cookie", access.refreshCookie);
    return response;
  },
}));
const get = (query = "", method = "GET") =>
  products(new Request("https://shop.example.test/api/products?" + query, { method }));
async function list(query = ""): Promise<CatalogPage> {
  const response = await get(query);
  expect(response.status).toBe(200);
  return response.json();
}

beforeAll(async () => {
  // Neon đã có vi-x-icu. PGlite hỗ trợ ICU nhưng không tạo sẵn tên này.
  await client.query('CREATE COLLATION IF NOT EXISTS "vi-x-icu" (provider = icu, locale = \'vi\')');
  await migrate(db, { migrationsFolder: resolve("drizzle") });
  await seedDemo(db);
  vi.stubEnv("CLUB_STORAGE", JSON.stringify({
    endpoint: "https://test.storage.c-3.ap-southeast-1.aws.neon.tech", region: "ap-southeast-1",
    bucket: "test-images", accessKeyId: "fixture", secretAccessKey: "fixture",
  }));
});
afterEach(() => {
  role = "CUSTOMER";
  close.mockClear();
});
afterAll(async () => { vi.unstubAllEnvs(); await client.close(); });

describe("C01, C02 — Cửa hàng nội bộ", () => {
  it("chặn Guest trước khi đọc cả truy vấn sai, danh sách và chi tiết", async () => {
    role = null;
    for (const query of ["", "id=esp32", "page=-1"]) {
      const response = await get(query);
      expect(response.status).toBe(401);
      expect(Object.keys(await response.json())).toEqual(["error"]);
    }
    expect((await get("", "POST")).status).toBe(405);
    expect(close).not.toHaveBeenCalled();
  });

  it.each(["CUSTOMER", "SUB_ADMIN", "ADMIN"])("đọc đúng dữ liệu đã công bố cho %s", async current => {
    role = current;
    const response = await get("pageSize=10");
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("set-cookie")).toBe("sample=1");
    const data: CatalogPage = await response.json();
    expect(data.categories.map(c => c.name)).toEqual(["Sản phẩm CLB", "Bo mạch", "Bộ kit", "Dụng cụ"]);
    expect(data.products.map(p => p.id)).toEqual(seedProducts.map(p => p.id));
    expect(data.products.filter(p => p.price === null)).toHaveLength(6);
    expect(data.products.filter(p => p.isSample && p.isIllustrative).map(p => p.price))
      .toEqual([125000, 145000, 89000, 159000]);
    for (const product of data.products) {
      expect(product).not.toHaveProperty("details");
      expect(product).not.toHaveProperty("objectKey");
      expect(new URL(product.image!).pathname).toBe("/test-images/products/" + product.id + "/v1-thumb.webp");
      expect(new URL(product.image!).searchParams.get("X-Amz-Expires")).toBe("900");
    }
  });

  it("phân trang ổn định, giữ tổng khi trang rỗng", async () => {
    const first = await list();
    expect([first.page, first.pageSize, first.total, first.products.length]).toEqual([1, 8, 10, 8]);
    const last = await list("page=2");
    expect(last.products.map(p => p.id)).toEqual(["breadboard", "multimeter"]);
    expect(await list("page=50")).toMatchObject({ total: 10, products: [] });
  });

  it("tìm tiếng Việt không dấu, từng từ thuộc tên, mô tả hoặc danh mục, kết hợp bộ lọc", async () => {
    for (const q of ["esp32", " ESP32 BO MACH ", "bluetooth devkit", "Bo mạch Esp32".normalize("NFD")]) {
      expect((await list("category=boards&q=" + encodeURIComponent(q))).products.map(p => p.id)).toEqual(["esp32"]);
    }
    expect((await list("q=dong+ho")).products[0].id).toBe("multimeter");
    for (const query of ["q=esp32&category=tools", "q=%25", "q=_", "category=other"]) {
      expect(await list(query)).toMatchObject({ total: 0, products: [] });
    }
  });

  it("sắp theo giá hai chiều luôn đưa báo giá xuống cuối trước khi chia trang", async () => {
    for (const sort of ["price-asc", "price-desc"]) {
      const prices = [89000, 125000, 145000, 159000];
      const data = await list("sort=" + sort + "&pageSize=5");
      expect(data.products.map(p => p.price)).toEqual([...(sort === "price-asc" ? prices : prices.reverse()), null]);
      expect((await list("sort=" + sort + "&page=2&pageSize=5")).products.every(p => p.price === null)).toBe(true);
    }
  });

  it("sắp xếp theo tên tiếng Việt trước khi phân trang", async () => {
    const expected = seedProducts.map(p => p.name).sort((a, b) => a.localeCompare(b, "vi"));
    expect((await list("sort=name&pageSize=10")).products.map(p => p.name)).toEqual(expected);
    expect((await list("sort=name&pageSize=2&page=2")).products.map(p => p.name)).toEqual(expected.slice(2, 4));
  });

  it("chi tiết có mô tả, phiên bản giá và ảnh lớn, báo giá vẫn là null", async () => {
    for (const id of ["esp32", "robot-vo-xam"]) {
      const response = await get("id=" + id);
      expect(response.status).toBe(200);
      const detail: ProductInfo = await response.json();
      expect(detail.details).toBe(seedProducts.find(p => p.id === id)?.details);
      expect(detail.price).toBe(id === "esp32" ? 125000 : null);
      expect(detail.priceVersion).toBe(1);
      expect(new URL(detail.image!).pathname).toBe("/test-images/products/" + id + "/v1.webp");
    }
  });

  it("giữ liên kết sản phẩm nội bộ và chặn chuyển hướng ra ngoài", () => {
    expect(safeDestination("/cua-hang?id=esp32")).toBe("/cua-hang?id=esp32");
    expect(safeDestination("//example.test/cua-hang")).toBe("/");
  });

  it.each(["page=0", "page=1.5", "pageSize=51", "page=2&page=1", "sort=unknown", "id=",
    "category=../all", "q=%00", "q=" + "a".repeat(101), "id=esp32&sort=name", "includeHidden=true"])(
    "từ chối tham số sai %s", async query => { expect((await get(query)).status).toBe(400); },
  );

  it("không ký ảnh sai thư mục, sản phẩm không có ảnh chính vẫn đọc được", async ({ onTestFinished }) => {
    const images = schema.productImages;
    const key = eq(images.productId, "esp32");
    onTestFinished(async () => {
      await db.update(images).set({ objectKey: "products/esp32/v1.webp", isPrimary: true }).where(key);
    });
    await db.update(images).set({ objectKey: "club/portrait-other/a.webp" }).where(key);
    expect((await (await get("id=esp32")).json()).image).toBeNull();
    await db.update(images).set({ isPrimary: false }).where(key);
    expect((await list("q=esp32")).products[0].image).toBeNull();
  });

  it("ẩn sản phẩm hoặc danh mục loại khỏi tổng, bộ lọc và chi tiết kể cả Admin", async ({ onTestFinished }) => {
    onTestFinished(async () => {
      await db.update(schema.products).set({ isVisible: true }).where(eq(schema.products.id, "esp32"));
      await db.update(schema.categories).set({ isVisible: true }).where(eq(schema.categories.id, "club"));
    });
    await db.update(schema.products).set({ isVisible: false }).where(eq(schema.products.id, "esp32"));
    await db.update(schema.categories).set({ isVisible: false }).where(eq(schema.categories.id, "club"));
    for (role of ["CUSTOMER", "SUB_ADMIN", "ADMIN"]) {
      const result = await list();
      expect(result.total).toBe(3);
      expect(result.categories).toHaveLength(3);
      expect((await list("q=ESP32")).total).toBe(0);
      for (const id of ["esp32", "robot-vo-xam", "missing"]) {
        const response = await get("id=" + id);
        expect(response.status).toBe(404);
        expect(Object.keys(await response.json())).toEqual(["error"]);
      }
    }
  });
});
