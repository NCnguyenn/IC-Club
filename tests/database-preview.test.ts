import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { count, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { describe, expect, it } from "vitest";
import { clubImageManifest } from "../scripts/fixtures/club";
import { assertSeedAllowed, seedDemo } from "../scripts/seed-demo";
import { createDbClient, getDatabaseUrl } from "../server/db/client";
import * as schema from "../server/db/schema";

const rootDir = resolve(import.meta.dirname, "..");
const migrationsDir = join(rootDir, "drizzle");

const expectedTables = [
  "roles",
  "users",
  "members",
  "achievements",
  "settings",
  "categories",
  "products",
  "product_images",
];

async function createMigratedTestDb() {
  const client = new PGlite();
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: migrationsDir });
  return { client, db };
}

describe("Phase 2 — Cấu hình môi trường và an toàn khởi tạo", () => {
  it("dừng an toàn khi thiếu biến DATABASE_URL", () => {
    expect(() => getDatabaseUrl({})).toThrow(/DATABASE_URL/);
    expect(() => getDatabaseUrl({ DATABASE_URL: "   " })).toThrow(/DATABASE_URL/);
    expect(() => createDbClient({})).toThrow(/DATABASE_URL/);
  });

  it("chỉ chấp nhận nạp mẫu trên production khi bật ALLOW_DEMO_SEED=true", () => {
    expect(() => assertSeedAllowed({ APP_ENV: "production" })).toThrow(/ALLOW_DEMO_SEED/);
    expect(() => assertSeedAllowed({ APP_ENV: "preview" })).not.toThrow();
    expect(() => assertSeedAllowed({ APP_ENV: "development" })).not.toThrow();
    expect(() =>
      assertSeedAllowed({ APP_ENV: "production", ALLOW_DEMO_SEED: "true" }),
    ).not.toThrow();
  });

  it("khai báo DATABASE_URL rỗng trong .env.example và tách context trong netlify.toml", () => {
    const envExample = readFileSync(join(rootDir, ".env.example"), "utf8");
    const toml = readFileSync(join(rootDir, "netlify.toml"), "utf8");

    expect(envExample).toMatch(/^DATABASE_URL=\s*$/m);
    expect(envExample).toMatch(/^DATABASE_URL_DIRECT=\s*$/m);
    expect(toml).toContain("[context.deploy-preview.environment]");
    expect(toml).toContain('APP_ENV = "preview"');
    expect(toml).toContain("[context.production.environment]");
    expect(toml).toContain('APP_ENV = "production"');
    expect(toml).not.toContain("postgresql://");
  });

  it("không tham chiếu hay phụ thuộc SQLite trong mã nguồn database và seed", () => {
    const filesToCheck = [
      "drizzle.config.ts",
      "server/db/client.ts",
      "server/db/schema.ts",
      "scripts/fixtures/club.ts",
      "scripts/seed-demo.ts",
    ];
    for (const relPath of filesToCheck) {
      const source = readFileSync(join(rootDir, relPath), "utf8");
      expect(source, relPath).not.toContain("node:sqlite");
      expect(source, relPath).not.toContain("shop.sqlite");
      expect(source, relPath).not.toContain("better-sqlite3");
    }
  });
});

describe("Phase 2 — Danh sách ảnh mẫu và ánh xạ khóa", () => {
  it("ánh xạ đủ 14 tệp ảnh đang dùng và giữ nguyên trường thiếu ảnh Phó CLB", () => {
    const uniqueSources = new Set(
      clubImageManifest.map((item) => item.sourcePath).filter((value): value is string => Boolean(value)),
    );
    expect(uniqueSources.size).toBe(14);
    for (const sourcePath of uniqueSources) {
      expect(existsSync(join(rootDir, sourcePath)), sourcePath).toBe(true);
    }

    const deputy = clubImageManifest.find((item) => item.refId === "nguyen-phuoc-nghia");
    expect(deputy?.sourcePath).toBeNull();
    expect(deputy?.objectKey).toBeNull();

    const objectKeys = clubImageManifest
      .map((item) => item.objectKey)
      .filter((value): value is string => Boolean(value));
    expect(new Set(objectKeys).size).toBe(objectKeys.length);

    const spriteItems = clubImageManifest.filter((item) => item.sourcePath === "assets/catalog.jpg");
    expect(spriteItems).toHaveLength(4);
  });
});

