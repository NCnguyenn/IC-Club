import type { AdminCatalogPage, AdminProduct, CatalogPage, ProductInfo } from "../../../shared/catalog";
import type { CartLine } from "../../../shared/shopping";
import type { AdminTicketPage, ThreadData, Ticket, TicketInput, TicketPage, TicketStatus } from "../../../shared/requests";
import type { AdminOrderPage, Order, OrderIssue, OrderRequest, OrderStatus } from "../../../shared/orders";
import type { AdminChanges } from "../../../shared/changes";
import type { AdminOverview } from "../../../shared/overview";

export const dashboardPath = "/admin/tong-quan";
export const customersPath = "/admin/khach-hang";
export const adminProductsPath = "/admin/san-pham";
export const adminOrdersPath = "/admin/don-hang";
export const adminRequestsPath = "/admin/phieu";
export function canManageShop(role: AccountInfo["role"]) {
  return role === "ADMIN" || role === "SUB_ADMIN";
}
const clubPages = new Map<string, "home" | "about" | "products" | "achievements" | "shop" | "custom" | "support" | "tickets">([
  ["/dat-lam-rieng", "custom"], ["/dat-lam-rieng.html", "custom"],
  ["/ho-tro-ky-thuat", "support"], ["/ho-tro-ky-thuat.html", "support"],
  ["/yeu-cau", "tickets"], ["/theo-doi-yeu-cau.html", "tickets"],
  ["/cua-hang", "shop"],
  ["/", "home"], ["/index.html", "home"], ["/ve-clb", "about"],
  ["/san-pham", "products"], ["/thanh-tich", "achievements"],
]);
export function contentPage(path: string) {
  const page = clubPages.get(path);
  return page === "home" || page === "about" || page === "products" || page === "achievements" ? page : undefined;
}

