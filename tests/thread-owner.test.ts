import { randomUUID } from "node:crypto";
import { resolve } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import adminRequests from "../netlify/functions/admin-requests";
import messages from "../netlify/functions/messages";
import requests from "../netlify/functions/requests";
import { sessionCookie } from "../server/auth/session";
import * as schema from "../server/db/schema";
import type { Ticket, TicketInput } from "../shared/requests";

const client = new PGlite();
const logQuery = vi.fn<(query: string) => void>();
const db = drizzle(client, { schema, logger: { logQuery } });
const closeDb = vi.fn(async () => {});
vi.mock("../server/db/client", () => ({ createDbClient: () => ({ db, close: closeDb }) }));

const people = ["CUSTOMER", "CUSTOMER", "SUB_ADMIN", "ADMIN"].map((roleCode, i) => ({
  id: randomUUID(), neonAuthId: randomUUID(), email: i + "@example.test",
  fullName: "Thử " + i, emailVerified: true, roleCode,
}));
const [a, b, deputy, admin] = people;
type Actor = typeof a | null;
const custom: TicketInput = {
  requestId: randomUUID(), type: "CUSTOM", name: "Nguyễn An", email: "an@example.test",
  subject: "Đặt bo mạch", description: "In mẫu thử", quantity: 2, reference: "", topic: null,
};
const support: TicketInput = {
  ...custom, requestId: randomUUID(), type: "SUPPORT", subject: "Hỏi ESP32", quantity: null, topic: "Đồ án và sản phẩm",
};
const origin = "https://club.example.test";
function call(who: Actor, path: string, method = "GET", data?: unknown, headers: Record<string, string> = {}) {
  const cookie = who ? sessionCookie({
    uid: who.neonAuthId, token: who.neonAuthId, exp: Date.now() + 60000, version: 0,
    method: who === a ? "google" : who === b ? "otp" : "password",
  }).split(";")[0] : "";
  const request = new Request(origin + "/api/" + path, {
    method, headers: {
      cookie, origin, "content-type": "application/json", "x-account-id": who?.id ?? "", ...headers,
    },
    body: typeof data === "string" ? data : JSON.stringify(data),
  });
  if (path.startsWith("messages")) return messages(request);
  return path.startsWith("admin-requests") ? adminRequests(request) : requests(request);
}

function post(body = "Gửi thử") {
  return { requestId: randomUUID(), body };
}
async function create(input = custom, actor = a): Promise<Ticket> {
  const result = await call(actor, "requests", "POST", input);
  expect(result.status).toBe(201);
  return (await result.json()).ticket;
}
function thread(actor: Actor, ticket: Ticket, staff = false, message?: unknown, query = "") {
  const path = "messages?code=" + ticket.code + (staff ? "&admin=1" : "") + query;
  return call(actor, path, message ? "POST" : "GET", message, staff ? {} : { "x-tracking-key": ticket.key });
}
function change(actor: Actor, code: string, version: number, status?: string) {
  return status ? call(actor, "admin-requests", "PATCH", { code, version, status })
    : call(actor, "admin-requests", "DELETE", { code, version });
}
async function denied(response: Response, status: number) {
  expect(response.status).toBe(status);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(await response.json()).toEqual({ error: status === 404 ? "Không tìm thấy yêu cầu." : expect.any(String) });
}

beforeAll(async () => {
  await migrate(db, { migrationsFolder: resolve("drizzle") });
  await db.insert(schema.roles).values(["CUSTOMER", "SUB_ADMIN", "ADMIN"].map(code => ({ code, name: code })));
  vi.stubEnv("AUTH_PROOF_SECRET", "x".repeat(40));
  vi.stubEnv("NEON_AUTH_BASE_URL", "https://ep-test.neonauth.ap-southeast-1.aws.neon.tech/neondb/auth");
  vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
    const who = people.find(person => new Headers(init.headers).get("cookie")?.endsWith("=" + person.neonAuthId));
    return Response.json(who ? {
      user: { id: who.neonAuthId, email: who.email, emailVerified: true },
      session: { userId: who.neonAuthId, expiresAt: new Date(Date.now() + 3600000).toISOString() },
    } : null);
  });
});
beforeEach(async () => {
  closeDb.mockReset();
  logQuery.mockReset();
  await client.exec("TRUNCATE messages, requests, orders, users, notifications RESTART IDENTITY CASCADE");
  await db.insert(schema.users).values(people);
});
afterAll(async () => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  await client.close();
});

