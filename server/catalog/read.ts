import { and, asc, count, desc, eq, inArray, isNull, sql, type SQL } from "drizzle-orm";
import type { AppDatabase } from "../db/client";
import { cartItems, categories, favorites, productImages, products } from "../db/schema";
import { signProductImages } from "../storage/images";
import type { AdminCatalogPage, AdminProduct, CatalogPage, CatalogSort, Product, ProductInfo } from "../../shared/catalog";
import type { CartLine } from "../../shared/shopping";

type Filters = { category: string; q: string; sort: CatalogSort; page: number; pageSize: number };
export const slug = /^[a-z0-9][a-z0-9-]{0,99}$/;
const sorts: CatalogSort[] = ["default", "name", "price-asc", "price-desc"];

export function catalogQuery(params: URLSearchParams): Filters | { id: string } | null {
  const id = params.get("id");
  if (id !== null) return params.size === 1 && slug.test(id) ? { id } : null;
  for (const key of params.keys()) {
    if (!["q", "category", "sort", "page", "pageSize"].includes(key) || params.getAll(key).length !== 1) return null;
  }
  const q = (params.get("q") ?? "").normalize("NFC");
  const category = params.get("category") ?? "";
  const sort = sorts.find(s => s === (params.get("sort") ?? "default"));
  const page = params.get("page") ?? "1";
  const size = params.get("pageSize") ?? "8";
  if (q.length > 100 || /\p{Cc}/u.test(q) || (category && !slug.test(category)) || !sort
    || !/^[1-9]\d{0,5}$/.test(page) || !/^[1-9]\d?$/.test(size) || Number(size) > 50) return null;
  return { category, q: q.trim(), sort, page: Number(page), pageSize: Number(size) };
}

const fields = {
  id: products.id, name: products.name, categoryId: products.categoryId, summary: products.summary,
  price: products.price, isSample: products.isSample,
  isIllustrative: sql<boolean>`coalesce(${productImages.isIllustrative}, false)`,
  altText: sql<string>`coalesce(${productImages.altText}, ${products.name})`,
};
export const visible = and(eq(products.isVisible, true), eq(categories.isVisible, true));
export const needsQuote = and(visible, isNull(products.price));
export const primary = and(eq(productImages.productId, products.id), eq(productImages.isPrimary, true));

// Tìm từng từ như demo, bỏ dấu cả Đ/đ mà không cần cài extension PostgreSQL.
// strpos coi % và _ là ký tự thường. Từ khóa không bao giờ được nội suy vào SQL thô.
const viet = "àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ";
function fold(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d");
}
export function searchText(fields: SQL, q: string) {
  const haystack = sql`translate(lower(${fields}), ${viet + viet.toUpperCase()}, ${fold(viet + viet)})`;
  const terms = [...new Set(fold(q).split(/\s+/).filter(Boolean))];
  return and(...terms.map(term => sql`strpos(${haystack}, ${term}) > 0`));
}

// Bản ICU rút gọn của PGlite xếp Đ như D. Dùng cùng thứ tự chữ cái chính
// trên cả hai hệ, sau đó dùng ICU để phân biệt dấu thanh và kiểu chữ.
const alphabet = "aăâbcdđeêfghijklmnoôơpqrstuưvwxyz";
const letters = alphabet + viet;
const ranks = Array.from(letters, letter => {
  const base = letter.normalize("NFD").replace(/[\u0300\u0301\u0303\u0309\u0323]/g, "").normalize("NFC");
  return String.fromCharCode(97 + alphabet.indexOf(base));
}).join("");
const nameOrder = sql`translate(${products.name}, ${letters + letters.toUpperCase()}, ${ranks + ranks}) collate "C"`;

function search({ category, q }: Filters) {
  return and(category ? eq(products.categoryId, category) : undefined,
    searchText(sql`concat_ws(' ', ${products.name}, ${categories.name}, ${products.summary})`, q));
}

function publishedCategories(db: AppDatabase) {
  return db.select({ id: categories.id, name: categories.name }).from(categories)
    .where(eq(categories.isVisible, true)).orderBy(categories.sortOrder, categories.id);
}

