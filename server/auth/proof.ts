import { createHmac, timingSafeEqual } from "node:crypto";

export function proofSecret() {
  const secret = process.env.AUTH_PROOF_SECRET;
  if (!secret || Buffer.byteLength(secret.trim()) < 32 ||
    [process.env.DATABASE_URL, process.env.DATABASE_URL_DIRECT, process.env.NEON_AUTH_BASE_URL].includes(secret)) {
    throw new Error("Thiếu khóa ký riêng cho phiên.");
  }
  return secret;
}

function signature(context: string, payload: string) {
  return createHmac("sha256", proofSecret()).update(context).update("\0").update(payload).digest("base64url");
}

export function seal(context: string, payload: object) {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return data + "." + signature(context, data);
}

export function unseal(context: string, signed: string): unknown {
  const parts = signed.split(".");
  if (parts.length !== 2 || signed.length > 4096) return null;
  const [data, mac] = parts;
  const expected = Buffer.from(signature(context, data));
  const supplied = Buffer.from(mac);
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return null;
  try {
    return JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}
