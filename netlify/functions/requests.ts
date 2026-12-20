import { and, eq } from "drizzle-orm";
import { requireAccount } from "../../server/auth/permissions";
import { sameOrigin, withSessionCookie } from "../../server/auth/session";
import { createDbClient } from "../../server/db/client";
import { users } from "../../server/db/schema";
import { json, readJson } from "../../server/http";
import { createTicket, listTickets, missingTicket, readTicket } from "../../server/requests/ownership";
import { subjectLimit, topics, validContactEmail, validReference, type TicketInput } from "../../shared/requests";

export const config = { path: "/api/requests" };

const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;

function textField(value: unknown, max: number, multiline = false): value is string {
  return typeof value === "string" && value.length <= max && !!value.replace(/\p{Cf}/gu, "").trim()
    && !/[\p{Cc}\p{Cs}]/u.test(multiline ? value.replace(/\r?\n|\t/g, "") : value);
}

async function parseTicket(request: Request): Promise<TicketInput | Response> {
  if (!sameOrigin(request)) return json({ error: "Nguồn yêu cầu không hợp lệ." }, 403);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return json({ error: "Cần gửi dữ liệu JSON." }, 415);
  }
  const invalid = () => json({ error: "Vui lòng kiểm tra lại thông tin yêu cầu." }, 400);
  const data = await readJson(request, 16384).catch(() => null);
  if (data instanceof Response) return data;
  if (!data || typeof data !== "object" || Array.isArray(data) || Object.keys(data).length !== 9) return invalid();
  const { requestId, type, name, email, subject, description, reference, quantity, topic } = data as Record<string, unknown>;
  if (typeof requestId !== "string" || !uuid.test(requestId)
    || !textField(name, 100) || !textField(email, 254) || !validContactEmail(email.trim())
    || !textField(subject, subjectLimit(topic)) || !textField(description, 1600, true)
    || typeof reference !== "string" || !validReference(reference.trim())) return invalid();
  const content = {
    requestId: requestId.toLowerCase(), name: name.trim(), email: email.trim(), subject: subject.trim(),
    description: description.trim().replaceAll("\r\n", "\n"), reference: reference.trim(),
  };
  if (type === "CUSTOM" && topic === null && typeof quantity === "number"
    && Number.isInteger(quantity) && quantity >= 1 && quantity <= 999) {
    return { ...content, type, quantity, topic };
  }
  const selected = topics.find(value => value === topic);
  if (type === "SUPPORT" && quantity === null && selected) return { ...content, type, quantity, topic: selected };
  return invalid();
}

async function parseRequest(request: Request): Promise<TicketInput | { page: number } | { code: string; key: string } | Response> {
  const params = new URL(request.url).searchParams;
  const key = request.headers.get("X-Tracking-Key");
  const invalid = () => json({ error: "Tham số không hợp lệ." }, 400);
  if (request.method === "POST") return params.size || key !== null ? invalid() : parseTicket(request);
  if (params.has("code") || params.has("key") || key !== null) {
    const code = params.get("code") ?? "";
    if (params.size !== 1 || !/^(YC|HT)-\d{4,10}$/.test(code) || !key || !uuid.test(key)) return missingTicket();
    return { code, key };
  }
  if (!params.size) return { page: 1 };
  const page = params.get("page") ?? "";
  if (params.size !== 1 || !/^[1-9]\d*$/.test(page) || !Number.isSafeInteger(Number(page))) return invalid();
  return { page: Number(page) };
}

export default async function handle(request: Request) {
  if (request.method !== "GET" && request.method !== "POST") {
    return json({ error: "Phương thức không được hỗ trợ." }, 405, { allow: "GET, POST" });
  }
  try {
    const access = await requireAccount(request, "tickets.own");
    if (access instanceof Response) return access;
    const input = await parseRequest(request);
    if (input instanceof Response) return withSessionCookie(input, access);
    const { db, close } = createDbClient();
    try {
      const userId = access.user.id;
      const result = await db.transaction(async tx => {
        // Khóa chủ trước khi kiểm tra lần gửi và hạn mức. Lượt đọc giữ cùng khóa chia sẻ đến cuối giao dịch.
        const [actor] = await tx.select({ id: users.id }).from(users).where(and(
          eq(users.id, userId), eq(users.roleCode, access.user.role),
          eq(users.authVersion, access.authVersion), eq(users.emailVerified, true),
        )).for("requestId" in input ? "update" : "share");
        if (!actor) return json({ error: "Vui lòng đăng nhập lại." }, 401);
        if ("requestId" in input) return createTicket(tx, userId, input);
        if ("code" in input) return readTicket(tx, userId, input.code, input.key);
        return json(await listTickets(tx, userId, input.page));
      });
      return result.status === 401 ? result : withSessionCookie(result, access);
    } finally {
      await close();
    }
  } catch {
    return json({ error: "Chưa thể xử lý yêu cầu. Vui lòng thử lại." }, 503);
  }
}
