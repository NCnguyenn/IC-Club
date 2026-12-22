import { randomUUID } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { can } from "../auth/permissions";
import { assertSessionActive, ExpiredSession } from "../auth/transaction";
import type { AppDatabase } from "../db/client";
import { categories, productImages, products, users } from "../db/schema";
import { json, readBody } from "../http";
import { prepareProductImage, uploadProductImage } from "../storage/product-upload";
import { slug } from "./read";

type Content = Pick<typeof products.$inferInsert, "name" | "categoryId" | "summary" | "details"> & {price:number | null};
type Change = { id:string; version:number | null; isVisible:boolean; content?:Content; file?:File };
type Actor = { user:{ id:string }; authVersion:number; expiresAt:string };
const maxImage = 2 * 1024 * 1024;
const badCategory = () => json({error:"Chọn danh mục đang hiển thị.", field:"categoryId"}, 400);
const conflict = () => json({error:"Sản phẩm đã thay đổi. Hãy đối chiếu bản mới trước khi lưu."}, 409);
const missing = () => json({error:"Không tìm thấy sản phẩm."}, 404);
const duplicate = () => json({error:"Yêu cầu thêm sản phẩm đã được lưu."}, 409);

export async function parseProductChange(request: Request): Promise<Change | Response> {
  const type = request.headers.get("content-type") ?? "";
  if (!/^multipart\/form-data\s*;/i.test(type)) return json({error:"Cần gửi biểu mẫu sản phẩm."}, 415);
  const invalid = () => json({error:"Biểu mẫu sản phẩm không hợp lệ."}, 400);
  const bytes = await readBody(request, maxImage + 65536);
  if (bytes instanceof Response) return bytes;
  if (!bytes) return invalid();
  const form = await new Response(bytes, {headers:{"content-type":type}}).formData().catch(() => null);
  if (!form) return invalid();
  const creating = request.method === "POST";
  const keys = ["name", "categoryId", "summary", "details", "price", "image", "isVisible"];
  if (creating) keys.push("createId");
  else keys.push("id", "version");
  const values = new Map<string,string>();
  const seen = new Set<string>();
  for (const [key,value] of form) {
    if (!keys.includes(key) || seen.has(key)) return invalid();
    seen.add(key);
    if (key === "image") continue;
    if (typeof value !== "string") return invalid();
    values.set(key, value.trim().normalize("NFC"));
  }
  const id = values.get(creating ? "createId" : "id");
  if (creating && !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id ?? "")) return invalid();
  const version = values.get("version") ?? "";
  const visible = values.get("isVisible");
  if (!id || !slug.test(id) || (!creating && (!/^[1-9]\d{0,9}$/.test(version) || +version > 2147483647))) return invalid();
  if (visible !== "true" && visible !== "false") return json({error:"Trạng thái không hợp lệ.",field:"isVisible"},400);
  const base = { id, version: creating ? null : Number(version), isVisible: visible === "true" };
  if (!creating && seen.size === 3) return base;

  for (const [field, max] of [["name",160], ["summary",500], ["details",5000]] as const) {
    const value = values.get(field)?.replaceAll("\r\n", "\n");
    if (!value || value.length > max || /\p{Cc}/u.test(field === "name" ? value : value.replaceAll("\n",""))) {
      return json({error:"Vui lòng nhập từ 1 đến " + max + " ký tự hợp lệ.", field}, 400);
    }
    values.set(field, value);
  }
  const categoryId = values.get("categoryId");
  if (!categoryId || !slug.test(categoryId)) return badCategory();
  const price = values.get("price");
  if (price === undefined || (price !== "" && (!/^\d{1,10}$/.test(price) || +price > 2147483647))) {
    return json({error:"Nhập số nguyên từ 0 đến 2.147.483.647 hoặc để trống.",field:"price"},400);
  }
  const file = form.get("image");
  if (typeof file === "string" || (creating && !file)) return json({error:"Vui lòng chọn ảnh sản phẩm.",field:"image"},400);
  if (file && file.size > maxImage) return json({error:"Ảnh vượt quá 2 MB.",field:"image"},413);
  return { ...base, file:file ?? undefined, content:{ categoryId, name:values.get("name")!, summary:values.get("summary")!,
    details:values.get("details")!, price:price === "" ? null : Number(price) } };
}

