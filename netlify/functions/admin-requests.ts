import { json } from "../../server/http";
import { handleTicket, invalid, ticketCode } from "../../server/requests/handler";
import { listAdminTickets, type Filters } from "../../server/requests/ownership";
import { changeTicket, type TicketChange } from "../../server/requests/thread";
import { ticketStatuses } from "../../shared/requests";

export const config = { path: "/api/admin-requests" };

function filters(params: URLSearchParams): Filters | Response {
  const page = params.get("page") ?? "1";
  const type = params.get("type");
  const status = params.get("status") === "WAITING" ? "WAITING" : ticketStatuses.find(value => value === params.get("status")) ?? null;
  if (params.size !== Number(params.has("page")) + Number(type !== null) + Number(status !== null)
    || !/^[1-9]\d*$/.test(page) || !Number.isSafeInteger(Number(page))
    || (type !== null && type !== "CUSTOM" && type !== "SUPPORT")) return invalid();
  return { page: Number(page), type, status };
}

export default async function handle(request: Request) {
  const { method } = request;
  if (method !== "GET" && method !== "PATCH" && method !== "DELETE") {
    return json({ error: "Phương thức không được hỗ trợ." }, 405, { allow: "GET, PATCH, DELETE" });
  }
  const params = new URL(request.url).searchParams;
  return handleTicket(request, method === "DELETE" ? "tickets.delete" : "tickets.handle", (data): Filters | TicketChange | Response => {
    if (method === "GET") return filters(params);
    const { code, version, status } = data;
    if (params.size || typeof code !== "string" || !ticketCode.test(code)
      || typeof version !== "number" || !Number.isInteger(version) || version < 1 || version > 2147483647) return invalid();
    if (method === "DELETE") return Object.keys(data).length === 2 ? { code, version, status: "DELETE" } : invalid();
    if (Object.keys(data).length !== 3 || (status !== "IN_PROGRESS" && status !== "COMPLETED")) return invalid();
    return { code, version, status };
  }, async (tx, _actor, input) => {
    if ("page" in input) return json(await listAdminTickets(tx, input));
    return changeTicket(tx, input);
  });
}