describe.each([custom, support])("Chủ phiếu $type", input => {
  it("giữ riêng liên kết của A (Google), kể cả khi B (OTP) hoặc quản trị có cả mã lẫn khóa", async () => {
    const ticket = await create(input);
    const { code, key, ...rest } = ticket;
    const path = "messages?code=" + code;
    for (const actor of [null, b, deputy, admin]) {
      for (const msg of [undefined, post()]) {
        await denied(await thread(actor, ticket, false, msg), actor ? 404 : 401);
      }
    }
    for (const actor of [null, b, a]) {
      const status = actor ? 403 : 401;
      await denied(await thread(actor, ticket, true), status);
      await denied(await thread(actor, ticket, true, post()), status);
      await denied(await call(actor, "admin-requests?page=1"), status);
      await denied(await change(actor, code, 1, "COMPLETED"), status);
      await denied(await change(actor, code, 1), status);
    }
    await denied(await call(a, path), 404);
    await denied(await call(a, path + "&key=" + key), 404);
    await denied(await thread(a, { ...ticket, key: randomUUID() }), 404);
    await denied(await thread(a, { ...ticket, code: "HT-12345" }), 404);
    const list = await (await call(a, "requests?page=1")).json();
    expect(list.tickets[0]).toMatchObject({ code, key });
    const detail = await thread(a, list.tickets[0]);
    expect(detail.headers.get("cache-control")).toBe("no-store");
    expect(await detail.json()).toEqual({
      ticket: { ...rest, code, version: 1, updatedAt: expect.any(String) }, messages: [], hasOlder: false,
    });
    expect(await db.select().from(schema.messages)).toEqual([]);
  });

  it("ghi vai trò từ phiên, tự chuyển trạng thái khi CLB trả lời và mở lại khi chủ nhắn tiếp", async () => {
    const ticket = await create(input);
    expect((await call(a, "requests", "POST", input)).status).toBe(200);
    const { code } = ticket;
    const msg = post("  Đã nhận\r\n\tCảm ơn  ");
    const result = await thread(a, ticket, false, msg);
    expect(result.status).toBe(201);
    const initial = await result.json();
    expect(initial.ticket).toMatchObject({ code, status: "NEW", version: 2 });
    expect(initial.messages).toEqual([{ id: 1, staff: false, body: "Đã nhận\n\tCảm ơn", createdAt: expect.any(String) }]);
    for (const actor of [deputy, admin]) expect(await (await thread(actor, ticket, true)).json()).toEqual(initial);
    const reply = await (await thread(deputy, ticket, true, post())).json();
    expect(reply.ticket).toMatchObject({ status: "IN_PROGRESS", version: 3 });
    expect(reply.messages[1]).toEqual({ id: 2, staff: true, body: "Gửi thử", createdAt: expect.any(String) });
    expect(await (await thread(a, ticket)).json()).toEqual(reply);
    expect((await (await call(a, "requests")).json()).tickets[0].status).toBe("IN_PROGRESS");
    const done = await change(deputy, code, 3, "COMPLETED");
    expect((await done.json()).ticket).toMatchObject({ status: "COMPLETED", version: 4 });
    expect((await change(deputy, code, 4, "COMPLETED")).status).toBe(200);
    const retry = await thread(a, ticket, false, msg);
    expect(retry.status).toBe(200);
    expect((await retry.json()).ticket).toMatchObject({ status: "COMPLETED", version: 4 });
    const next = await thread(a, ticket, false, post());
    expect((await next.json()).ticket).toMatchObject({ status: "IN_PROGRESS", version: 5 });
    const final = await thread(admin, ticket, true, post());
    expect((await final.json()).ticket).toMatchObject({ status: "IN_PROGRESS", version: 6 });
    const rows = await db.select().from(schema.messages).orderBy(schema.messages.id);
    expect(rows.map(row => [row.authorId, row.roleCode, row.staff])).toEqual([
      [a.id, "CUSTOMER", false], [deputy.id, "SUB_ADMIN", true], [a.id, "CUSTOMER", false], [admin.id, "ADMIN", true],
    ]);
    const events = await db.select().from(schema.notifications).orderBy(schema.notifications.id);
    expect(events).toMatchObject(["ticket", "message", "reply", "ticket-status", "message", "reply"]
      .map((kind, i) => ({ id: i + 1, code, kind })));
  });

  it("chặn Phó Admin mất quyền, cả lúc xác thực xong nhưng chưa ghi", async () => {
    const ticket = await create(input);
    const { code } = ticket;
    await denied(await change(deputy, code, 1), 403);
    const revoke = async () => {
      await db.update(schema.users).set({ roleCode: "CUSTOMER", authVersion: 1 }).where(eq(schema.users.id, deputy.id));
    };
    // profile() đóng kết nối ngay sau khi xác thực, trước giao dịch trên phiếu.
    closeDb.mockImplementationOnce(revoke);
    const deniedWrite = await thread(deputy, ticket, true, post());
    expect(deniedWrite.headers.has("set-cookie")).toBe(false);
    await denied(deniedWrite, 401);
    await denied(await thread(deputy, ticket, true), 401);
    await denied(await thread(deputy, ticket, true, post()), 401);
    await denied(await call(deputy, "admin-requests?page=1"), 401);
    await denied(await change(deputy, code, 1, "COMPLETED"), 401);
    await denied(await change(deputy, code, 1), 401);
    expect(await db.select().from(schema.messages)).toEqual([]);
  });

  it("xung đột phiên bản khi đổi trạng thái hoặc xóa, chỉ Admin chính được xóa mềm", async () => {
    const ticket = await create(input);
    const { code } = ticket;
    const msg = post();
    expect((await thread(a, ticket, false, msg)).status).toBe(201);
    await denied(await change(admin, code, 1), 409);
    await denied(await change(deputy, code, 1, "COMPLETED"), 409);
    const [one, two] = await Promise.all([change(admin, code, 2, "IN_PROGRESS"), change(deputy, code, 2, "COMPLETED")]);
    expect([one.status, two.status].sort()).toEqual([200, 409]);
    await denied(await change(deputy, code, 3), 403);
    await denied(await change(admin, code, 2), 409);
    const removed = await change(admin, code, 3);
    expect(removed.status).toBe(200);
    expect(await removed.json()).toEqual({ ok: true });
    for (const actor of [a, deputy, admin]) {
      for (const data of [undefined, msg, post()]) {
        await denied(await thread(actor, ticket, actor !== a, data), 404);
      }
      const list = await call(actor, actor === a ? "requests" : "admin-requests?page=1");
      expect(await list.json()).toMatchObject({ tickets: [], total: 0 });
    }
    await denied(await call(a, "requests?code=" + code, "GET", undefined, { "x-tracking-key": ticket.key }), 404);
    await denied(await change(admin, code, 3), 404);
    await denied(await change(deputy, code, 3, "IN_PROGRESS"), 404);
    expect(await db.select().from(schema.requests)).toMatchObject([{ code, version: 4, deletedAt: expect.any(Date) }]);
    expect(await db.select().from(schema.messages)).toHaveLength(1);
    const events = await db.select().from(schema.notifications).orderBy(schema.notifications.id);
    expect(events).toMatchObject(["ticket", "message", "ticket-status", "delete"]
      .map((kind, i) => ({ id: i + 1, code, kind })));
  });
});

