import { and, eq, sql } from "drizzle-orm";
import { createDbClient } from "../db/client";
import { users } from "../db/schema";
import { json } from "../http";
import { seal, unseal } from "./proof";

const localCookie = "__Host-btec-session";
const upstreamCookie = "__Secure-neon-auth.session_token";
const tokenPattern = /^[A-Za-z0-9%+._~=/()-]+$/;
const staffLifetime = 60 * 60 * 1000;

type Proof = {
  token: string;
  uid: string;
  method: "password" | "google" | "otp";
  version: number;
  exp: number;
};

export function sameOrigin(request: Request) {
  return request.headers.get("origin") === new URL(request.url).origin;
}

export function neonAuth(request: Request) {
  const base = process.env.NEON_AUTH_BASE_URL?.trim().replace(/\/$/, "");
  if (!base || !/^https:\/\/[a-z0-9-]+\.neonauth(?:\.c-\d+)?\.[a-z0-9-]+\.aws\.neon\.tech\/[\w-]+\/auth$/.test(base)) {
    throw new Error("Cấu hình xác thực chưa hợp lệ.");
  }
  return {
    call(path: string, body?: object, token?: string, extraHeaders?: Record<string, string>) {
      const headers = new Headers(extraHeaders);
      headers.set("origin", new URL(request.url).origin);
      if (body) headers.set("content-type", "application/json");
      if (token) headers.set("cookie", upstreamCookie + "=" + token);
      return fetch(base + path, {
        method: body ? "POST" : "GET", headers, body: JSON.stringify(body),
        redirect: "error", signal: AbortSignal.timeout(10000),
      });
    },
  };
}

function upstreamToken(response: Response) {
  const header = response.headers.getSetCookie().find(value => value.startsWith(upstreamCookie + "="));
  if (!header) return undefined;
  const token = header.split(";")[0].slice(upstreamCookie.length + 1);
  if (!tokenPattern.test(token)) throw new Error("Thiếu cookie phiên.");
  return token;
}

export function sessionCookie(proof?: Proof) {
  const value = proof ? seal("session", proof) : "";
  if (value.length > 3800) throw new Error("Cookie quá dài.");
  const cookie = localCookie + "=" + value + "; Path=/; HttpOnly; Secure; SameSite=Lax";
  if (!proof) return cookie + "; Max-Age=0";
  if (proof.method === "password") return cookie;
  return cookie + "; Max-Age=" + Math.max(0, Math.floor((proof.exp - Date.now()) / 1000));
}

function readProof(request: Request, forLogout = false) {
  const raw = request.headers.get("cookie")?.split(/;\s*/).filter(v => v.startsWith(localCookie + "="));
  if (raw?.length !== 1) return null;
  const proof = unseal("session", raw[0].slice(localCookie.length + 1)) as Proof | null;
  if (!proof || !tokenPattern.test(proof.token) || !proof.uid || !Number.isInteger(proof.version)
    || !["password", "otp", "google"].includes(proof.method) || (!forLogout && !(proof.exp > Date.now()))) return null;
  return proof;
}

async function revoke(request: Request, token: string) {
  const response = await neonAuth(request).call("/sign-out", {}, token);
  return response.status === 401 || response.status === 403 || (response.ok && (await response.json())?.success === true);
}

export async function signOut(request: Request) {
  const proof = readProof(request, true);
  if (proof && !await revoke(request, proof.token)) {
    return json({ error: "Chưa thể đăng xuất. Vui lòng thử lại." }, 502);
  }
  return json({ success: true }, 200, { "set-cookie": sessionCookie() });
}

const columns = {
  id: users.id, fullName: users.fullName, email: users.email, role: users.roleCode,
  emailVerified: users.emailVerified, authVersion: users.authVersion,
};

function matches(role: string, method: Proof["method"]) {
  return method === "password" ? role === "ADMIN" || role === "SUB_ADMIN" : role === "CUSTOMER";
}

async function identity(request: Request, token: string) {
  const response = await neonAuth(request).call("/get-session", undefined, token);
  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) throw new Error("Không thể kiểm tra phiên.");
  const { user, session } = await response.json() ?? {};
  if (!user || !session || typeof user.id !== "string" || user.id !== session.userId ||
    typeof user.email !== "string" || !user.email.trim() || user.emailVerified !== true ||
    typeof session.expiresAt !== "string" || !(Date.parse(session.expiresAt) > Date.now())) return null;
  const created = typeof user.createdAt === "string" ? Date.parse(user.createdAt) : NaN;
  return {
    uid: user.id as string, email: user.email.trim().toLowerCase() as string,
    fullName: typeof user.name === "string" && user.name.trim() ? user.name.trim() as string : "Khách hàng",
    createdAt: Number.isFinite(created) ? new Date(created) : undefined,
    exp: Date.parse(session.expiresAt), token: upstreamToken(response) ?? token,
  };
}

type Identity = NonNullable<Awaited<ReturnType<typeof identity>>>;

