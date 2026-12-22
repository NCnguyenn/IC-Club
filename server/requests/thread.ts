import { and, count, desc, eq, gt, lt, sql } from "drizzle-orm";
import type { ThreadData, TicketStatus } from "../../shared/requests";
import type { Actor } from "../auth/transaction";
import { recordChange } from "../changes";
import type { AppDatabase } from "../db/client";
import { messages, requests } from "../db/schema";
import { json } from "../http";
import { lockTicket, missingTicket, ticketFields, type TicketRow } from "./ownership";

async function history(tx: AppDatabase, row: TicketRow, before?: number, status = 200) {
  const rows = await tx.select({
    id: messages.id, body: messages.body, staff: messages.staff, createdAt: messages.createdAt,
  }).from(messages).where(and(
    eq(messages.ticketId, row.id), before ? lt(messages.id, before) : undefined,
  )).orderBy(desc(messages.id)).limit(31);
  const data: ThreadData = {
    ticket: { ...ticketFields(row), version: row.version, updatedAt: row.updatedAt.toISOString() },
    messages: rows.slice(0, 30).reverse().map(item => ({ ...item, createdAt: item.createdAt.toISOString() })),
    hasOlder: rows.length > 30,
  };
  return json(data, status);
}

async function updateTicket(tx: AppDatabase, row: TicketRow, status: TicketStatus | "DELETE") {
  const [updated] = await tx.update(requests).set({
    version: row.version + 1, updatedAt: sql`clock_timestamp()`,
    ...(status === "DELETE" ? { deletedAt: sql`clock_timestamp()` } : { status }),
  }).where(eq(requests.id, row.id)).returning();
  return updated;
}

export type ThreadInput = {
  code: string;
  scope: "admin" | { key: string };
  before?: number;
  message?: { requestId: string; body: string };
};

export async function thread(tx: AppDatabase, actor: Actor, { code, scope, before, message }: ThreadInput) {
  const staff = scope === "admin";
  const row = await lockTicket(tx, code, staff ? "admin" : { userId: actor.id, key: scope.key }, !!message);
  if (!row) return missingTicket();
  if (!message) return history(tx, row, before);

  const author = eq(messages.authorId, actor.id);
  const [prior] = await tx.select().from(messages).where(and(author, eq(messages.requestId, message.requestId)));
  if (prior) {
    if (prior.ticketId === row.id && prior.body === message.body && prior.staff === staff) return history(tx, row);
    return json({ error: "Mã lần gửi đã được sử dụng. Vui lòng kiểm tra lại tin nhắn." }, 409);
  }
  const [{ recent }] = await tx.select({ recent: count() }).from(messages)
    .where(and(author, gt(messages.createdAt, sql`statement_timestamp() - interval '60 seconds'`)));
  if (recent >= 10) return json({ error: "Đã gửi 10 tin trong một phút. Vui lòng thử lại sau." }, 429);
  await tx.insert(messages).values({ ...message, ticketId: row.id, authorId: actor.id, roleCode: actor.role, staff });
  const open = staff ? row.status === "NEW" : row.status === "COMPLETED";
  const updated = await updateTicket(tx, row, open ? "IN_PROGRESS" : row.status);
  await recordChange(tx, staff ? "reply" : "message", updated.code);
  return history(tx, updated, undefined, 201);
}

export type TicketChange = { code: string; version: number; status: "IN_PROGRESS" | "COMPLETED" | "DELETE" };

export async function changeTicket(tx: AppDatabase, { code, version, status }: TicketChange) {
  const row = await lockTicket(tx, code, "admin", true);
  if (!row) return missingTicket();
  if (row.version !== version) return json({ error: "Phiếu đã thay đổi. Vui lòng tải lại trước khi tiếp tục." }, 409);
  if (status === row.status) return history(tx, row);
  const updated = await updateTicket(tx, row, status);
  await recordChange(tx, status === "DELETE" ? "delete" : "ticket-status", updated.code);
  return status === "DELETE" ? json({ ok: true }) : history(tx, updated);
}