it("khóa mã lần gửi theo tác giả, kể cả khi quản trị dùng khu khách hàng", async () => {
  const own = await create(custom, deputy);
  const other = await create(support);
  const msg = post();
  const both = await Promise.all([thread(deputy, own, false, msg), thread(deputy, own, false, msg)]);
  expect(both.map(r => r.status).sort()).toEqual([200, 201]);
  const data = await both[0].json();
  expect(await both[1].json()).toEqual(data);
  expect(data.ticket).toMatchObject({ version: 2, status: "NEW" });
  expect(data.messages).toMatchObject([{ staff: false }]);
  await denied(await thread(deputy, own, false, { ...msg, body: "Nội dung khác" }), 409);
  await denied(await thread(deputy, own, true, msg), 409);
  await denied(await thread(deputy, other, true, msg), 409);
  expect((await thread(a, other, false, msg)).status).toBe(201);
  expect(await db.select().from(schema.messages)).toHaveLength(2);
});

it("giới hạn 10 tin trong 60 giây theo tài khoản trên mọi phiếu, miễn gửi lại", async () => {
  const own = await create(custom, admin);
  const other = await create(support);
  const msg = post();
  expect((await thread(admin, own, false, msg)).status).toBe(201);
  const replies = await Promise.all(Array.from({ length: 10 }, () => thread(admin, other, true, post())));
  expect(replies.filter(res => res.status === 201)).toHaveLength(9);
  expect(replies.filter(res => res.status === 429)).toHaveLength(1);
  expect((await thread(admin, own, false, msg)).status).toBe(200);
  expect((await thread(deputy, other, true, post())).status).toBe(201);
  await db.update(schema.messages).set({ createdAt: sql`now() - interval '61 seconds'` });
  expect((await thread(admin, other, true, post())).status).toBe(201);
});

