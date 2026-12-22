import { json } from "../../server/http";
import { handleTicket, invalid, textField, ticketCode, uuid } from "../../server/requests/handler";
import { createTicket, listTickets, missingTicket, readTicket } from "../../server/requests/ownership";
import { subjectLimit, topics, validContactEmail, validReference, type TicketInput } from "../../shared/requests";

export const config = { path: "/api/requests" };

function parseTicket(data: Record<string, unknown>): TicketInput | Response {
  if (Object.keys(data).length !== 9) return invalid();
  const { requestId, type, name, email, subject, description, reference, quantity, topic } = data;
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

function parseRequest(request: Request, data: Record<string, unknown>): TicketInput | { page: number } | { code: string; key: string } | Response {
  const params = new URL(request.url).searchParams;
  const key = request.headers.get("X-Tracking-Key");
  const invalid = () => json({ error: "Tham số không hợp lệ." }, 400);
  if (request.method === "POST") return params.size || key !== null ? invalid() : parseTicket(data);
  if (params.has("code") || params.has("key") || key !== null) {
    const code = params.get("code") ?? "";
    if (params.size !== 1 || !ticketCode.test(code) || !key || !uuid.test(key)) return missingTicket();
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
  return handleTicket(request, "tickets.own", data => parseRequest(request, data), async (tx, actor, input) => {
    if ("requestId" in input) return createTicket(tx, actor.id, input);
    if ("code" in input) return readTicket(tx, actor.id, input.code, input.key);
    return json(await listTickets(tx, actor.id, input.page));
  });
}
