import { and, count, desc, eq, gt, isNull, sql } from "drizzle-orm";
import type { Ticket, TicketInput, TicketPage } from "../../shared/requests";
import type { AppDatabase } from "../db/client";
import { requests } from "../db/schema";
import { json } from "../http";

function ticketResponse(row: typeof requests.$inferSelect, status = 200) {
  const { code, key, type, name, email, subject, description, reference, quantity, topic, createdAt } = row;
  const ticket: Ticket = {
    code, key, type, name, email, subject, description, reference, quantity, topic,
    status: row.status, createdAt: createdAt.toISOString(),
  };
  return json({ ticket }, status);
}

export async function createTicket(tx: AppDatabase, userId: string, input: TicketInput) {
  const owner = eq(requests.userId, userId);
  const [prior] = await tx.select().from(requests).where(and(owner, eq(requests.requestId, input.requestId)));
  if (prior) {
    const fields = Object.keys(input) as (keyof TicketInput)[];
    if (!prior.deletedAt && fields.every(field => input[field] === prior[field])) return ticketResponse(prior);
    return json({ error: "Mã lần gửi đã được sử dụng. Vui lòng kiểm tra lại yêu cầu." }, 409);
  }

  const [{ recent }] = await tx.select({ recent: count() }).from(requests)
    .where(and(owner, gt(requests.createdAt, sql`statement_timestamp() - interval '60 seconds'`)));
  if (recent >= 5) return json({ error: "Đã gửi 5 yêu cầu trong một phút. Vui lòng thử lại sau." }, 429);
  const [saved] = await tx.insert(requests).values({ ...input, userId }).returning();
  return ticketResponse(saved, 201);
}

export function missingTicket() {
  return json({ error: "Không tìm thấy yêu cầu." }, 404);
}

function ownedBy(userId: string) {
  return and(eq(requests.userId, userId), isNull(requests.deletedAt));
}

export async function readTicket(tx: AppDatabase, userId: string, code: string, key: string) {
  const [row] = await tx.select().from(requests).where(and(
    ownedBy(userId), eq(requests.code, code), eq(requests.key, key),
  ));
  return row ? ticketResponse(row) : missingTicket();
}

export async function listTickets(tx: AppDatabase, userId: string, page: number): Promise<TicketPage> {
  const where = ownedBy(userId);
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