describe("Phase 2 — Migration Drizzle và nạp mẫu lặp an toàn trên PostgreSQL rỗng", () => {
  it("tạo đủ 8 bảng trong schema public từ database rỗng và không có tài khoản demo", async () => {
    expect(existsSync(join(migrationsDir, "meta", "_journal.json"))).toBe(true);
    const sqlFiles = readdirSync(migrationsDir).filter((file) => file.endsWith(".sql"));
    expect(sqlFiles.length).toBeGreaterThanOrEqual(1);

    const { client, db } = await createMigratedTestDb();
    try {
      const result = await client.query<{ table_name: string }>(
        "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'",
      );
      const tableNames = result.rows.map((row) => row.table_name);
      for (const table of expectedTables) {
        expect(tableNames).toContain(table);
      }

      const [userCount] = await db.select({ value: count() }).from(schema.users);
      const [productCount] = await db.select({ value: count() }).from(schema.products);
      expect(userCount.value).toBe(0);
      expect(productCount.value).toBe(0);
    } finally {
      await client.close();
    }
  });

  it("nạp mẫu hai lần giữ nguyên số bản ghi chuẩn và bảo toàn giá vừa chỉnh sửa", async () => {
    const { client, db } = await createMigratedTestDb();
    try {
      await seedDemo(db);

      const assertExpectedCounts = async () => {
        const [rolesCount] = await db.select({ value: count() }).from(schema.roles);
        const [usersCount] = await db.select({ value: count() }).from(schema.users);
        const [membersCount] = await db.select({ value: count() }).from(schema.members);
        const [achievementsCount] = await db.select({ value: count() }).from(schema.achievements);
        const [categoriesCount] = await db.select({ value: count() }).from(schema.categories);
        const [productsCount] = await db.select({ value: count() }).from(schema.products);
        const [imagesCount] = await db.select({ value: count() }).from(schema.productImages);

        expect(rolesCount.value).toBe(3);
        expect(usersCount.value).toBe(0);
        expect(membersCount.value).toBe(6);
        expect(achievementsCount.value).toBe(7);
        expect(categoriesCount.value).toBe(4);
        expect(productsCount.value).toBe(10);
        expect(imagesCount.value).toBe(10);
      };

      await assertExpectedCounts();

      const allProducts = await db.select().from(schema.products);
      expect(allProducts.filter((product) => product.price === null)).toHaveLength(6);
      expect(allProducts.filter((product) => product.price !== null && product.isSample)).toHaveLength(4);

      const allMembers = await db.select().from(schema.members);
      expect(allMembers.filter((member) => member.groupCode === "MENTOR")).toHaveLength(3);
      expect(allMembers.filter((member) => member.groupCode === "LEADERSHIP")).toHaveLength(3);
      expect(allMembers.find((member) => member.id === "nguyen-phuoc-nghia")?.imageKey).toBeNull();

      await db
        .update(schema.products)
        .set({ price: 199000, priceVersion: 2 })
        .where(eq(schema.products.id, "esp32"));

      await seedDemo(db);
      await assertExpectedCounts();

      const [esp32] = await db.select().from(schema.products).where(eq(schema.products.id, "esp32"));
      expect(esp32.price).toBe(199000);
      expect(esp32.priceVersion).toBe(2);
    } finally {
      await client.close();
    }
  });

  it("thực thi ràng buộc khóa ngoại, duy nhất và CHECK trong PostgreSQL", async () => {
    const { client, db } = await createMigratedTestDb();
    try {
      await seedDemo(db);

      await expect(
        db.insert(schema.products).values({
          id: "bad-price",
          categoryId: "boards",
          name: "Giá âm",
          summary: "Mô tả ngắn",
          details: "Chi tiết",
          price: -1,
          sortOrder: 99,
        }),
      ).rejects.toThrow();

      await expect(
        db.insert(schema.products).values({
          id: "bad-category",
          categoryId: "khong-ton-tai",
          name: "Sai danh mục",
          summary: "Mô tả ngắn",
          details: "Chi tiết",
          price: null,
          sortOrder: 99,
        }),
      ).rejects.toThrow();

      const authId = "11111111-1111-4111-8111-111111111111";
      await expect(
        db.insert(schema.users).values({
          neonAuthId: authId,
          roleCode: "SUPER_ADMIN",
          fullName: "Sai vai trò",
          email: "bad@example.test",
        }),
      ).rejects.toThrow();

      await db.insert(schema.users).values({
        neonAuthId: authId,
        roleCode: "CUSTOMER",
        fullName: "Khách A",
        email: "a@example.test",
      });
      await expect(
        db.insert(schema.users).values({
          neonAuthId: authId,
          roleCode: "CUSTOMER",
          fullName: "Khách A trùng",
          email: "a2@example.test",
        }),
      ).rejects.toThrow();

      await expect(
        db.insert(schema.members).values({
          id: "bad-group",
          groupCode: "OTHER",
          fullName: "Sai nhóm",
          title: "Vai trò",
          initials: "SN",
          sortOrder: 99,
        }),
      ).rejects.toThrow();

      await expect(
        db.insert(schema.productImages).values({
          id: "img-esp32-dup-primary",
          productId: "esp32",
          objectKey: "products/esp32/v2.webp",
          thumbKey: "products/esp32/v2-thumb.webp",
          altText: "Ảnh chính trùng",
          isPrimary: true,
          sortOrder: 1,
        }),
      ).rejects.toThrow();

      await expect(
        db.delete(schema.categories).where(eq(schema.categories.id, "boards")),
      ).rejects.toThrow();
    } finally {
      await client.close();
    }
  });
});
