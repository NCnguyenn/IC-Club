import { json } from "../../server/http";

const HEALTH_PAYLOAD = {
  status: "ok",
  service: "btec-ic-club",
};

export default async function handler(request: Request): Promise<Response> {
  if (request.method === "GET") {
    return json(HEALTH_PAYLOAD);
  }
  if (request.method === "HEAD") {
    return json(undefined);
  }
  return json({ error: "Phương thức không được hỗ trợ." }, 405, { allow: "GET, HEAD" });
}