export async function readCatalog(db: AppDatabase, filters: Filters, savedBy?: string): Promise<CatalogPage> {
  const { sort, page, pageSize } = filters;
  const saved = savedBy === undefined ? undefined : inArray(products.id,
    db.select({ id: favorites.productId }).from(favorites).where(eq(favorites.userId, savedBy)));
  const where = and(visible, search(filters), saved);
  const offset = (page - 1) * pageSize;
  const result = await db.transaction(async tx => {
    const options = await publishedCategories(tx);
    const join = eq(products.categoryId, categories.id);
    const [{ total }] = await tx.select({ total: count() }).from(products).innerJoin(categories, join).where(where);
    const query = tx.select({ ...fields, key: productImages.thumbKey }).from(products)
      .innerJoin(categories, join).leftJoin(productImages, primary).where(where);
    const order = sort === "price-desc" ? sql`${desc(products.price)} nulls last`
      : sort === "price-asc" ? sql`${asc(products.price)} nulls last` : products.sortOrder;
    const rows = sort === "name"
      ? await query.orderBy(nameOrder, sql`${products.name} collate "vi-x-icu"`, products.id).limit(pageSize).offset(offset)
      : await query.orderBy(order, products.sortOrder, products.id).limit(pageSize).offset(offset);
    return { categories: options, total, rows };
  }, { isolationLevel: "repeatable read", accessMode: "read only" });
  const images = await signProductImages(result.rows);
  const items: Product[] = result.rows.map(({ key, ...row }) => ({
    ...row, image: key ? images.get(row.id) ?? null : null,
  }));
  return { categories: result.categories, total: result.total, products: items, page, pageSize };
}

export async function readFavorites(db: AppDatabase, userId: string) {
  const rows = await db.select({ id: favorites.productId }).from(favorites)
    .innerJoin(products, eq(products.id, favorites.productId))
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(favorites.userId, userId), visible)).orderBy(favorites.productId);
  return { ids: rows.map(row => row.id) };
}

export async function readCart(db: AppDatabase, userId: string) {
  const rows = await db.select({
    ...fields, quantity: cartItems.quantity, priceVersion: products.priceVersion,
    key: productImages.thumbKey, published: sql<boolean>`${visible}`,
  }).from(cartItems).innerJoin(products, eq(products.id, cartItems.productId))
    .innerJoin(categories, eq(products.categoryId, categories.id)).leftJoin(productImages, primary)
    .where(eq(cartItems.userId, userId)).orderBy(cartItems.productId);
  const images = await signProductImages(rows.filter(row => row.published));
  const items: CartLine[] = rows.map(({ published, key, ...row }) => published ? {
    ...row, image: key ? images.get(row.id) ?? null : null, available: row.price !== null,
  } : {
    id: row.id, quantity: row.quantity, name: "Sản phẩm ngừng bán", price: null, priceVersion: 0,
    categoryId: "", summary: "", altText: "", image: null, isSample: false, isIllustrative: false, available: false,
  });
  return { items };
}

export async function readProduct(db: AppDatabase, id: string): Promise<ProductInfo | null> {
  const [row] = await db.select({
    ...fields, key: productImages.objectKey, details: products.details, priceVersion: products.priceVersion,
  }).from(products).innerJoin(categories, eq(products.categoryId, categories.id))
    .leftJoin(productImages, primary).where(and(visible, eq(products.id, id))).limit(1);
  if (!row) return null;
  const { key, ...product } = row;
  const images = await signProductImages([{ id, key }]);
  return { ...product, image: images.get(id) ?? null };
}

// Chỉ dùng sau khi kiểm tra products.manage. Giữ truy vấn cửa hàng tách biệt để không lộ hàng ẩn.
export async function readAdminProducts(db: AppDatabase, params: URLSearchParams):
  Promise<AdminCatalogPage | AdminProduct | 400 | 404> {
  const status = params.get("status") || "all";
  if (!["all", "hidden", "visible", "quote"].includes(status) || params.getAll("status").length > 1
    || params.has("sort") || (params.has("id") && params.size !== 1)) return 400;
  params.delete("status");
  if (!params.has("id") && !params.has("pageSize")) params.set("pageSize", "5");
  const query = catalogQuery(params);
  if (!query) return 400;
  const adminFields = { ...fields, version: products.version, isVisible: products.isVisible };
  if ("id" in query) {
    const [row] = await db.select({ ...adminFields, details: products.details, priceVersion: products.priceVersion,
      key: productImages.objectKey }).from(products)
      .leftJoin(productImages, primary).where(eq(products.id, query.id));
    if (!row) return 404;
    const {key, ...product} = row;
    return {...product, image: (await signProductImages([{ id: query.id, key }])).get(query.id) ?? null};
  }
  const {page, pageSize} = query;
  const where = and(search(query), status === "quote" ? needsQuote :
    status === "all" ? undefined : eq(products.isVisible, status === "visible"));
  const options = await publishedCategories(db);
  const join = eq(products.categoryId, categories.id);
  const [{ total }] = await db.select({ total:count() }).from(products).innerJoin(categories, join).where(where);
  const rows = await db.select({ ...adminFields, key:productImages.thumbKey }).from(products)
    .innerJoin(categories, join).leftJoin(productImages, primary).where(where)
    .orderBy(desc(products.updatedAt), products.sortOrder, products.id).limit(pageSize).offset((page-1)*pageSize);
  const images = await signProductImages(rows);
  return { categories:options, page, pageSize, total,
    products:rows.map(({key, ...row}) => ({...row, image:key ? images.get(row.id) ?? null : null})) };
}
