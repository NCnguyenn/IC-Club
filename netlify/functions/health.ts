const HEALTH_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

const HEALTH_PAYLOAD = JSON.stringify({
  status: "ok",
  service: "btec-ic-club",
});

export default async function handler(request: Request): Promise<Response> {
  if (request.method === "GET") {
    return new Response(HEALTH_PAYLOAD, { status: 200, headers: HEALTH_HEADERS });
  }
  if (request.method === "HEAD") {
    return new Response(null, { status: 200, headers: HEALTH_HEADERS });
  }
  return new Response(JSON.stringify({ error: "Phương thức không được hỗ trợ." }), {
    status: 405,
    headers: { ...HEALTH_HEADERS, allow: "GET, HEAD" },
  });
}
