import { and, count, desc, eq, isNull, sql } from "drizzle-orm";
import { requireAccount } from "../../server/auth/permissions";
import { withSessionCookie } from "../../server/auth/session";
import { accountTransaction } from "../../server/auth/transaction";
import { needsQuote, primary } from "../../server/catalog/read";
import { currentCursor } from "../../server/changes";
import type { AppDatabase } from "../../server/db/client";
import { categories, orders, productImages, products, requests } from "../../server/db/schema";
import { json } from "../../server/http";
import { waitingExcerpt, waitingForClub } from "../../server/requests/ownership";
import { signProductImages } from "../../server/storage/images";
import type { AdminOverview } from "../../shared/overview";

export const config = { path: "/api/admin-overview" };

async function overview(tx: AppDatabase): Promise<AdminOverview> {
  const cursor = await currentCursor(tx);
  const [{fresh}] = await tx.select({fresh:count()}).from(requests)
    .where(and(isNull(requests.deletedAt), eq(requests.status, "NEW")));

  // Đếm toàn bộ kết quả trước LIMIT. Không tải nội dung liên hệ hoặc khóa theo dõi phiếu.
  const matches = sql<number>`count(*) over ()`.mapWith(Number);
  const pending = await tx.select({matches, code:orders.code, method:orders.method, total:orders.total,
    createdAt:orders.createdAt}).from(orders).where(eq(orders.status, "PENDING"))
    .orderBy(desc(orders.createdAt), desc(orders.id)).limit(3);
  const waiting = await tx.select({matches, code:requests.code, name:requests.name, subject:requests.subject,
    excerpt:waitingExcerpt, updatedAt:requests.updatedAt}).from(requests).where(waitingForClub)
    .orderBy(desc(requests.updatedAt), desc(requests.id)).limit(3);
  const quotes = await tx.select({matches, id:products.id, name:products.name, key:productImages.thumbKey})
    .from(products).innerJoin(categories, eq(products.categoryId, categories.id))
    .leftJoin(productImages, primary).where(needsQuote)
    .orderBy(desc(products.updatedAt), products.sortOrder, products.id).limit(6);
  const images = await signProductImages(quotes);
  return {
    cursor,
    counts:{fresh, pending:pending[0]?.matches ?? 0, waiting:waiting[0]?.matches ?? 0, quotes:quotes[0]?.matches ?? 0},
    orders:pending.map(({code, method, total, createdAt}) => ({code, method, total, createdAt:createdAt.toISOString()})),
    tickets:waiting.map(({code, name, subject, excerpt, updatedAt}) => ({code, name, subject, excerpt, updatedAt:updatedAt.toISOString()})),
    products:quotes.map(({id, name}) => ({id, name, image:images.get(id) ?? null})),
  };
}

export default async function handle(request: Request) {
  if (request.method !== "GET") return json({error:"Phương thức không được hỗ trợ."}, 405, {allow:"GET"});
  try {
    const access = await requireAccount(request, "dashboard.operations");
    if (access instanceof Response) return access;
    if (new URL(request.url).search) return withSessionCookie(json({error:"Tham số không hợp lệ."}, 400), access);
    return await accountTransaction(access, "list", async tx => json(await overview(tx)));
  } catch {
    return json({error:"Chưa thể tải tổng quan. Vui lòng thử lại."}, 503);
  }
}
