import { randomUUID } from "node:crypto";
import { resolve } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";
import handler from "../netlify/functions/requests";
import * as schema from "../server/db/schema";
import type { TicketInput } from "../shared/requests";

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

const custom: TicketInput = {
  requestId: randomUUID(), type: "CUSTOM", name: "Nguyễn An", email: "1@example.test",
  subject: "Bo mạch", description: "Mẫu PCB\nCần hai chiếc", reference: "https://example.test/ảnh.jpg",
  quantity: 2, topic: null,
};
const support: TicketInput = {
  ...custom, requestId: randomUUID(), type: "SUPPORT", quantity: null,
  subject: "Giá ESP32", description: "Xin báo giá sản phẩm", reference: "", topic: "Thông tin và giá sản phẩm",
};
const origin = "https://club.example.test";
function call(data?: unknown, path = "", key = "", id: string | undefined = account?.id, source = origin, type = "application/json") {
  const headers = new Headers({ origin: source, "content-type": type });
  if (id) headers.set("X-Account-Id", id);
  if (key) headers.set("X-Tracking-Key", key);
  return handler(new Request(origin + "/api/requests" + path, {
    method: data === undefined ? "GET" : "POST", headers,
    body: typeof data === "string" ? data : JSON.stringify(data),
  }));
}

beforeAll(async () => {
  await migrate(db, { migrationsFolder: resolve("drizzle") });
  await db.insert(schema.roles).values([...new Set(users.map(u => u.role))].map(code => ({ code, name: code })));
  await db.insert(schema.users).values(users.map(({ role, id }, i) => ({
    id, neonAuthId: randomUUID(), fullName: role, roleCode: role, email: i + "@example.test", emailVerified: true,
  })));
});
afterAll(async () => { await client.close(); });
beforeEach(async () => {
  account = a;
  await client.exec("TRUNCATE messages, requests RESTART IDENTITY");
  await db.update(schema.users).set({ authVersion: 0, emailVerified: true });
});

it("PostgreSQL gắn chủ, cấp khóa và mã không cắt sau 9999, chặn trùng và sai loại", async () => {
  await client.exec("ALTER TABLE requests ALTER COLUMN id RESTART WITH 9999");
  const [first, second] = await db.insert(schema.requests).values([
    { ...custom, userId: a.id }, { ...support, userId: a.id },
  ]).returning();
  expect(first).toMatchObject({ code: "YC-9999", status: "NEW", key: expect.any(String) });
  expect(second).toMatchObject({ code: "HT-10000", status: "NEW", key: expect.any(String) });
  expect(first.key).not.toBe(second.key);
  for (const patch of [{ userId: randomUUID() }, { requestId: custom.requestId }, { key: first.key },
    { quantity: null }, { quantity: 0 }, { quantity: 1000 }, { topic: support.topic },
    { type: "SUPPORT" as const, quantity: null }, { type: "SUPPORT" as const, topic: support.topic }]) {
    await expect(db.insert(schema.requests).values({
      ...custom, requestId: randomUUID(), userId: a.id, ...patch,
    })).rejects.toThrow();
  }
  await expect(client.query("UPDATE requests SET topic = 'Khác' WHERE type = 'SUPPORT'"))
    .rejects.toMatchObject({ code: "23514" });
  expect(await db.select().from(schema.requests)).toHaveLength(2);
});

it("lưu hai loại phiếu NEW cho đúng phiên dù dùng email của B, hỏi giá không tạo đơn", async () => {
  for (const input of [custom, support]) {
    const response = await call(input);
    expect(response.status).toBe(201);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("set-cookie")).toBe("sample=1");
    const { ticket } = await response.json();
    const { requestId, ...content } = input;
    expect(ticket).toEqual({
      ...content, code: input.type === "CUSTOM" ? "YC-0001" : "HT-0002",
      status: "NEW", createdAt: expect.any(String), key: expect.stringMatching(/^[a-f0-9-]{36}$/),
    });
    expect(ticket.key).not.toBe(requestId);
    expect(new Date(ticket.createdAt).toISOString()).toBe(ticket.createdAt);
    const detail = await call(undefined, "?code=" + ticket.code, ticket.key);
    expect(detail.status).toBe(200);
    expect(await detail.json()).toEqual({ ticket });
  }
  expect(await db.select().from(schema.requests)).toMatchObject([
    { ...custom, userId: a.id, status: "NEW" }, { ...support, userId: a.id, status: "NEW" },
  ]);
  expect(await db.select().from(schema.orders)).toEqual([]);
});

it("hỏi giá giữ nguyên tên tối đa 160 ký tự của sản phẩm trong cửa hàng", async () => {
  const subject = "R".repeat(160);
  const saved = await call({ ...support, subject });
  expect(saved.status).toBe(201);
  expect((await saved.json()).ticket.subject).toBe(subject);
  expect((await call({ ...support, subject:subject+"a" })).status).toBe(400);
});

