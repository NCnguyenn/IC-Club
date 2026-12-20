import { createHash } from "node:crypto";
import { and, count, eq, gt, inArray, lt, or, sql } from "drizzle-orm";
import type { Order, OrderChange, OrderRequest } from "../../shared/orders";
import { requireAccount } from "../auth/permissions";
import { sameOrigin, withSessionCookie } from "../auth/session";
import { slug, visible } from "../catalog/read";
import { recordChange } from "../changes";
import { createDbClient, type AppDatabase } from "../db/client";
import { cartItems, categories, orderItems, orders, products, settings, users } from "../db/schema";
import { json, readJson } from "../http";
import { changeStatus, listOrders, orderCode, parseOperation } from "./status";

function textField(value: unknown, max: number, multiline = false): value is string {
  return typeof value === "string" && value.length <= max
    && !/[\p{Cc}\p{Cs}]/u.test(multiline ? value.replace(/\r?\n/g, "") : value);
}

function integer(value: unknown, min: number, max = 2147483647): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;
}

async function parseOrder(request: Request): Promise<OrderRequest | Response> {
  const invalid = () => json({ error: "Vui lòng kiểm tra lại thông tin đặt hàng." }, 400);
  const data = await readJson(request, 32768).catch(() => null);
  if (data instanceof Response) return data;
  if (!data || typeof data !== "object" || Array.isArray(data)) return invalid();
  const { requestId, source, name, confirmed, phone, method, address, note, items } = data as Record<string, unknown>;
  if (Object.keys(data).length !== 9 || typeof requestId !== "string"
    || !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(requestId)
    || (source !== "direct" && source !== "cart") || confirmed !== true
    || !textField(name, 120)
    || !textField(phone, 32) || !textField(note, 1000, true) || !textField(address, 300)
    || (method !== "delivery" && method !== "pickup") || !address.replace(/\p{Cf}/gu, "").trim()
    || !Array.isArray(items) || !items.length || items.length > 50 || (source === "direct" && items.length !== 1)) {
    return invalid();
  }
  const recipient = name.replace(/\p{Cf}/gu, "").trim().normalize("NFC");
  const digits = phone.replace(/[\s.()-]/g, "");
  if (!recipient || /^khách\s+hàng$/iu.test(recipient) || !/^\+?\d{9,15}$/.test(digits)) return invalid();
  const lines: OrderRequest["items"] = [];
  const seen = new Set<string>();
  for (const row of items) {
    if (!row || typeof row !== "object" || Array.isArray(row) || Object.keys(row).length !== 4) return invalid();
    const { productId, price, priceVersion, quantity } = row;
    if (typeof productId !== "string" || !slug.test(productId) || seen.has(productId)
      || !integer(price, 0) || !integer(priceVersion, 1) || !integer(quantity, 1, 99)) return invalid();
    seen.add(productId);
    lines.push({ productId, price, priceVersion, quantity });
  }
  return {
    requestId: requestId.toLowerCase(), source, name: name.trim().normalize("NFC"), confirmed, phone: digits,
    method, address: address.trim().normalize("NFC"), note: note.replaceAll("\r\n", "\n").trim().normalize("NFC"), items: lines,
  };
}

async function receipt(tx: AppDatabase, row: typeof orders.$inferSelect, status = 200) {
  const { code, createdAt, name, phone, address, method, note, total } = row;
  const items = await tx.select({
    productId: orderItems.productId, name: orderItems.name, price: orderItems.price, quantity: orderItems.quantity,
  }).from(orderItems).where(eq(orderItems.orderId, row.id)).orderBy(orderItems.position);
  const order: Order = {
    code, createdAt: createdAt.toISOString(), status: row.status, name, phone, address, method, note, total, items,
  };
  return json({ order }, status);
}

