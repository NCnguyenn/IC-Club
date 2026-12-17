export function json(data: unknown, status = 200, headers?: HeadersInit): Response {
  const responseHeaders = new Headers(headers);
  responseHeaders.set("cache-control", "no-store");
  responseHeaders.set("content-type", "application/json; charset=utf-8");
  responseHeaders.set("referrer-policy", "same-origin");
  responseHeaders.set("x-content-type-options", "nosniff");

  return new Response(JSON.stringify(data), { status, headers: responseHeaders });
}