it("nhận 1–999 đơn vị, bốn chủ đề và liên kết HTTP hoặc HTTPS tùy chọn", async () => {
  for (const quantity of [1, 999]) {
    expect((await call({ ...custom, quantity, requestId: randomUUID(), reference: "" })).status).toBe(201);
  }
  account = b;
  for (const topic of ["Tìm hiểu điện tử", "Bài thực hành môn học", "Đồ án và sản phẩm", "Thông tin và giá sản phẩm"]) {
    const input = { ...support, topic, requestId: randomUUID(), reference: "http://example.test/abc?q=1#h" };
    expect((await call(input)).status).toBe(201);
  }
});

it("giữ thụt dòng khi dán mã vào mô tả hỗ trợ, không nhận tab trong tiêu đề", async () => {
  const description = "void setup() {\n\tpinMode(2, OUTPUT);\n}";
  expect((await call({ ...support, subject: "Code\tLED" })).status).toBe(400);
  const response = await call({ ...support, description });
  expect(response.status).toBe(201);
  expect((await response.json()).ticket.description).toBe(description);
});

it("loại trường thiếu, giả chủ, sai kiểu, dữ liệu trống hoặc quá dài và liên kết không an toàn", async () => {
  for (const field of Object.keys(custom)) {
    expect((await call({ ...custom, [field]: undefined })).status).toBe(400);
  }
  for (const patch of [
    { requestId: "bad" }, { userId: b.id }, { status: "NEW" }, { type: "OTHER" }, { name: "  " }, { name: "\u200b" },
    { name: "x".repeat(101) }, { email: "x@x" }, { email: "x@y..z" }, { email: "x".repeat(251) + "@b.c" },
    { email: "an@example.test/path" }, { email: "an@-example.test" }, { email: "a..b@example.test" },
    { subject: "\n" }, { subject: "x".repeat(121) }, { description: " " }, { description: "x".repeat(1601) },
    { description: "a\0b" }, { quantity: null }, { quantity: 0 }, { quantity: 1.5 }, { quantity: "2" },
    { quantity: 1000 }, { topic: support.topic }, { ...support, topic: "Khác" }, { ...support, topic: null },
    { ...support, quantity: 1 }, { reference: null },
  ]) expect((await call({ ...custom, ...patch })).status).toBe(400);
  for (const reference of ["//x.test", "javascript:alert(1)", "ftp://x.test", "https://", "http:x.test", "http:///x.test",
    "https://a:b@x.test", "https://x.test/a b", "https://x.test:99999", "https://x.test/" + "x".repeat(486)]) {
    expect((await call({ ...support, reference })).status).toBe(400);
  }
  expect(await db.select().from(schema.requests)).toEqual([]);
});

it("gửi đồng thời, thử lại và xung đột được xử lý theo mã lần gửi trong từng tài khoản", async () => {
  for (const input of [custom, support]) {
    const both = await Promise.all([call(input), call(input)]);
    expect(both.map(r => r.status).sort()).toEqual([200, 201]);
    const saved = await both[0].json();
    expect(await both[1].json()).toEqual(saved);
    expect(await (await call(Object.fromEntries(Object.entries(input).reverse()))).json()).toEqual(saved);
    for (const patch of [{ name: "Tên khác" }, { email: "x@y.test" }, { subject: "Mẫu khác" },
      { description: "Khác" }, { reference: "https://y.test" },
      input.type === "CUSTOM" ? { quantity: 3 } : { topic: "Tìm hiểu điện tử" }]) {
      const conflict = await call({ ...input, ...patch });
      expect(conflict.status).toBe(409);
      expect(await conflict.json()).toEqual({ error: expect.any(String) });
    }
    account = b;
    const other = await call(input);
    expect(other.status).toBe(201);
    expect((await other.json()).ticket.key).not.toBe(saved.ticket.key);
    account = a;
  }
  expect((await call({ ...support, requestId: custom.requestId })).status).toBe(409);
  expect(await db.select().from(schema.requests)).toHaveLength(4);
});

it("gộp hạn mức 5 phiếu mới mỗi 60 giây theo chủ và miễn lần thử lại đúng phiếu", async () => {
  const saved = await (await call(custom)).json();
  const burst = await Promise.all(Array.from({ length: 5 }, () => call({ ...support, requestId: randomUUID() })));
  expect(burst.map(r => r.status).sort()).toEqual([201, 201, 201, 201, 429]);
  expect(await (await call(custom)).json()).toEqual(saved);
  account = b;
  expect((await call(custom)).status).toBe(201);
  account = a;
  await db.update(schema.requests).set({ createdAt: sql`now() - interval '61 seconds'` });
  expect((await call(support)).status).toBe(201);
});

it("danh sách gộp hai loại, mới nhất trước, phân trang theo chủ và chỉ trả trường tóm tắt", async () => {
  expect(await (await call(undefined, "?page=1")).json()).toEqual({ tickets: [], total: 0, page: 1, pageSize: 5 });
  const createdAt = new Date();
  const rows = await db.insert(schema.requests).values(Array.from({ length: 7 }, (_, i) => ({
    ...(i % 2 === 0 ? custom : support), requestId: randomUUID(), userId: i === 6 ? b.id : a.id, createdAt,
  }))).returning();
  const tickets = rows.slice(0, 6).reverse().map(({ code, key, subject, type, status, topic }) => ({
    code, key, subject, type, status, topic, createdAt: createdAt.toISOString(),
  }));
  const list = await call(undefined, "?page=1");
  expect(list.headers.get("cache-control")).toBe("no-store");
  expect(await list.json()).toEqual({ tickets: tickets.slice(0, 5), page: 1, total: 6, pageSize: 5 });
  expect(await (await call(undefined, "?page=99")).json()).toEqual({
    tickets: tickets.slice(5), page: 2, total: 6, pageSize: 5,
  });
});

