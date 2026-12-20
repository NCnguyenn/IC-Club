import { json } from "../../server/http";
import { handleTicket, invalid, textField, ticketCode, uuid } from "../../server/requests/handler";
import { missingTicket } from "../../server/requests/ownership";
import { thread, type ThreadInput } from "../../server/requests/thread";

export const config = { path: "/api/messages" };

export default async function handle(request: Request) {
  if (request.method !== "GET" && request.method !== "POST") {
    return json({ error: "Phương thức không được hỗ trợ." }, 405, { allow: "GET, POST" });
  }
  const params = new URL(request.url).searchParams;
  const admin = params.get("admin") === "1";
  return handleTicket(request, admin ? "messages.reply" : "messages.own", (data): ThreadInput | Response => {
    const code = params.get("code") ?? "";
    const key = request.headers.get("X-Tracking-Key");
    const before = params.get("before");
    if (!ticketCode.test(code) || params.size !== 1 + Number(admin) + Number(before !== null)) return missingTicket();
    let scope: ThreadInput["scope"];
    if (admin) {
      if (key !== null) return missingTicket();
      scope = "admin";
    } else {
      if (!key || !uuid.test(key)) return missingTicket();
      scope = { key };
    }
    if (before !== null) {
      if (request.method !== "GET" || !/^[1-9]\d*$/.test(before) || Number(before) > 2147483647) return invalid();
      return { code, scope, before: Number(before) };
    }
    if (request.method === "GET") return { code, scope };
    const { requestId, body } = data;
    if (Object.keys(data).length !== 2 || typeof requestId !== "string" || !uuid.test(requestId)
      || !textField(body, 1600, true)) return invalid();
    return { code, scope, message: { requestId: requestId.toLowerCase(), body: body.trim().replaceAll("\r\n", "\n") } };
  }, thread);
}
