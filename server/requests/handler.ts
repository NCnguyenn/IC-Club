import { requireAccount, type TicketPermission } from "../auth/permissions";
import { sameOrigin, withSessionCookie } from "../auth/session";
import { accountTransaction, type Actor } from "../auth/transaction";
import type { AppDatabase } from "../db/client";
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
    const listing = permission === "tickets.handle" && request.method === "GET";
    const mode = listing ? "list" : request.method === "POST" ? "update" : "share";
    return await accountTransaction(access, mode, (tx, actor) => run(tx, actor, input));
  } catch {
    return json({ error: "Chưa thể xử lý yêu cầu. Vui lòng thử lại." }, 503);
  }
}