const titles = {
  custom: "Đặt làm riêng", support: "Hỗ trợ kỹ thuật", tickets: "Yêu cầu của tôi",
  home: "Trang chủ", about: "Về CLB", products: "Sản phẩm", achievements: "Thành tích",
  account: "Tài khoản", blocked: "Tài khoản", customers: "Danh sách khách hàng", shop: "Cửa hàng",
  adminProducts: "Quản lý sản phẩm", adminOrders: "Quản lý đơn hàng",
  adminRequests: "Quản lý phiếu", dashboard: "Tổng quan",
};
const allowedPages = new Set([
  ...clubPages.keys(),
  dashboardPath, customersPath, adminProductsPath, adminOrdersPath, adminRequestsPath,
  "/tai-khoan", "/tai-khoan.html", "/san-pham.html",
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

export function googleUrl() {
  const params = new URLSearchParams({ tiep: destination() });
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
  const path = target.split(/[?#]/, 1)[0];
  const customers = path === customersPath;
  const products = path === adminProductsPath;
  const orders = path === adminOrdersPath;
  const tickets = path === adminRequestsPath;
  const dashboard = path === dashboardPath;
  const blocked = denied || (customers && role !== "ADMIN") || ((products || orders || tickets || dashboard) && !canManageShop(role));
  history.replaceState(null, "", blocked ? "/tai-khoan" : target);
  const page = blocked ? "blocked" : customers ? "customers" : products ? "adminProducts"
    : orders ? "adminOrders" : tickets ? "adminRequests" : dashboard ? "dashboard" : clubPages.get(path) ?? "account";
  document.title = titles[page] + " · BTEC IC Club";
  return page;
}

export type AccountInfo = {
  id: string;
  fullName: string;
  email: string;
  role: "CUSTOMER" | "ADMIN" | "SUB_ADMIN";
  emailVerified: boolean;
};

export type Credentials =
  | { action: "verify-otp"; email: string; otp: string }
  | { action: "staff-login"; email: string; password: string };

type ApiPath = "/api/auth" | "/api/auth-otp-send" | "/api/me" | "/api/club";

type CatalogPath = "/api/products" | "/api/admin-products";
type RecordPath = "/api/admin-overview" | "/api/orders" | "/api/admin-orders" | "/api/requests" | "/api/messages" | "/api/admin-requests" | "/api/admin-changes";
function request(path: ApiPath | "/api/cart" | "/api/favorites" | RecordPath | `${RecordPath}?${string}` | "/api/admin-products" | `/api/admin-customers?${string}` | `${CatalogPath}?${string}`,
  signal: AbortSignal, options?: RequestInit) {
  return fetch(path, {
    ...options,
    credentials: "same-origin",
    redirect: "error",
    cache: "no-store",
    referrerPolicy: "strict-origin",
    signal: AbortSignal.any([signal, AbortSignal.timeout(20000)]),
  });
}

async function catalog<T>(params: URLSearchParams, signal: AbortSignal, path: CatalogPath = "/api/products", account?: string): Promise<T | null> {
  const response = await request(`${path}?${params}`, signal, account ? { headers: { "X-Account-Id": account } } : undefined);
  if (response.status === 401 || response.status === 403) return null;
  if (response.status === 404) throw new DOMException("Không tìm thấy sản phẩm.", "NotFoundError");
  if (!response.ok) throw new Error();
  return response.json();
}

export function fetchProducts(params: URLSearchParams, signal: AbortSignal, account?: string) {
  return catalog<CatalogPage>(params, signal, "/api/products", account);
}

export type CartAction =
  | { method: "POST"; productId: string; quantity: number }
  | { method: "PUT"; productId: string; quantity: number; expectedQuantity: number }
  | { method: "DELETE"; productId: string; expectedQuantity: number };
type Shopping = {
  "/api/cart": { items: CartLine[] };
  "/api/favorites": { ids: string[] };
};

export async function shopping<K extends keyof Shopping>(path: K, account: string, signal: AbortSignal,
  action?: CartAction | { method: "PUT" | "DELETE"; productId: string }): Promise<Shopping[K] | null> {
  const { method, ...body } = action ?? { method: "GET" };
  const response = await request(path, signal, {
    method, headers: { "X-Account-Id": account, "Content-Type": "application/json" },
    body: action ? JSON.stringify(body) : undefined,
  });
  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) {
    if ([400, 404, 409].includes(response.status)) throw new Error((await response.json()).error);
    throw new Error();
  }
  return response.json();
}

export async function placeOrder(account: string, body: OrderRequest, signal: AbortSignal):
Promise<{ order: Order } | OrderIssue | null> {
  const response = await request("/api/orders", signal, {
    method: "POST", headers: { "X-Account-Id": account, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (response.status === 401 || response.status === 403) return null;
  if (response.status === 429) return { error: "Bạn đặt đơn quá nhanh. Hãy thử lại sau một phút." };
  if (!response.ok && ![400, 409, 413, 422].includes(response.status)) throw new Error();
  const result = await response.json();
  if (response.ok ? !result?.order?.code : !result?.error) throw new Error();
  return result;
}

export async function readOrder(account: string, code: string, signal: AbortSignal): Promise<Order | null> {
  const response = await request(`/api/orders?code=${encodeURIComponent(code)}`, signal, {
    headers: { "X-Account-Id": account },
  });
  if ([401, 403, 404].includes(response.status)) return null;
  if (!response.ok) throw new Error();
  const { order } = await response.json();
  if (order?.code !== code) throw new Error();
  return order;
}

export async function adminOverview(account: string, signal: AbortSignal): Promise<AdminOverview | null> {
  const response = await request("/api/admin-overview", signal, { headers: { "X-Account-Id": account } });
  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) throw new Error();
  return response.json();
}

export async function adminChanges(account: string, after: number, signal: AbortSignal): Promise<AdminChanges | null> {
  const response = await request(`/api/admin-changes?after=${after}`, signal, { headers: { "X-Account-Id": account } });
  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) throw new Error();
  return response.json();
}

export type OrderFilter = { q: string; status: OrderStatus | ""; page: number };
export async function listOrders(account: string, filter: OrderFilter, signal: AbortSignal): Promise<AdminOrderPage | null> {
  // Tìm theo liên hệ trong nội dung yêu cầu, tránh đưa thông tin khách vào URL.
  const response = await request("/api/admin-orders", signal, {
    method: "POST", headers: { "X-Account-Id": account, "Content-Type": "application/json" },
    body: JSON.stringify({ q: filter.q.trim(), status: filter.status, page: filter.page }),
  });
  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) throw new Error();
  return response.json();
}

export async function adminOrder(account: string, code: string, signal: AbortSignal,
  change?: { expectedStatus: OrderStatus; status: OrderStatus }): Promise<Order | "conflict" | null> {
  const response = await request(change ? "/api/admin-orders" : `/api/admin-orders?code=${encodeURIComponent(code)}`, signal, {
    method: change ? "PATCH" : "GET",
    headers: { "X-Account-Id": account, "Content-Type": "application/json" },
    body: change ? JSON.stringify({ code, ...change }) : undefined,
  });
  if (response.status === 401 || response.status === 403) return null;
  if (response.status === 409 && change) return "conflict";
  if (!response.ok) throw new Error();
  const { order } = await response.json();
  if (order?.code !== code) throw new Error();
  return order;
}

export function fetchProduct(id: string, signal: AbortSignal) {
  return catalog<ProductInfo>(new URLSearchParams({ id }), signal);
}

export function fetchAdminProducts(params: URLSearchParams, signal: AbortSignal) {
  return catalog<AdminCatalogPage>(params, signal, "/api/admin-products");
}

export function fetchAdminProduct(id: string, signal: AbortSignal) {
  return catalog<AdminProduct>(new URLSearchParams({ id }), signal, "/api/admin-products");
}

export async function saveProduct(body: FormData, signal: AbortSignal) {
  const response = await request("/api/admin-products", signal, { method: body.has("id") ? "PATCH" : "POST", body });
  if (response.status === 401 || response.status === 403) return null;
  if (response.status === 409) return "conflict";
  if (response.status === 400 || response.status === 413 || response.status === 422) {
    const { error, field } = await response.json();
    if (typeof error === "string" && typeof field === "string") return { field, error };
  }
  if (!response.ok) throw new Error();
  return "saved";
}

export async function listTickets({ id, page }: { id: string; page: number }, signal: AbortSignal): Promise<TicketPage | null> {
  const result = await request(`/api/requests?page=${page}`, signal, { headers: { "X-Account-Id": id } });
  if (result.status === 401 || result.status === 403) return null;
  if (!result.ok) throw new Error();
  return result.json();
}

export type TicketFilter = { id: string; type: string; status: string; page: number };
export async function adminTickets({ id, page, type, status }: TicketFilter, signal: AbortSignal): Promise<AdminTicketPage | null> {
  const query = new URLSearchParams({ page: String(page) });
  if (type) query.set("type", type);
  if (status) query.set("status", status);
  const result = await request(`/api/admin-requests?${query}`, signal, { headers: { "X-Account-Id": id } });
  if (result.status === 401 || result.status === 403) return null;
  if (!result.ok) throw new Error();
  return result.json();
}

export type ThreadAccess = { id: string; code: string } & ({ admin: true } | { admin: false; tracking: string });
export type ThreadAction =
  | { type: "read"; before?: number }
  | { type: "send"; message: { requestId: string; body: string } }
  | { type: "status"; version: number; status: TicketStatus }
  | { type: "delete"; version: number };

export async function threadRequest(access: ThreadAccess, action: ThreadAction, signal: AbortSignal):
Promise<ThreadData | "missing" | { error: string; conflict: boolean } | null> {
  const { code, id } = access;
  if (!/^(YC|HT)-\d{4,10}$/.test(code)) return "missing";
  const headers = new Headers({ "X-Account-Id": id });
  const query = new URLSearchParams({ code });
  if (access.admin) query.set("admin", "1");
  else {
    if (!/^[\da-f-]{36}$/i.test(access.tracking)) return "missing";
    headers.set("X-Tracking-Key", access.tracking);
  }
  const edit = action.type === "status" || action.type === "delete";
  if (action.type === "read" && action.before) query.set("before", String(action.before));
  if (action.type !== "read") headers.set("Content-Type", "application/json");
  const result = await request(edit ? "/api/admin-requests" : `/api/messages?${query}`, signal, {
    headers,
    method: action.type === "read" ? "GET" : action.type === "send" ? "POST" : action.type === "delete" ? "DELETE" : "PATCH",
    body: edit ? JSON.stringify({ code, version: action.version, status: action.type === "status" ? action.status : undefined })
      : action.type === "send" ? JSON.stringify(action.message) : undefined,
  });
  if (result.status === 401 || result.status === 403) return null;
  if (result.status === 404 || (result.status === 400 && action.type === "read")) return "missing";
  if ([400, 409, 413, 422, 429].includes(result.status)) {
    return { error: (await result.json()).error, conflict: result.status === 409 };
  }
  if (!result.ok) throw new Error();
  const data = await result.json();
  if (action.type === "delete" && data.ok === true) return "missing";
  if (data.ticket?.code !== code || !Array.isArray(data.messages)) throw new Error();
  return data;
}

export async function submitTicket(id: string, input: TicketInput, signal: AbortSignal):
Promise<Ticket | { error: string } | null> {
  const result = await request("/api/requests", signal, {
    method: "POST", headers: { "Content-Type": "application/json", "X-Account-Id": id },
    body: JSON.stringify(input),
  });
  if (result.status === 401 || result.status === 403) return null;
  if ([400, 409, 413, 422, 429].includes(result.status)) return result.json();
  if (!result.ok) throw new Error();
  return (await result.json()).ticket;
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
  if ((path === "/api/me" || path === "/api/club") && (response.status === 401 || response.status === 403)) return null;
  if (path === "/api/auth" && (response.status === 401 || response.status === 403)
    && typeof options?.body === "string" && JSON.parse(options.body).otp) {
    const error = new Error("Mã không đúng hoặc đã hết hạn.");
    error.name = "OtpError";
    throw error;
  }
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Chưa thể thực hiện yêu cầu. Vui lòng thử lại.");
  return data;
}
