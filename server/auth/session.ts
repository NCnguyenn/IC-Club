import { eq } from "drizzle-orm";
import { createDbClient } from "../db/client";
import { users } from "../db/schema";
import { json } from "../http";

const localCookie = "__Host-btec-session";
const upstreamCookie = "__Secure-neon-auth.session_token";
const tokenPattern = /^[A-Za-z0-9%+._~=/()-]+$/;

export function sameOrigin(request: Request) {
  return request.headers.get("origin") === new URL(request.url).origin;
}

export function neonAuth(request: Request) {
  const base = process.env.NEON_AUTH_BASE_URL?.trim().replace(/\/$/, "");
  const verification = process.env.NEON_AUTH_REQUIRE_EMAIL_VERIFICATION;
  if (!base || !/^https:\/\/[a-z0-9-]+\.neonauth(?:\.c-\d+)?\.[a-z0-9-]+\.aws\.neon\.tech\/[\w-]+\/auth$/.test(base)
    || (verification !== "true" && verification !== "false")) {
    throw new Error("Cấu hình xác thực chưa hợp lệ.");
  }
  return {
    requireVerification: verification === "true",
    call(path: string, body?: object, token?: string) {
      const headers = new Headers({ origin: new URL(request.url).origin });
      if (body) headers.set("content-type", "application/json");
      if (token) headers.set("cookie", upstreamCookie + "=" + token);
      return fetch(base + path, {
        method: body ? "POST" : "GET", headers, body: JSON.stringify(body),
        redirect: "error", signal: AbortSignal.timeout(10000),
      });
    },
  };
}

export function sessionCookie(response?: Response) {
  const header = response?.headers.getSetCookie().find(value => value.startsWith(upstreamCookie + "="));
  const token = header?.split(";")[0].slice(upstreamCookie.length + 1) ?? "";
  if (response && !tokenPattern.test(token)) throw new Error("Thiếu cookie phiên.");
  return localCookie + "=" + token + "; Path=/; HttpOnly; Secure; SameSite=Lax" + (response ? "" : "; Max-Age=0");
}

function readToken(request: Request) {
  const cookies = request.headers.get("cookie")?.split(/;\s*/).filter(value => value.startsWith(localCookie + "="));
  const token = cookies?.length === 1 ? cookies[0].slice(localCookie.length + 1) : "";
  return tokenPattern.test(token) ? token : null;
}

export async function signOut(request: Request) {
  const token = readToken(request);
  if (token) {
    const response = await neonAuth(request).call("/sign-out", {}, token);
    const expired = response.status === 401 || response.status === 403;
    if (!expired && (!response.ok || (await response.json())?.success !== true)) {
      return json({ error: "Chưa thể đăng xuất. Vui lòng thử lại." }, 502);
    }
  }
  return json({ success: true }, 200, { "set-cookie": sessionCookie() });
}

async function profile(neonAuthId: string, fullName: string, email: string, emailVerified: boolean, createdAt?: Date) {
  const { db, close } = createDbClient();
  try {
    const columns = {
      id: users.id, fullName: users.fullName, email: users.email,
      emailVerified: users.emailVerified, role: users.roleCode,
    };
    const byIdentity = eq(users.neonAuthId, neonAuthId);
    const lookup = async () => (await db.select(columns).from(users).where(byIdentity))[0];
    let row = await lookup();
    if (!row) {
      const [created] = await db.insert(users).values({ neonAuthId, fullName, email, emailVerified, createdAt })
        .onConflictDoNothing({ target: users.neonAuthId }).returning(columns);
      row = created ?? await lookup();
    }
    if (row.email !== email || row.emailVerified !== emailVerified) {
      [row] = await db.update(users).set({ email, emailVerified, updatedAt: new Date() })
        .where(byIdentity).returning(columns);
    }
    return row;
  } finally {
    await close();
  }
}

export async function currentSession(request: Request) {
  const token = readToken(request);
  if (!token) return null;
  const auth = neonAuth(request);
  const response = await auth.call("/get-session", undefined, token);
  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) throw new Error("Không thể kiểm tra phiên.");
  const { user, session } = await response.json() ?? {};
  if (!user || !session || typeof user.id !== "string" || user.id !== session.userId
    || typeof user.name !== "string" || !user.name.trim()
    || typeof user.email !== "string" || !user.email.trim()
    || typeof user.emailVerified !== "boolean" || (auth.requireVerification && !user.emailVerified)
    || typeof session.expiresAt !== "string" || !(Date.parse(session.expiresAt) > Date.now())) return null;
  const registered = typeof user.createdAt === "string" ? Date.parse(user.createdAt) : NaN;
  const account = await profile(user.id, user.name, user.email.trim().toLowerCase(), user.emailVerified,
    Number.isFinite(registered) ? new Date(registered) : undefined);
  return account ? { user: account, expiresAt: session.expiresAt } : null;
}