// Chỉ tạo hồ sơ từ lần xác thực mới, không tạo lại từ cookie cũ.
async function loginProfile(person: Identity, method: Proof["method"]) {
  const { db, close } = createDbClient();
  try {
    const condition = eq(users.neonAuthId, person.uid);
    const matches = await db.select({ uid: users.neonAuthId }).from(users)
      .where(sql`lower(btrim(${users.email})) = ${person.email}`).limit(2);
    if (matches.length > 1 || matches.some(row => row.uid !== person.uid)) return null;
    const lookup = async () => (await db.select(columns).from(users).where(condition))[0];
    let row = await lookup();
    if (!row && method !== "password") {
      const [inserted] = await db.insert(users).values({
        neonAuthId: person.uid, fullName: person.fullName, email: person.email,
        emailVerified: true, createdAt: person.createdAt,
      }).onConflictDoNothing().returning(columns);
      row = inserted ?? await lookup();
    }
    if (!row || row.email.trim().toLowerCase() !== person.email) return null;
    if (row.role === "CUSTOMER" && method !== "password" && (!row.emailVerified || row.email !== person.email)) {
      [row] = await db.update(users).set({ email: person.email, emailVerified: true, updatedAt: new Date() })
        .where(and(condition, eq(users.roleCode, "CUSTOMER"), eq(users.authVersion, row.authVersion))).returning(columns);
    }
    return row ?? null;
  } finally {
    await close();
  }
}

export async function finishLogin(request: Request, upstream: Response, method: Proof["method"],
  checks?: { email: string; uid?: string; version?: number } | { oauthExpiresAt: number }) {
  let token = upstreamToken(upstream);
  if (!token) return json({ error: "Không thể xác nhận phiên." }, 502);
  const expected = checks && "email" in checks ? checks : undefined;
  const deadline = checks && "oauthExpiresAt" in checks ? checks.oauthExpiresAt : Infinity;
  async function issue(original: string) {
    if (Date.now() >= deadline) return json({ error: "Giao dịch đã hết hạn." }, 401);
    const person = await identity(request, original);
    if (!person || (expected && (person.email !== expected.email || (expected.uid && person.uid !== expected.uid)))) {
      return json({ error: "Không thể xác nhận danh tính." }, 401);
    }
    token = person.token;
    if (Date.now() >= deadline) return json({ error: "Giao dịch đã hết hạn." }, 401);
    const row = await loginProfile(person, method);
    if (!row || !row.emailVerified || Date.now() >= Math.min(person.exp, deadline)) {
      return json({ error: "Không thể xác nhận hồ sơ." }, 401);
    }
    if (!matches(row.role, method) || (expected?.version !== undefined && row.authVersion !== expected.version)) {
      return json({ error: "Phương thức đăng nhập không phù hợp." }, 403);
    }
    const cookie = sessionCookie({
      token, uid: person.uid, method, version: row.authVersion,
      exp: method === "password" ? Math.min(person.exp, Date.now() + staffLifetime) : person.exp,
    });
    return json({ success: true }, 200, { "set-cookie": cookie });
  }
  const result = await issue(token).catch(() => json({ error: "Không thể cấp phiên." }, 503));
  if (!result.ok && !await revoke(request, token)) throw new Error("Chưa thu hồi được phiên.");
  return result;
}

async function readProfile(uid: string) {
  const { db, close } = createDbClient("read");
  try {
    const [row] = await db.select(columns).from(users).where(eq(users.neonAuthId, uid));
    return row;
  } finally {
    await close();
  }
}

export async function currentSession(request: Request) {
  const proof = readProof(request);
  if (!proof) return null;
  const url = new URL(request.url);
  const measured = request.method === "GET" && (url.pathname === "/api/me" || url.pathname === "/api/club");
  const start = performance.now();
  let authMs = 0, profileMs = 0;
  const verify = identity(request, proof.token).then(person => {
    authMs = Math.round(performance.now() - start);
    return person;
  });
  async function lookup(uid: string) {
    const before = performance.now();
    const row = await readProfile(uid);
    profileMs = Math.round(performance.now() - before);
    return row;
  }

  // Chỉ đọc sớm theo ID đã ký của khách. Phiên quản trị và thao tác ghi luôn xác thực trước.
  const [person, row] = await Promise.all([
    verify,
    measured && proof.method !== "password" ? lookup(proof.uid)
      : verify.then(person => person?.uid === proof.uid ? lookup(proof.uid) : null),
  ]);
  if (!person || proof.uid !== person.uid || !row || row.email.trim().toLowerCase() !== person.email
    || !row.emailVerified || row.authVersion !== proof.version || !matches(row.role, proof.method)) return null;
  const { authVersion, ...user } = row;
  const exp = proof.method === "password" ? Math.min(proof.exp, person.exp) : person.exp;
  // Một lần đọc chậm không được kéo phiên qua hạn bằng chứng ban đầu.
  if (Date.now() >= Math.min(proof.exp, exp)) return null;
  const refreshCookie = exp !== proof.exp || person.token !== proof.token
    ? sessionCookie({ uid: person.uid, version: authVersion, method: proof.method, token: person.token, exp }) : undefined;
  const timing = measured && url.origin === "https://deploy-preview-1--btec-ic-club.netlify.app"
    ? `auth;dur=${authMs}, profile;dur=${profileMs}` : undefined;
  return { user, authVersion, expiresAt: new Date(exp).toISOString(), refreshCookie, timing };
}

export function withSessionCookie(response: Response, session: { refreshCookie?: string; timing?: string }) {
  if (session.timing && response.ok) response.headers.set("Server-Timing", session.timing);
  if (session.refreshCookie) response.headers.append("set-cookie", session.refreshCookie);
  return response;
}
