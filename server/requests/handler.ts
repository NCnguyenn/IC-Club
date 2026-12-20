import { and, eq } from "drizzle-orm";
import { requireAccount, type TicketPermission } from "../auth/permissions";
import { sameOrigin, withSessionCookie } from "../auth/session";
import { createDbClient, type AppDatabase } from "../db/client";
import { users } from "../db/schema";
import { json, readJson } from "../http";

export const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
export const ticketCode = /^(YC|HT)-\d{4,10}$/;

export function textField(value: unknown, max: number, multiline = false): value is string {
  return typeof value === "string" && value.length <= max && !!value.replace(/\p{Cf}/gu, "").trim()
    && !/[\p{Cc}\p{Cs}]/u.test(multiline ? value.replace(/\r?\n|\t/g, "") : value);
}

export function invalid() {
  return json({ error: "Vui lòng kiểm tra lại thông tin yêu cầu." }, 400);
}

async function payload(request: Request): Promise<Record<string, unknown> | Response> {
  if (request.method === "GET") return {};
  if (!sameOrigin(request)) return json({ error: "Nguồn yêu cầu không hợp lệ." }, 403);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return json({ error: "Cần gửi dữ liệu JSON." }, 415);
  }
  const data = await readJson(request, 16384).catch(() => null);
  if (data instanceof Response) return data;
  if (!data || typeof data !== "object" || Array.isArray(data)) return invalid();
  return data as Record<string, unknown>;
}

export type Actor = { id: string; role: string };
class ExpiredSession extends Error {}

export async function handleTicket<T>(
  request: Request,
  permission: TicketPermission,
  parse: (data: Record<string, unknown>) => T | Response,
  run: (tx: AppDatabase, actor: Actor, input: T) => Promise<Response>,
) {
  try {
    const access = await requireAccount(request, permission);
    if (access instanceof Response) return access;
    const data = await payload(request);
    if (data instanceof Response) return withSessionCookie(data, access);
    const input = parse(data);
    if (input instanceof Response) return withSessionCookie(input, access);
    const expiresAt = Date.parse(access.expiresAt);
    const { db, close } = createDbClient();
    try {
      const result = await db.transaction(async tx => {
        // Khóa tài khoản trước phiếu. POST tuần tự theo tác giả để chống trùng và kiểm tra hạn mức.
        const [actor] = await tx.select({ id: users.id, role: users.roleCode }).from(users).where(and(
          eq(users.id, access.user.id), eq(users.roleCode, access.user.role),
          eq(users.authVersion, access.authVersion), eq(users.emailVerified, true),
        )).for(request.method === "POST" ? "update" : "share");
        if (!actor || !(expiresAt > Date.now())) throw new ExpiredSession();
        const response = await run(tx, actor, input);
        // Nếu hết phiên trong lúc chờ khóa phiếu, hủy toàn bộ giao dịch trước khi commit.
        if (Date.now() >= expiresAt) throw new ExpiredSession();
        return response;
      });
      return withSessionCookie(result, access);
    } finally {
      await close();
    }
  } catch (error) {
    if (error instanceof ExpiredSession) return json({ error: "Vui lòng đăng nhập lại." }, 401);
    return json({ error: "Chưa thể xử lý yêu cầu. Vui lòng thử lại." }, 503);
  }
}
