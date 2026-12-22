export function json(data: unknown, status = 200, headers?: HeadersInit): Response {
  const responseHeaders = new Headers(headers);
  responseHeaders.set("cache-control", "no-store");
  responseHeaders.set("content-type", "application/json; charset=utf-8");
  responseHeaders.set("referrer-policy", "same-origin");
  responseHeaders.set("x-content-type-options", "nosniff");

  return new Response(JSON.stringify(data), { status, headers: responseHeaders });
}

// Giới hạn theo byte thực nhận, kể cả khi máy khách không gửi Content-Length.
export async function readBody(request: Request, maxBytes: number) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (size + value.length > maxBytes) {
      // Dừng đọc mà không đóng luồng multipart giữa lúc Node đang cấp dữ liệu tệp.
      reader.releaseLock();
      return json({ error: "Dữ liệu gửi quá lớn." }, 413);
    }
    chunks.push(value);
    size += value.length;
  }
  return Buffer.concat(chunks, size);
}

export async function readJson(request: Request, maxBytes: number): Promise<unknown> {
  const bytes = await readBody(request, maxBytes);
  if (!bytes || bytes instanceof Response) return bytes;
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
}
