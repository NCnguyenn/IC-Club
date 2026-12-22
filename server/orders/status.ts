import { and, count, desc, eq, or, sql } from "drizzle-orm";
import { orderStatuses, type AdminOrderPage, type OrderStatus } from "../../shared/orders";
import { searchText } from "../catalog/read";
import { currentCursor, recordChange } from "../changes";
import type { AppDatabase } from "../db/client";
import { orders } from "../db/schema";
import { json, readJson } from "../http";

export const orderCode = /^DH-\d{4,10}$/;
type Filters = { q: string; status: OrderStatus | ""; page: number };
type Change = { code: string; expectedStatus: OrderStatus; status: OrderStatus };

function isStatus(value: unknown): value is OrderStatus {
  return orderStatuses.some(status => status === value);
}

export async function parseOperation(request: Request): Promise<Filters | Change | Response> {
  const invalid = () => json({ error: "Thông tin tra cứu hoặc cập nhật đơn không hợp lệ." }, 400);
  const data = await readJson(request, 4096).catch(() => null);
  if (data instanceof Response) return data;
  if (!data || typeof data !== "object" || Array.isArray(data) || Object.keys(data).length !== 3) return invalid();
  const { q, page, status, code, expectedStatus } = data as Record<string, unknown>;
  if (request.method === "POST") {
    if (typeof q !== "string" || q.length > 300 || /[\p{Cc}\p{Cs}]/u.test(q)
      || (status !== "" && !isStatus(status)) || typeof page !== "number" || !Number.isSafeInteger(page) || page < 1) {
      return invalid();
    }
    return { q: q.trim(), status, page };
  }
  if (typeof code !== "string" || !orderCode.test(code)) return invalid();
  if ((expectedStatus === "PENDING" && (status === "CONFIRMED" || status === "CANCELLED"))
    || (expectedStatus === "CONFIRMED" && (status === "COMPLETED" || status === "CANCELLED"))) {
    return { code, expectedStatus, status };
  }
  return invalid();
}

export async function listOrders(tx: AppDatabase, { q, status, page }: Filters): Promise<AdminOrderPage> {
  const cursor = await currentCursor(tx);
  const phone = q.replace(/[\s.()-]/g, "");
  const fields = sql`concat_ws(' ', ${orders.code}, ${orders.name}, ${orders.phone}, ${orders.address})`;
  const search = phone !== q && /^\+?\d{1,15}$/.test(phone)
    ? or(sql`strpos(${orders.phone}, ${phone}) > 0`, sql`strpos(${fields}, ${q}) > 0`)
    : searchText(fields, q);
  const where = and(status ? eq(orders.status, status) : undefined, search);
  const [{ total }] = await tx.select({ total: count() }).from(orders).where(where);
  const pageSize = 5;
  page = Math.min(page, Math.max(1, Math.ceil(total / pageSize)));
  const rows = await tx.select({
    code: orders.code, createdAt: orders.createdAt, name: orders.name,
    method: orders.method, total: orders.total, status: orders.status,
  }).from(orders).where(where).orderBy(desc(orders.createdAt), desc(orders.id)).limit(pageSize).offset((page - 1) * pageSize);
  return { orders: rows.map(row => ({ ...row, createdAt: row.createdAt.toISOString() })), page, pageSize, total, cursor };
}

export async function changeStatus(tx: AppDatabase, { code, expectedStatus, status }: Change) {
  // Các bước P0 chỉ đi tới, nên trạng thái đã đọc cũng là phiên bản của đơn.
  const [row] = await tx.update(orders).set({ status })
    .where(and(eq(orders.code, code), eq(orders.status, expectedStatus))).returning();
  if (row) {
    await recordChange(tx, "order-status", row.code);
    return row;
  }
  const [found] = await tx.select({ id: orders.id }).from(orders).where(eq(orders.code, code));
  return found ? json({ error: "Đơn đã được cập nhật. Vui lòng tải lại trước khi tiếp tục." }, 409) : undefined;
}