it("chỉ lấy 30 tin gần nhất của đúng phiếu và phân trang ổn định theo mã tin", async () => {
  const ticket = await create();
  await create(support);
  const base = { authorId: a.id, ticketId: 1, roleCode: "CUSTOMER", staff: false, createdAt: new Date() };
  await db.insert(schema.messages).values(Array.from({ length: 33 }, (_, i) => ({
    ...base, ticketId: i === 1 ? 2 : 1, requestId: randomUUID(), body: "Tin " + i,
  })));
  const recent = await (await thread(a, ticket)).json();
  expect(recent.hasOlder).toBe(true);
  expect(recent.messages.map((m: { id: number }) => m.id)).toEqual(Array.from({ length: 30 }, (_, i) => i + 4));
  const older = await (await thread(admin, ticket, true, undefined, "&before=4")).json();
  expect(older.hasOlder).toBe(false);
  expect(older.messages).toMatchObject([{ id: 1 }, { id: 3 }]);
  await denied(await thread(b, ticket, false, undefined, "&before=4"), 404);
});

it("hai vai trò quản trị lọc loại, trạng thái và xem tóm tắt mới nhất, không lộ khóa hoặc liên hệ", async () => {
  const first = await create();
  const second = await create(support, b);
  const changed = await change(deputy, first.code, 1, "COMPLETED");
  const { updatedAt } = (await changed.json()).ticket;
  const summary = { code: first.code, subject: first.subject, type: "CUSTOM", status: "COMPLETED", updatedAt };
  for (const actor of [deputy, admin]) {
    const all = await (await call(actor, "admin-requests?page=1")).json();
    expect(all).toMatchObject({ tickets: [summary, { code: second.code }], total: 2 });
    for (const query of ["type=CUSTOM", "status=COMPLETED", "type=CUSTOM&status=COMPLETED"]) {
      const result = await call(actor, "admin-requests?page=2&" + query);
      expect(await result.json()).toEqual({ tickets: [summary], page: 1, pageSize: 10, total: 1, cursor: 3 });
    }
    const empty = await call(actor, "admin-requests?type=SUPPORT&status=COMPLETED");
    expect(await empty.json()).toMatchObject({ tickets: [], total: 0 });
  }
  const reopened = await change(admin, first.code, 2, "IN_PROGRESS");
  expect((await reopened.json()).ticket).toMatchObject({ version: 3, status: "IN_PROGRESS" });
});

it("danh sách quản trị lấy mốc, tổng số và phiếu trong cùng một snapshot", async () => {
  const ticket = await create();
  const tx = vi.spyOn(db, "transaction");
  try {
    const response = await call(deputy, "admin-requests");
    expect(await response.json()).toMatchObject({ tickets: [{ code: ticket.code }], total: 1, cursor: 1 });
    expect(tx).toHaveBeenCalledExactlyOnceWith(expect.any(Function), { isolationLevel: "repeatable read" });
  } finally {
    tx.mockRestore();
  }
});

it("đọc lại danh sách phiếu đúng một lần khi xung đột 40001, kiểm tra quyền lại và không thử lại lệnh ghi", async () => {
  const ticket = await create();
  const tx = vi.spyOn(db, "transaction");
  const conflict = new Error("serialization", { cause: { code: "40001" } });
  try {
    tx.mockImplementationOnce(async () => {
      await db.update(schema.users).set({ roleCode: "CUSTOMER", authVersion: 1 }).where(eq(schema.users.id, deputy.id));
      throw conflict;
    });
    await denied(await call(deputy, "admin-requests"), 401);
    expect(tx).toHaveBeenCalledTimes(2);
    tx.mockRejectedValueOnce(conflict).mockRejectedValueOnce(conflict);
    await denied(await call(admin, "admin-requests"), 503);
    expect(tx).toHaveBeenCalledTimes(4);
    tx.mockRejectedValueOnce(conflict);
    await denied(await change(admin, ticket.code, 1, "COMPLETED"), 503);
    expect(tx).toHaveBeenCalledTimes(5);
  } finally {
    tx.mockRestore();
  }
});