const activeCategory = (id: string) => and(eq(categories.id, id), eq(categories.isVisible,true));

export async function saveProduct(db: AppDatabase, actor: Actor, change: Change) {
  const { id, version, content, isVisible, file } = change;
  let uploaded: Awaited<ReturnType<typeof uploadProductImage>> | undefined;
  if (file && content) {
    const [target] = await db.select({version: products.version}).from(products).where(eq(products.id, id));
    if (version === null && target) return duplicate();
    if (version !== null && !target) return missing();
    if (target && target.version !== version) return conflict();
    const [category] = await db.select({id:categories.id}).from(categories).where(activeCategory(content.categoryId));
    if (!category) return badCategory();
    const prepared = await prepareProductImage(file);
    if (!prepared) return json({error:"Chọn ảnh JPG, PNG hoặc WebP hợp lệ, tối đa 2 MB.", field:"image"}, 400);
    uploaded = await uploadProductImage(id, prepared);
  }

  // Không giữ khóa DB trong lúc nén hoặc tải ảnh. Kiểm tra lại quyền sau khi tải.
  let committing = false;
  try {
    const result = await db.transaction(async tx => {
      const [current] = await tx.select({ role:users.roleCode, authVersion:users.authVersion, verified:users.emailVerified })
        .from(users).where(eq(users.id, actor.user.id)).for("share");
      if (!current?.verified || current.authVersion !== actor.authVersion) return json({error:"Vui lòng đăng nhập lại."},401);
      assertSessionActive(actor.expiresAt);
      if (!can(current.role, "products.manage") || (uploaded && !can(current.role, "productImages.manage"))) {
        return json({error:"Bạn không có quyền sửa sản phẩm."},403);
      }
      let previous;
      if (version !== null) {
        [previous] = await tx.select({version:products.version,price:products.price,categoryId:products.categoryId})
          .from(products).where(eq(products.id,id)).for("update");
        if (!previous) return missing();
        if (previous.version !== version) return conflict();
      }
      const categoryId = content?.categoryId ?? previous?.categoryId;
      if (categoryId && (content || isVisible)) {
        const [category] = await tx.select({id:categories.id}).from(categories).where(activeCategory(categoryId)).for("share");
        if (!category) return badCategory();
      }
      let saved;
      if (version === null) {
        if (!content || !uploaded) throw new Error("Thiếu dữ liệu sản phẩm.");
        [saved] = await tx.insert(products).values({ id, ...content, isVisible, sortOrder:0 })
          .onConflictDoNothing({target:products.id}).returning();
        if (!saved) return duplicate();
      } else {
        const priceChanged = content && previous?.price !== content.price;
        [saved] = await tx.update(products).set({ ...content, isVisible, updatedAt:new Date(), version:version + 1,
          ...(priceChanged && { priceVersion:sql`${products.priceVersion} + 1`, isSample:false }) })
          .where(eq(products.id,id)).returning();
      }
      if (uploaded && content) {
        const image = {objectKey:uploaded.objectKey,thumbKey:uploaded.thumbKey,altText:content.name,isIllustrative:false};
        const replaced = await tx.update(productImages).set({ ...image, version:sql`${productImages.version} + 1` })
          .where(and(eq(productImages.productId,id),eq(productImages.isPrimary,true))).returning({id:productImages.id});
        if (!replaced.length) await tx.insert(productImages).values({ ...image, id:randomUUID(), productId:id });
      }
      assertSessionActive(actor.expiresAt);
      committing = true;
      return json(saved, version === null ? 201 : 200);
    });
    if (!result.ok) await uploaded?.discard();
    return result;
  } catch (error) {
    // Khi COMMIT chưa rõ kết quả, truy vấn khác vẫn có thể thấy bản cũ. Giữ ảnh để đối soát.
    if (uploaded && !committing) await uploaded.discard();
    if (error instanceof ExpiredSession) return json({error:"Vui lòng đăng nhập lại."},401);
    if (uploaded && committing) console.warn("Cần đối soát ảnh sản phẩm sau lỗi xác nhận giao dịch.");
    throw error;
  }
}
