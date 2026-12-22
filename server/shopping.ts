import { and, eq } from "drizzle-orm";
import { requireAccount } from "./auth/permissions";
import { sameOrigin, withSessionCookie } from "./auth/session";
import { readCart, readFavorites, slug, visible } from "./catalog/read";
import { createDbClient, type AppDatabase } from "./db/client";
import { cartItems, categories, favorites, products, users } from "./db/schema";
import { json, readJson } from "./http";

type List = "cart" | "favorites";
type Change = { productId: string; quantity?: number; expectedQuantity?: number };

function validQuantity(n: unknown) {
  return typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= 99;
}

async function parseChange(request: Request, list: List): Promise<Change | Response> {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return json({ error: "Cần gửi dữ liệu JSON." }, 415);
  }
  const data = await readJson(request, 1024).catch(() => null);
  if (data instanceof Response) return data;
  const invalid = () => json({ error: "Dữ liệu không hợp lệ." }, 400);
  if (!data || typeof data !== "object" || Array.isArray(data)) return invalid();
  const { productId, quantity, expectedQuantity } = data as Record<string, unknown>;
  const keys = ["productId"];
  if (list === "cart" && request.method !== "DELETE") keys.push("quantity");
  if (list === "cart" && request.method !== "POST") keys.push("expectedQuantity");
  if (Object.keys(data).some(key => !keys.includes(key)) || typeof productId !== "string" || !slug.test(productId)
    || (keys.includes("quantity") && !validQuantity(quantity))
    || (keys.includes("expectedQuantity") && !validQuantity(expectedQuantity))) return invalid();
  return data as Change;
}

async function changeCart(tx: AppDatabase, userId: string, change: Change) {
  const { productId, quantity, expectedQuantity } = change;
  const lines = await tx.select({ id: cartItems.productId, quantity: cartItems.quantity }).from(cartItems)
    .where(eq(cartItems.userId, userId));
  const current = lines.find(line => line.id === productId);
  if (expectedQuantity !== undefined && current?.quantity !== expectedQuantity) {
    return json({ error: "Giỏ hàng đã thay đổi. Vui lòng kiểm tra lại." }, 409);
  }
  if (quantity === undefined) {
    await tx.delete(cartItems).where(and(eq(cartItems.userId, userId), eq(cartItems.productId, productId)));
    return;
  }
  if (!current && lines.length >= 50) return json({ error: "Giỏ hàng chứa tối đa 50 dòng." }, 409);
  const next = expectedQuantity === undefined ? (current?.quantity ?? 0) + quantity : quantity;
  if (next > 99) return json({ error: "Mỗi dòng được mua tối đa 99 sản phẩm." }, 409);
  await tx.insert(cartItems).values({ userId, productId, quantity: next })
    .onConflictDoUpdate({ target: [cartItems.userId, cartItems.productId], set: { quantity: next } });
}

export async function handleShopping(request: Request, list: List) {
  const { method } = request;
  const methods = list === "cart" ? ["GET", "POST", "PUT", "DELETE"] : ["GET", "PUT", "DELETE"];
  if (!methods.includes(method)) {
    return json({ error: "Phương thức không được hỗ trợ." }, 405, { allow: methods.join(", ") });
  }
  try {
    const access = await requireAccount(request, list === "cart" ? "cart.own" : "favorites.own");
    if (access instanceof Response) return access;
    const respond = (response: Response) => withSessionCookie(response, access);
    if (method !== "GET" && !sameOrigin(request)) return respond(json({ error: "Nguồn yêu cầu không hợp lệ." }, 403));
    if (new URL(request.url).searchParams.size) return respond(json({ error: "Tham số không hợp lệ." }, 400));
    const change = method === "GET" ? null : await parseChange(request, list);
    if (change instanceof Response) return respond(change);
    const userId = access.user.id;
    const snapshot = list === "cart" ? readCart : readFavorites;
    const { db, close } = createDbClient();
    try {
      if (!change) return respond(json(await snapshot(db, userId)));
      const result = await db.transaction(async tx => {
        // Khóa theo chủ trước khi đếm cả giỏ để hai lần thêm đồng thời không vượt 50 dòng.
        const [actor] = await tx.select({ id: users.id }).from(users).where(and(
          eq(users.id, userId), eq(users.roleCode, access.user.role),
          eq(users.authVersion, access.authVersion), eq(users.emailVerified, true),
        )).for("update");
        if (!actor) return json({ error: "Vui lòng đăng nhập lại." }, 401);
        const { productId } = change;
        if (method !== "DELETE") {
          const [item] = await tx.select({ price: products.price }).from(products)
            .innerJoin(categories, eq(categories.id, products.categoryId))
            .where(and(eq(products.id, productId), visible)).for("share");
          if (!item) return json({ error: "Không tìm thấy sản phẩm." }, 404);
          if (list === "cart" && item.price === null) return json({ error: "Sản phẩm cần báo giá." }, 409);
        }
        if (list === "cart") {
          const error = await changeCart(tx, userId, change);
          if (error) return error;
        } else if (method === "DELETE") {
          await tx.delete(favorites).where(and(eq(favorites.userId, userId), eq(favorites.productId, productId)));
        } else {
          await tx.insert(favorites).values({ userId, productId }).onConflictDoNothing();
        }
        return json(await snapshot(tx, userId));
      });
      return result.status === 401 ? result : respond(result);
    } finally {
      await close();
    }
  } catch {
    return json({ error: "Chưa thể xử lý yêu cầu. Vui lòng thử lại." }, 503);
  }
}
