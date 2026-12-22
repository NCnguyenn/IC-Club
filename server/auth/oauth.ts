import { randomBytes } from "node:crypto";
import { proofSecret, seal, unseal } from "./proof";
import { currentSession, finishLogin, neonAuth } from "./session";

const cookieName = "__Host-btec-oauth-challenge";
const lifetime = 300;
const middleware = { "x-neon-auth-middleware": "true" };
const pages = new Set([
  "/ve-clb", "/san-pham", "/thanh-tich", "/cua-hang",
  "/admin/tong-quan", "/admin/khach-hang", "/admin/san-pham", "/admin/don-hang", "/", "/index.html", "/tai-khoan", "/tai-khoan.html", "/yeu-cau",
  "/theo-doi-yeu-cau.html", "/san-pham.html", "/ho-tro-ky-thuat.html", "/dat-lam-rieng.html",
  "/dat-lam-rieng", "/ho-tro-ky-thuat", "/admin/phieu",
]);
const headers = { "cache-control": "no-store", "referrer-policy": "no-referrer", "x-content-type-options": "nosniff" };

type Transaction = {
  state: string;
  origin: string;
  expires: number;
  challenge: string;
  target: string;
};

function safeDestination(url: URL) {
  const target = url.searchParams.get("tiep");
  if (!target || !pages.has(target.split(/[?#]/, 1)[0]) || /[\\\p{Cc}]/u.test(target)) return "/";
  return new URL(target, url.origin).href.slice(url.origin.length);
}

function challengeCookie(proof = "") {
  return cookieName + "=" + proof + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=" + (proof ? lifetime : 0);
}

function redirect(location: string, proof?: string) {
  return new Response(null, { status: 303, headers: { ...headers, location, "set-cookie": challengeCookie(proof) } });
}

function failure(target = "/", staff = false) {
  const login = "/dang-nhap?loi=" + (staff ? "mat-khau" : "google");
  return redirect(target === "/" ? login : login + "&tiep=" + encodeURIComponent(target));
}

function sameSource(request: Request, url: URL) {
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (local && process.env.APP_ENV === "production") return false;
  if (url.protocol !== "https:" && !(local && url.protocol === "http:")) return false;
  const site = request.headers.get("sec-fetch-site");
  const origin = request.headers.get("origin");
  if (site && site !== "same-origin") return false;
  if (origin) return origin === url.origin;
  return site === "same-origin" || request.headers.get("referer")?.startsWith(url.origin + "/");
}

async function begin(request: Request, url: URL, target: string) {
  if (!sameSource(request, url) || await currentSession(request)) return new Response(null, { status: 403, headers });
  proofSecret();
  const state = randomBytes(32).toString("base64url");
  const callbackURL = url.origin + "/api/auth-google/callback?state=" + state;
  const response = await neonAuth(request).call("/sign-in/social", {
    provider: "google", callbackURL, errorCallbackURL: callbackURL, disableRedirect: true,
  }, undefined, middleware);
  if (!response.ok) return failure(target);
  const provider = new URL((await response.json()).url);
  // Neon từng dùng cả hai cách viết session_challenge và session_challange.
  const challenge = response.headers.getSetCookie().map(cookie => cookie.split(";")[0])
    .find(pair => /^__Secure-neon-auth\.session_chall[ea]nge=[\w%+.~=/()-]+$/.test(pair));
  // Neon có thể đặt cookie tại bước init trước khi chuyển trình duyệt sang Google.
  const base = process.env.NEON_AUTH_BASE_URL?.trim().replace(/\/$/, "");
  const neonInit = provider.origin + provider.pathname === base + "/sign-in/social/init"
    && provider.searchParams.size === 1 && !!provider.searchParams.get("token");
  if (!challenge || provider.protocol !== "https:" || provider.username || provider.password
    || (!neonInit && provider.host !== "accounts.google.com")) {
    return failure(target);
  }
  const transaction: Transaction = {
    state, origin: url.origin, expires: Date.now() + lifetime * 1000, challenge,
    target,
  };
  const signed = seal("oauth", transaction);
  // Ngăn trình duyệt chuyển tiếp phần # của URL ban đầu sang Google.
  provider.hash = "#";
  return signed.length <= 4000 ? redirect(provider.href, signed) : failure();
}

function readTransaction(request: Request, url: URL) {
  const cookies = request.headers.get("cookie")?.split(/;\s*/).filter(pair => pair.startsWith(cookieName + "="));
  if (cookies?.length !== 1) return null;
  const transaction = unseal("oauth", cookies[0].slice(cookieName.length + 1)) as Transaction | null;
  const query = url.searchParams;
  if (!transaction || transaction.origin !== url.origin || !(transaction.expires > Date.now())
    || query.getAll("state").length !== 1 || query.get("state") !== transaction.state) return null;
  return transaction;
}

async function exchange(request: Request, query: URLSearchParams, transaction: Transaction) {
  const { target, challenge } = transaction;
  const verifier = query.getAll("neon_auth_session_verifier");
  if (query.has("error") || verifier.length !== 1 || !verifier[0] || verifier[0].length > 1024 || /[\s\p{Cc}]/u.test(verifier[0])
    || await currentSession(request)) return failure(target);
  const upstream = await neonAuth(request).call("/get-session?neon_auth_session_verifier=" + encodeURIComponent(verifier[0]),
    undefined, undefined, { ...middleware, cookie: challenge });
  if (!upstream.ok) return failure(target);
  const login = await finishLogin(request, upstream, "google", { oauthExpiresAt: transaction.expires });
  if (!login.ok) return failure(target, login.status === 403);
  const response = redirect(target);
  for (const cookie of login.headers.getSetCookie()) response.headers.append("set-cookie", cookie);
  return response;
}

export async function googleLogin(request: Request) {
  const url = new URL(request.url);
  const callback = url.pathname === "/api/auth-google/callback";
  if (request.method !== "GET") {
    const response = new Response(null, { status: 405, headers: { ...headers, allow: "GET" } });
    if (callback) response.headers.set("set-cookie", challengeCookie());
    return response;
  }
  let target = "/";
  try {
    if (url.pathname === "/api/auth-google") {
      if (url.searchParams.has("accountType")) return new Response(null, { status: 400, headers });
      target = safeDestination(url);
      return await begin(request, url, target);
    }
    if (!callback) return new Response(null, { status: 404, headers });
    const transaction = readTransaction(request, url);
    if (!transaction) return failure();
    target = transaction.target;
    return await exchange(request, url.searchParams, transaction);
  } catch {
    return failure(target);
  }
}
