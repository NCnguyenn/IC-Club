import { randomUUID } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { count, eq } from "drizzle-orm";
import { readMigrationFiles } from "drizzle-orm/migrator";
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
  "cart_items",
  "favorites",
  "orders",
  "order_items",
  "requests",
  "messages",
  "notifications",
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
  it("tạo đủ 15 bảng trong schema public từ database rỗng và không có tài khoản demo", async () => {
    expect(existsSync(join(migrationsDir, "meta", "_journal.json"))).toBe(true);
    const sqlFiles = readdirSync(migrationsDir).filter((file) => file.endsWith(".sql"));
    expect(sqlFiles.length).toBeGreaterThanOrEqual(1);

    const { client, db } = await createMigratedTestDb();
    try {
      const result = await client.query<{ table_name: string }>(
        "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'",
      );
      const tableNames = result.rows.map((row) => row.table_name);
      expect(tableNames.sort()).toEqual([...expectedTables].sort());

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

it("0007–0008 giữ nguyên phiếu, tin nhắn và không phát thông báo cho dữ liệu cũ", async () => {
  const client = new PGlite();
  try {
    const migrations = readMigrationFiles({ migrationsFolder: migrationsDir });
    await client.exec(migrations.slice(0, 7).flatMap(m => m.sql).join("\n"));
    await client.exec(`
      INSERT INTO roles (code, name) VALUES ('CUSTOMER', 'Khách');
      INSERT INTO users (neon_auth_id, full_name, email) VALUES (gen_random_uuid(), 'An', 'a@example.test');
      INSERT INTO requests (user_id, request_id, type, name, email, subject, description, reference,
                            quantity, topic, created_at, deleted_at)
      SELECT id, gen_random_uuid(), 'CUSTOM', full_name, email, 'Mẫu PCB', 'Hai chiếc', '',
             2, NULL, DATE '2026-11-02', NULL::timestamp FROM users
      UNION ALL
      SELECT id, gen_random_uuid(), 'SUPPORT', full_name, email, 'Học', 'ESP32', '',
             NULL, 'Tìm hiểu điện tử', DATE '2026-12-01', DATE '2026-12-02' FROM users;
    `);
    const query = "SELECT * FROM requests ORDER BY id";
    const before = (await client.query<{ created_at: Date }>(query)).rows;
    expect(before).toHaveLength(2);
    expect(migrations[7]).toBeDefined();
    await client.exec(migrations[7].sql.join("\n"));
    expect((await client.query(query)).rows).toEqual(before.map(row => ({
      ...row, version: 1, updated_at: row.created_at,
    })));
    await expect(client.query("UPDATE requests SET status = 'OTHER'")).rejects.toMatchObject({ code: "23514" });
    await expect(client.query("UPDATE requests SET version = 0")).rejects.toMatchObject({ code: "23514" });
    await client.exec(`
      INSERT INTO messages (ticket_id, author_id, role_code, staff, request_id, body)
      SELECT id, user_id, 'CUSTOMER', false, gen_random_uuid(), 'Hỏi thêm' FROM requests WHERE deleted_at IS NULL;
    `);
    const tickets = await client.query(query);
    const messages = await client.query("SELECT * FROM messages");
    expect(migrations[8]).toBeDefined();
    await client.exec(migrations[8].sql.join("\n"));
    expect((await client.query(query)).rows).toEqual(tickets.rows);
    expect((await client.query("SELECT * FROM messages")).rows).toEqual(messages.rows);
    expect((await client.query("SELECT * FROM notifications")).rows).toEqual([]);
    const indexes = await client.query<{ indexdef: string }>("SELECT indexdef FROM pg_indexes WHERE tablename = 'notifications'");
    expect(indexes.rows.some(row => row.indexdef.includes("btree (id)"))).toBe(true);
    for (const values of ["(1, 'order', 'tên khách')", "(1, 'other', 'HT-0001')", "(1, 'reply', 'DH-0001')"]) {
      await expect(client.query(`INSERT INTO notifications (id, kind, code) VALUES ${values}`))
        .rejects.toMatchObject({ code: "23514" });
    }
  } finally {
    await client.close();
  }
});

describe("Phase 4B.2 — Tư cách và phiên bản xác thực của users", () => {
  it("giữ nguyên toàn bộ dữ liệu 7 hồ sơ từ 0000 khi nâng lên 0001", async () => {
    const client = new PGlite();
    try {
      const [core, profiles] = readMigrationFiles({ migrationsFolder: migrationsDir });
      await client.exec(core.sql.join("\n"));
      await client.exec(`
        INSERT INTO roles (code, name) VALUES ('CUSTOMER', 'Khách'), ('ADMIN', 'Admin'), ('SUB_ADMIN', 'Phó');
        INSERT INTO users (neon_auth_id, role_code, full_name, email, phone, default_address,
                           email_verified, created_at, updated_at)
        SELECT gen_random_uuid(), CASE n WHEN 1 THEN 'ADMIN' WHEN 2 THEN 'SUB_ADMIN' ELSE 'CUSTOMER' END,
               'Hồ sơ ' || n, n || '@example.test', '090' || n, 'Địa chỉ ' || n, n % 2 = 0,
               DATE '2026-11-01' + n, DATE '2026-12-01' + n
        FROM generate_series(1, 7) AS n;
      `);
      const query = "SELECT * FROM public.users ORDER BY id";
      const before = (await client.query<Record<string, unknown>>(query)).rows;
      expect(before).toHaveLength(7);
      await client.exec(profiles.sql.join("\n"));
      expect((await client.query(query)).rows).toEqual(before.map(row => ({
        ...row, account_type: "CUSTOMER", major: null, student_id: null, auth_version: 0,
      })));
    } finally {
      await client.close();
    }
  });

  it("tài khoản mới luôn mặc định là Khách hàng", async () => {
    const { client, db } = await createMigratedTestDb();
    try {
      await db.insert(schema.roles).values({ code: "CUSTOMER", name: "Khách" });
      const customers = await db.insert(schema.users).values(["A", "B"].map(name => ({
        neonAuthId: randomUUID(), fullName: name, email: name + "@example.test",
      }))).returning();
      const defaults = {
        accountType: "CUSTOMER", major: null, studentId: null, authVersion: 0,
        orderWindowStart: null, orderAttempts: 0,
      };
      expect(customers).toMatchObject([defaults, defaults]);
    } finally {
      await client.close();
    }
  });

  it("giữ ràng buộc dữ liệu cũ và từ chối phiên bản âm", async () => {
    const { client } = await createMigratedTestDb();
    try {
      await client.exec(`
        INSERT INTO roles (code, name) VALUES ('CUSTOMER', 'Khách');
        INSERT INTO users (neon_auth_id, full_name, email) VALUES (gen_random_uuid(), 'Khách A', 'a@example.test');
      `);
      for (const field of ["account_type", "auth_version"]) {
        await expect(client.query(`UPDATE users SET ${field} = NULL`)).rejects.toMatchObject({ code: "23502" });
      }
      await expect(client.query("UPDATE users SET account_type = 'ADMIN'")).rejects.toMatchObject({ code: "23514" });
      await expect(client.query("UPDATE users SET auth_version = -1")).rejects.toMatchObject({ code: "23514" });
    } finally {
      await client.close();
    }
  });
});
