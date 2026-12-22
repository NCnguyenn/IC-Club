import { and, count, desc, eq, gt, isNull, sql } from "drizzle-orm";
import type { AdminTicketPage, Ticket, TicketInput, TicketPage } from "../../shared/requests";
import { currentCursor, recordChange } from "../changes";
import type { AppDatabase } from "../db/client";
import { requests } from "../db/schema";
import { json } from "../http";

export type TicketRow = typeof requests.$inferSelect;

export function ticketFields(row: TicketRow): Omit<Ticket, "key"> {
  const { code, type, name, email, subject, description, reference, quantity, topic, status, createdAt } = row;
  return {
    code, type, name, email, subject, description, reference, quantity, topic, status, createdAt: createdAt.toISOString(),
  };
}

function ticketResponse(row: TicketRow, status = 200) {
  return json({ ticket: { ...ticketFields(row), key: row.key } }, status);
}

export async function createTicket(tx: AppDatabase, userId: string, input: TicketInput) {
  const owner = eq(requests.userId, userId);
  const [prior] = await tx.select().from(requests).where(and(owner, eq(requests.requestId, input.requestId))).for("share");
  if (prior) {
    const fields = Object.keys(input) as (keyof TicketInput)[];
    if (!prior.deletedAt && fields.every(field => input[field] === prior[field])) return ticketResponse(prior);
    return json({ error: "Mã lần gửi đã được sử dụng. Vui lòng kiểm tra lại yêu cầu." }, 409);
  }

  const [{ recent }] = await tx.select({ recent: count() }).from(requests)
    .where(and(owner, gt(requests.createdAt, sql`statement_timestamp() - interval '60 seconds'`)));
  if (recent >= 5) return json({ error: "Đã gửi 5 yêu cầu trong một phút. Vui lòng thử lại sau." }, 429);
  const [saved] = await tx.insert(requests).values({ ...input, userId }).returning();
  await recordChange(tx, "ticket", saved.code);
  return ticketResponse(saved, 201);
}

export function missingTicket() {
  return json({ error: "Không tìm thấy yêu cầu." }, 404);
}

function visibleTo(scope: "admin" | { userId: string }) {
  return and(isNull(requests.deletedAt), scope === "admin" ? undefined : eq(requests.userId, scope.userId));
}

export async function lockTicket(tx: AppDatabase, code: string, scope: "admin" | { userId: string; key: string }, write: boolean) {
  const [row] = await tx.select().from(requests).where(and(
    visibleTo(scope), eq(requests.code, code), scope === "admin" ? undefined : eq(requests.key, scope.key),
  )).for(write ? "update" : "share");
  return row;
}

export async function readTicket(tx: AppDatabase, userId: string, code: string, key: string) {
  const row = await lockTicket(tx, code, { userId, key }, false);
  return row ? ticketResponse(row) : missingTicket();
}

export async function listTickets(tx: AppDatabase, userId: string, page: number): Promise<TicketPage> {
  const where = visibleTo({ userId });
  const [{ total }] = await tx.select({ total: count() }).from(requests).where(where);
  const pageSize = 5;
  page = Math.min(page, Math.max(1, Math.ceil(total / pageSize)));
  const rows = await tx.select({
    code: requests.code, key: requests.key, subject: requests.subject, type: requests.type,
    createdAt: requests.createdAt, status: requests.status, topic: requests.topic,
  }).from(requests).where(where).orderBy(desc(requests.createdAt), desc(requests.id))
    .limit(pageSize).offset((page - 1) * pageSize);
  return { tickets: rows.map(row => ({ ...row, createdAt: row.createdAt.toISOString() })), page, pageSize, total };
}

export type Filters = { type: Ticket["type"] | null; status: Ticket["status"] | "WAITING" | null; page: number };

// WAITING là bộ lọc, không ghi trạng thái mới. Khi chưa có tin nhắn, mô tả ban đầu là lời khách.
const lastMessage = sql`from messages m where m.ticket_id = ${requests}.id order by m.id desc limit 1`;
export const waitingForClub = and(isNull(requests.deletedAt), eq(requests.status, "IN_PROGRESS"),
  sql`(select m.staff ${lastMessage}) is not true`);
export const waitingExcerpt = sql<string>`left(coalesce((select m.body ${lastMessage}), ${requests.description}), 150)`;

export async function listAdminTickets(tx: AppDatabase, { type, status, page }: Filters): Promise<AdminTicketPage> {
  const cursor = await currentCursor(tx);
  const where = and(type ? eq(requests.type, type) : undefined, status === "WAITING" ? waitingForClub :
    and(visibleTo("admin"), status ? eq(requests.status, status) : undefined));
  const [{ total }] = await tx.select({ total: count() }).from(requests).where(where);
  const pageSize = 10;
  page = Math.min(page, Math.max(1, Math.ceil(total / pageSize)));
  const rows = await tx.select({
    code: requests.code, type: requests.type, subject: requests.subject, status: requests.status, updatedAt: requests.updatedAt,
  }).from(requests).where(where).orderBy(desc(requests.updatedAt), desc(requests.id))
    .limit(pageSize).offset((page - 1) * pageSize);
  return { tickets: rows.map(row => ({ ...row, updatedAt: row.updatedAt.toISOString() })), page, pageSize, total, cursor };
}
