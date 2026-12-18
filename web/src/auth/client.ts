export const customersPath = "/admin/khach-hang";
const allowedPages = new Set([
  customersPath,
  "/", "/index.html", "/tai-khoan", "/tai-khoan.html", "/yeu-cau",
  "/theo-doi-yeu-cau.html", "/san-pham.html", "/ho-tro-ky-thuat.html", "/dat-lam-rieng.html",
]);

export function safeDestination(target: string | null) {
  if (!target || !allowedPages.has(target.split(/[?#]/, 1)[0])) return "/";
  if (target.includes("\\") || /[\p{Cc}]/u.test(target)) return "/";
  return target;
}

function destination() {
  const { pathname, search, hash } = location;
  if (pathname !== "/dang-nhap" && pathname !== "/dang-nhap.html") {
    return safeDestination(pathname + search + hash);
  }
  const next = safeDestination(new URLSearchParams(search).get("tiep"));
  return hash ? next.split("#")[0] + hash : next;
}

export function googleUrl(accountType: AccountInfo["accountType"]) {
  const params = new URLSearchParams({ tiep: destination(), accountType });
  return "/api/auth-google?" + params;
}

// Giữ phần sau dấu # ở trình duyệt, kể cả khi người dùng tải lại trang đăng nhập.
export function showLogin(forgetDestination = false) {
  const target = new URL(forgetDestination ? "/" : destination(), location.origin);
  const path = target.pathname + target.search;
  const query = path === "/" ? "" : "?tiep=" + encodeURIComponent(path);
  history.replaceState(null, "", "/dang-nhap" + query + target.hash);
  document.title = "Đăng nhập · BTEC IC Club";
}

export function showAccount(role: AccountInfo["role"], denied: boolean) {
  const target = destination();
  const customers = target.split(/[?#]/, 1)[0] === customersPath;
  const blocked = customers && (role !== "ADMIN" || denied);
  history.replaceState(null, "", blocked ? "/tai-khoan" : target);
  document.title = (customers && !blocked ? "Danh sách khách hàng" : "Tài khoản") + " · BTEC IC Club";
  return blocked ? "blocked" : customers ? "customers" : "account";
}

export type AccountInfo = {
  id: string;
  fullName: string;
  email: string;
  role: "CUSTOMER" | "ADMIN" | "SUB_ADMIN";
  emailVerified: boolean;
  accountType: "MEMBER" | "CUSTOMER";
  major: string | null;
  studentId: string | null;
};

export type Credentials =
  | { action: "verify-otp"; email: string; otp: string; accountType: AccountInfo["accountType"] }
  | { action: "staff-login"; email: string; password: string };

export type MemberChanges = { fullName: string; major: string; studentId: string } | { skip: true };
type ApiPath = "/api/auth" | "/api/auth-otp-send" | "/api/me";

function request(path: ApiPath | `/api/admin-customers?${string}`, signal: AbortSignal, options?: RequestInit) {
  return fetch(path, {
    ...options,
    credentials: "same-origin",
    redirect: "error",
    cache: "no-store",
    referrerPolicy: "strict-origin",
    signal: AbortSignal.any([signal, AbortSignal.timeout(20000)]),
  });
}

export async function fetchCustomers(page: number, signal: AbortSignal, etag: string | null) {
  const response = await request(`/api/admin-customers?page=${page}&pageSize=10`, signal, {
    headers: etag ? { "If-None-Match": etag } : {},
  });
  if (response.status === 401 || response.status === 403) return null;
  if (response.status === 304 && etag) return "unchanged";
  if (!response.ok) throw new Error();
  return { data: await response.json(), etag: response.headers.get("ETag") };
}

export async function api(path: ApiPath, signal: AbortSignal, options?: RequestInit) {
  const response = await request(path, signal, options);
  if (response.status === 429) throw new Error("Bạn đã thử quá nhiều lần. Hãy chờ một phút rồi thử lại.");
  if (path === "/api/me" && (response.status === 401 || response.status === 403)) return null;
  if (path === "/api/auth" && (response.status === 401 || response.status === 403)
    && typeof options?.body === "string" && JSON.parse(options.body).otp) {
    const error = new Error("Mã không đúng hoặc đã hết hạn.");
    error.name = "OtpError";
    throw error;
  }
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Chưa thể thực hiện yêu cầu. Vui lòng thử lại.");
  if (path === "/api/me" && !options) return { ...data, profileTag: response.headers.get("etag") };
  return data;
}
