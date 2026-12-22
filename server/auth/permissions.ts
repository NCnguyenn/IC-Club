import { json } from "../http";
import { currentSession, withSessionCookie } from "./session";

// Mục 4.2. Quyền "own" vẫn đòi hỏi truy vấn giới hạn theo người sở hữu.
// Các quyền P1/P2 chỉ mô tả ma trận, không tự mở thêm API.
const personal = [
  "profile.own", "session.logout", "content.read", "favorites.own", "cart.own",
  "orders.own", "pdf.own", "tickets.own", "messages.own", "attachments.own",
];
const operations = [
  "orders.read", "orders.status", "products.manage", "productImages.manage", "tickets.handle",
  "messages.reply", "notifications.own", "admin.refresh", "dashboard.operations",
  "quotes.draft", "attachments.handle", "inventory.manage",
];
const management = [
  "tickets.delete", "customers.list", "deputy.change", "dashboard.all", "categories.manage",
  "members.manage", "achievements.manage", "settings.manage", "audit.read",
  "assignments.manage", "reports.export",
];
const matrix = new Map([
  ["GUEST", new Set(["auth.enter", "auth.recover"])],
  ["CUSTOMER", new Set([...personal, "quotes.own", "inventory.read", "preorders.own"])],
  ["SUB_ADMIN", new Set([...personal, ...operations, "assignments.assigned"])],
  ["ADMIN", new Set([...personal, ...operations, ...management])],
]);

export function can(role: string, permission: string) {
  return matrix.get(role)?.has(permission) ?? false;
}

export async function requirePermission(request: Request, permission: string) {
  const session = await currentSession(request);
  if (!session) return json({ error: "Vui lòng đăng nhập lại." }, 401);
  if (!can(session.user.role, permission)) {
    return withSessionCookie(json({ error: "Bạn không có quyền thực hiện thao tác này." }, 403), session);
  }
  return session;
}

export type TicketPermission = "tickets.own" | "tickets.handle" | "tickets.delete" | "messages.own" | "messages.reply";

// Đối chiếu tab cũ sau khi đã xác thực. Truy vấn chỉ lấy ID từ phiên.
export async function requireAccount(request: Request,
  permission: "favorites.own" | "cart.own" | "orders.own" | "orders.read" | "orders.status" | "admin.refresh" | "dashboard.operations" | TicketPermission) {
  const access = await requirePermission(request, permission);
  if (access instanceof Response) return access;
  if (request.headers.get("X-Account-Id") !== access.user.id) {
    return json({ error: "Tài khoản đã thay đổi. Vui lòng tải lại trang." }, 403);
  }
  return access;
}