it("từ chối tab cũ, Origin khác, dữ liệu thừa, tin trống và giả tác giả", async () => {
  const ticket = await create();
  const { code } = ticket;
  const path = "messages?code=" + code + "&admin=1";
  const edit = { code, version: 1, status: "COMPLETED" };
  const remove = { code, version: 1 };
  for (const [url, method, data] of [
    [path, "GET"], ["admin-requests", "GET"], [path, "POST", post()],
    ["admin-requests", "PATCH", edit], ["admin-requests", "DELETE", remove],
  ] as const) {
    for (const id of [a.id, ""]) await denied(await call(admin, url, method, data, { "x-account-id": id }), 403);
    if (method === "GET") continue;
    await denied(await call(admin, url, method, data, { origin: "https://other.test" }), 403);
    await denied(await call(admin, url, method, data, { "content-type": "text/plain" }), 415);
    await denied(await call(admin, url, method, "x".repeat(32000)), 413);
    for (const value of ["{", null, [], {}, { ...data, authorId: a.id }]) {
      await denied(await call(admin, url, method, value), 400);
    }
  }
  for (const value of [post(" "), post("\u200b"), post("a\0b"), post("\ud800"), post("x".repeat(1601)),
    { ...post(), requestId: "bad" }, { ...post(), roleCode: "ADMIN" }, { ...post(), staff: true }]) {
    await denied(await thread(a, ticket, false, value), 400);
  }
  for (const value of [{ ...edit, status: "OTHER" }, { ...edit, status: "NEW" }, { ...edit, code: "bad" },
    { ...edit, version: "1" }, { ...edit, version: 0 }, { ...edit, version: 1.5 }, remove]) {
    await denied(await call(admin, "admin-requests", "PATCH", value), 400);
  }
  for (const value of [edit, { code }, { ...remove, code: "bad" }, { ...remove, version: 0 }]) {
    await denied(await call(admin, "admin-requests", "DELETE", value), 400);
  }
  for (const query of ["page=0", "page=1&page=2", "type=OTHER", "status=OTHER", "userId=a", "page=1.5"]) {
    await denied(await call(admin, "admin-requests?" + query), 400);
  }
  for (const query of ["&before=0", "&before=1.5", "&before=2147483648", "&before=1&before=2", "&admin=1", "&key=x"]) {
    expect((await thread(admin, ticket, true, undefined, query)).ok).toBe(false);
  }
  expect((await thread(admin, ticket, true, post(), "&before=1")).ok).toBe(false);
  expect((await call(admin, "admin-requests", "POST", edit)).status).toBe(405);
  expect((await call(admin, path, "DELETE", remove)).status).toBe(405);
  expect(await db.select().from(schema.messages)).toHaveLength(0);
  expect((await thread(a, ticket, false, post("x".repeat(1600)))).status).toBe(201);
});

it("lỗi cập nhật sau ghi tin phải hoàn tác cả tin và phiên bản, cho phép thử lại", async () => {
  const ticket = await create();
  const msg = post();
  await client.exec("ALTER TABLE requests ADD CONSTRAINT test_failure CHECK (version = 1)");
  try {
    await denied(await thread(deputy, ticket, true, msg), 503);
    expect(await db.select().from(schema.messages)).toEqual([]);
    expect(await db.select().from(schema.requests)).toMatchObject([{ status: "NEW", version: 1 }]);
  } finally {
    await client.exec("ALTER TABLE requests DROP CONSTRAINT test_failure");
  }
  expect((await thread(deputy, ticket, true, msg)).status).toBe(201);
});

it("không ghi tin hoặc gia hạn cookie nếu phiên hết hạn khi đợi khóa phiếu", async () => {
  const ticket = await create();
  const later = Date.now() + 120000;
  const clock = vi.spyOn(Date, "now");
  try {
    logQuery.mockImplementation(query => {
      if (query.includes('from "requests"') && query.includes("for update")) clock.mockReturnValue(later);
    });
    const result = await thread(deputy, ticket, true, post());
    expect(Date.now()).toBe(later);
    await denied(result, 401);
    expect(result.headers.has("set-cookie")).toBe(false);
    expect(await db.select().from(schema.messages)).toEqual([]);
    expect(await db.select().from(schema.requests)).toMatchObject([{ status: "NEW", version: 1 }]);
    expect(await db.select().from(schema.notifications)).toMatchObject([{ id: 1, kind: "ticket" }]);
  } finally {
    clock.mockRestore();
  }
});