it("trả cùng lỗi 404 khi sai mã, sai khóa, khác chủ hoặc phiếu đã xóa, kể cả người gọi là quản trị", async () => {
  const hidden = { error: "Không tìm thấy yêu cầu." };
  for (const input of [custom, support]) {
    const { ticket } = await (await call(input)).json();
    const path = "?code=" + ticket.code;
    for (const [query, key] of [[path, ""], [path, "bad"], [path, randomUUID()], [path, input.requestId],
      ["?code=bad", ticket.key], ["?code=HT-9999", ticket.key], [path + "&key=" + ticket.key, ""],
      [path + "&code=" + ticket.code, ticket.key], ["", ticket.key]]) {
      const res = await call(undefined, query, key);
      expect(res.status).toBe(404);
      expect(await res.json()).toEqual(hidden);
    }
    for (const actor of [b, admin, deputy]) {
      account = actor;
      const res = await call(undefined, path, ticket.key);
      expect(res.status).toBe(404);
      expect(await res.json()).toEqual(hidden);
      expect(await (await call(undefined, "?page=1")).json()).toMatchObject({ tickets: [], total: 0 });
    }
    account = a;
    await db.update(schema.requests).set({ deletedAt: new Date() });
    const removed = await call(undefined, path, ticket.key);
    expect(removed.status).toBe(404);
    expect(await removed.json()).toEqual(hidden);
    expect((await call(input)).status).toBe(409);
    expect(await (await call(undefined, "?page=1")).json()).toMatchObject({ tickets: [], total: 0 });
  }
});

it("từ chối khách chưa đăng nhập, tab cũ và phiên mất quyền ở tất cả đường vào", async () => {
  const { ticket } = await (await call(custom)).json();
  const path = "?code=" + ticket.code;
  for (const query of ["?page=1", path, ""]) {
    const data = query ? undefined : support;
    const key = query === path ? ticket.key : "";
    account = null;
    expect((await call(data, query, key, a.id)).status).toBe(401);
    account = a;
    for (const id of ["", b.id]) expect((await call(data, query, key, id)).status).toBe(403);
    for (const change of [{ authVersion: 1 }, { emailVerified: false }, { roleCode: "SUB_ADMIN" }]) {
      await db.update(schema.users).set(change).where(eq(schema.users.id, a.id));
      const res = await call(data, query, key);
      expect(res.status).toBe(401);
      expect(res.headers.has("set-cookie")).toBe(false);
      expect(await res.json()).toEqual({ error: expect.any(String) });
      await db.update(schema.users).set({ authVersion: 0, emailVerified: true, roleCode: a.role }).where(eq(schema.users.id, a.id));
    }
  }
  expect(await db.select().from(schema.requests)).toHaveLength(1);
  for (const actor of [admin, deputy]) {
    account = actor;
    expect((await call(custom)).status).toBe(201);
    expect(await (await call(undefined, "?page=1")).json()).toMatchObject({ total: 1 });
  }
});

it("chặn Origin khác, sai JSON, dữ liệu lớn và tham số thừa", async () => {
  for (const method of ["PATCH", "DELETE"]) {
    const res = await handler(new Request(origin + "/api/requests", { method }));
    expect(res.status).toBe(405);
    expect(res.headers.get("allow")).toBe("GET, POST");
  }
  expect((await call(custom, "", "", a.id, "https://bad.test")).status).toBe(403);
  expect((await call(custom, "", "", a.id, origin, "text/plain")).status).toBe(415);
  expect((await call("x".repeat(65536))).status).toBe(413);
  expect((await call(custom, "?userId=a")).status).toBe(400);
  for (const data of ["{", null, [], {}]) expect((await call(data)).status).toBe(400);
  for (const path of ["?page=0", "?page=-1", "?page=1.5", "?page=1&page=2", "?page=1&userId=b"]) {
    expect((await call(undefined, path)).status).toBe(400);
  }
  expect(await db.select().from(schema.requests)).toEqual([]);
});

it("lỗi ghi trả thông báo chung, không lộ dữ liệu và thử lại an toàn", async () => {
  await client.exec("ALTER TABLE requests ADD CONSTRAINT test_failure CHECK (false)");
  try {
    const res = await call(custom);
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: "Chưa thể xử lý yêu cầu. Vui lòng thử lại." });
    expect(await db.select().from(schema.requests)).toEqual([]);
  } finally {
    await client.exec("ALTER TABLE requests DROP CONSTRAINT test_failure");
  }
  expect((await call(custom)).status).toBe(201);
});