async function createOrder(tx: AppDatabase, userId: string, request: OrderRequest) {
  const { requestId, source, name, phone, method, note, items } = request;
  // parseOrder đã chuẩn hóa thứ tự trường. Không lưu bản sao thông tin cá nhân để so lần gửi lại.
  const requestHash = createHash("sha256").update(JSON.stringify(request)).digest("hex");
  const owner = eq(orders.userId, userId);
  const [prior] = await tx.select().from(orders).where(and(owner, eq(orders.requestId, requestId)));
  if (prior?.requestHash === requestHash) return receipt(tx, prior);

  // Khóa chủ đã được giữ. Tính cả lượt có xung đột, chỉ miễn khi gửi lại đúng đơn đã lưu.
  const expired = sql`${users.orderWindowStart} IS NULL OR ${users.orderWindowStart} <= statement_timestamp() - interval '60 seconds'`;
  const [allowed] = await tx.update(users).set({
    orderWindowStart: sql`CASE WHEN ${expired} THEN statement_timestamp() ELSE ${users.orderWindowStart} END`,
    orderAttempts: sql`CASE WHEN ${expired} THEN 1 ELSE ${users.orderAttempts} + 1 END`,
  }).where(and(eq(users.id, userId), or(expired, lt(users.orderAttempts, 15)))).returning({ id: users.id });
  if (!allowed) return json({ error: "Bạn gửi yêu cầu đặt hàng quá nhanh. Vui lòng thử lại sau." }, 429);
  if (prior) return json({ error: "Mã lần đặt đã dùng cho đơn khác. Vui lòng xác nhận lại.", reason: "reused" }, 409);

  const [{ recent }] = await tx.select({ recent: count() }).from(orders)
    .where(and(owner, gt(orders.createdAt, sql`statement_timestamp() - interval '60 seconds'`)));
  if (recent >= 5) return json({ error: "Đã đặt 5 đơn trong một phút. Vui lòng thử lại sau." }, 429);

  const ids = items.map(item => item.productId);
  const rows = await tx.select({
    id: products.id, name: products.name, price: products.price, priceVersion: products.priceVersion,
  }).from(products).innerJoin(categories, eq(categories.id, products.categoryId))
    .where(and(visible, inArray(products.id, ids))).orderBy(products.id).for("share");
  const current = new Map(rows.map(row => [row.id, row]));
  const lines: Order["items"] = [];
  const changes: OrderChange[] = [];
  for (const { productId, price, priceVersion, quantity } of items) {
    const row = current.get(productId);
    if (!row || row.price === null || row.price !== price || row.priceVersion !== priceVersion) {
      changes.push({ productId, price: row?.price ?? null, priceVersion: row?.priceVersion ?? null });
    } else {
      lines.push({ productId, name: row.name, price: row.price, quantity });
    }
  }
  if (changes.length) {
    return changes.some(change => change.price === null)
      ? json({ error: "Có sản phẩm chưa thể đặt. Vui lòng kiểm tra lại.", reason: "unavailable", changes }, 409)
      : json({ error: "Giá đã thay đổi. Vui lòng xác nhận lại.", reason: "price", changes }, 409);
  }

  const purchased = and(eq(cartItems.userId, userId), inArray(cartItems.productId, ids));
  if (source === "cart") {
    const cart = await tx.select().from(cartItems).where(purchased).orderBy(cartItems.productId).for("update");
    const quantities = new Map(cart.map(row => [row.productId, row.quantity]));
    if (items.some(item => quantities.get(item.productId) !== item.quantity)) {
      return json({ error: "Giỏ hàng đã thay đổi. Vui lòng kiểm tra lại.", reason: "cart" }, 409);
    }
  }
  let address = request.address;
  if (method === "pickup") {
    const [pickup] = await tx.select().from(settings).where(eq(settings.key, "pickup_address")).for("share");
    if (!pickup?.value.trim()) return json({ error: "Chưa có địa điểm nhận hàng tại CLB. Vui lòng chọn giao tận nơi." }, 422);
    address = pickup.value.trim().normalize("NFC");
    if (address !== request.address) {
      return json({ error: "Địa điểm nhận hàng đã thay đổi. Vui lòng tải lại trang để xem địa điểm mới hoặc chọn giao tận nơi." }, 422);
    }
  }

  const total = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const [order] = await tx.insert(orders).values({
    userId, requestId, requestHash, name, phone, method, address, note, total,
  }).returning();
  await tx.insert(orderItems).values(lines.map((line, position) => ({ ...line, orderId: order.id, position })));
  if (source === "cart") await tx.delete(cartItems).where(purchased);
  await recordChange(tx, "order", order.code);
  return receipt(tx, order, 201);
}

export async function handleOrders(request: Request, permission: "orders.own" | "orders.read" | "orders.status") {
  const detail = request.method === "GET";
  const own = permission === "orders.own";
  if (!detail && request.method !== "POST" && !(request.method === "PATCH" && permission === "orders.status")) {
    return json({ error: "Phương thức không được hỗ trợ." }, 405, { allow: own ? "GET, POST" : "GET, POST, PATCH" });
  }
  try {
    const access = await requireAccount(request, permission);
    if (access instanceof Response) return access;
    const respond = (response: Response) => withSessionCookie(response, access);
    if (!detail && !sameOrigin(request)) return respond(json({ error: "Nguồn yêu cầu không hợp lệ." }, 403));
    const params = new URL(request.url).searchParams;
    const code = params.get("code") ?? "";
    if (detail ? params.size !== 1 || !orderCode.test(code) : params.size) {
      return respond(json({ error: "Tham số không hợp lệ." }, 400));
    }
    if (!detail && request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
      return respond(json({ error: "Cần gửi dữ liệu JSON." }, 415));
    }
    const input = detail ? null : own ? await parseOrder(request) : await parseOperation(request);
    if (input instanceof Response) return respond(input);
    const listing = input && "q" in input;
    const userId = access.user.id;
    const { db, close } = createDbClient();
    try {
      const run = () => db.transaction(async tx => {
        // Cùng thứ tự với thao tác giỏ. Khóa chủ trước khi kiểm tra lần gửi, hạn mức và sản phẩm.
        const [actor] = await tx.select({ id: users.id }).from(users).where(and(
          eq(users.id, userId), eq(users.roleCode, access.user.role),
          eq(users.authVersion, access.authVersion), eq(users.emailVerified, true),
        )).for(own && !detail ? "update" : "share");
        if (!actor) return json({ error: "Vui lòng đăng nhập lại." }, 401);
        if (listing) return json(await listOrders(tx, input));
        if (input && "requestId" in input) return createOrder(tx, userId, input);
        const row = input ? await changeStatus(tx, input) : (await tx.select().from(orders).where(and(
          eq(orders.code, code), own ? eq(orders.userId, userId) : undefined,
        )))[0];
        if (row instanceof Response) return row;
        return row ? receipt(tx, row) : json({ error: "Không tìm thấy đơn hàng." }, 404);
      }, listing ? { isolationLevel: "repeatable read" } : undefined);
      const result = await run().catch((error: unknown) => {
        // Quyền có thể đổi khi lệnh đọc danh sách chờ khóa. Đọc lại bằng snapshot mới đúng một lần.
        const cause = error instanceof Error ? error.cause ?? error : error;
        if (listing && cause && typeof cause === "object" && "code" in cause && cause.code === "40001") return run();
        throw error;
      });
      return result.status === 401 ? result : respond(result);
    } finally {
      await close();
    }
  } catch {
    return json({ error: "Chưa thể xử lý đơn hàng. Vui lòng thử lại." }, 503);
  }
}
