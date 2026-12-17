const allowedPages = new Set([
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
  return hash && next !== "/" ? next.split("#")[0] + hash : next;
}

// Giữ phần sau dấu # ở trình duyệt, kể cả khi người dùng tải lại trang đăng nhập.
export function showLogin(forgetDestination = false) {
  const target = new URL(forgetDestination ? "/" : destination(), location.origin);
  const path = target.pathname + target.search;
  const query = path === "/" ? "" : "?tiep=" + encodeURIComponent(path);
  history.replaceState(null, "", "/dang-nhap" + query + target.hash);
  document.title = "Đăng nhập · BTEC IC Club";
}

export function showAccount() {
  history.replaceState(null, "", destination());
  document.title = "Tài khoản · BTEC IC Club";
}

export type AccountInfo = {
  id: string;
  fullName: string;
  email: string;
  role: "CUSTOMER" | "ADMIN" | "SUB_ADMIN";
  emailVerified: boolean;
};

export type Credentials = {
  action: "login" | "register";
  email: string;
  password: string;
  name?: string;
};

export async function api(path: "/api/auth" | "/api/me", signal: AbortSignal, options?: RequestInit) {
  const response = await fetch(path, {
    ...options,
    credentials: "same-origin",
    redirect: "error",
    cache: "no-store",
    referrerPolicy: "strict-origin",
    signal: AbortSignal.any([signal, AbortSignal.timeout(20000)]),
  });
  if (response.status === 429) throw new Error("Bạn đã thử quá nhiều lần. Hãy chờ một phút rồi thử lại.");
  if (response.status === 401 && !options) return null;
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Chưa thể thực hiện yêu cầu. Vui lòng thử lại.");
  return data;
}
