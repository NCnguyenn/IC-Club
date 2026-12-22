import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { extractText } from "unpdf";
import { afterEach, expect, it, vi } from "vitest";
import { checkImages, checkPreview, checksum, imageKeys, protect, readArchive, unprotect } from "../scripts/backup";
import { versions } from "../server/storage/versions";
import { restore, validateRelations } from "../scripts/verify-backup";

afterEach(() => vi.unstubAllGlobals());

it("chỉ cho phép sao lưu nhánh Preview đã đối chiếu và kết nối trực tiếp", () => {
  const env = { APP_ENV: "preview", PREVIEW_BRANCH_ID: "br-test" };
  expect(() => checkPreview(env, "br-test", "db.example.test")).not.toThrow();
  for (const args of [
    [{ ...env, CONTEXT: "production" }, "br-test", "db.example.test"],
    [env, "br-other", "db.example.test"],
    [{ APP_ENV: "preview" }, "", "db.example.test"],
    [env, "br-test", "db-pooler.example.test"],
  ] as const) expect(() => checkPreview(args[0], args[1], args[2])).toThrow();
});

it("giữ chữ hoa trong mã ảnh CLB và đối chiếu số cặp ảnh", () => {
  const meta = { records: { product_images: [0, ""] as [number, string] }, products: [], tables: 15, total: "0" };
  expect(imageKeys(meta, versions)).toContain(`club/teamOk/${versions.teamOk}-thumb.webp`);
  expect(() => imageKeys(meta, { "../": "v1" })).toThrow();
});

it("phát hiện ảnh thiếu, ảnh đổi nội dung và khóa không thuộc danh sách phục hồi", () => {
  const image = Buffer.from("image");
  const hashes = { "club/photo/v1.webp": checksum(image) };
  const files = { "club/photo/v1.webp": image };
  expect(() => checkImages(hashes, files)).not.toThrow();
  expect(() => checkImages(hashes, {})).toThrow();
  expect(() => checkImages(hashes, { "club/photo/v1.webp": Buffer.from("different") })).toThrow();
  expect(() => checkImages(hashes, { ...files, "../extra": image })).toThrow();
});

it.runIf(process.platform === "win32")("giải mã bản tốt và từ chối bản bị sửa", () => {
  const input = Buffer.from("BTEC IC Club - test only");
  const sealed = protect(input);
  expect(sealed.includes(input)).toBe(false);
  expect(unprotect(sealed).equals(input)).toBe(true);
  sealed[Math.floor(sealed.length / 2)] ^= 1;
  expect(() => unprotect(sealed)).toThrow();
}, 30_000);

it("phát hiện phiếu mất chủ, tổng tiền sai và đơn trống dù vẫn đủ số bảng", async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      CREATE TABLE users(id integer PRIMARY KEY, role_code text);
      CREATE TABLE requests(id integer PRIMARY KEY,user_id integer);
      CREATE TABLE orders(id integer PRIMARY KEY,user_id integer,total bigint);
      CREATE TABLE order_items(order_id integer, price integer, quantity integer);
      INSERT INTO users VALUES(1, 'ADMIN'),(2, 'CUSTOMER');
      INSERT INTO requests VALUES(1,2);
      INSERT INTO orders VALUES(1,2,160000);
      INSERT INTO order_items VALUES(1,80000,2);
    `);
    await validateRelations(db);
    await db.exec("UPDATE requests SET user_id=5");
    await expect(validateRelations(db)).rejects.toThrow(/chủ phiếu/);
    await db.exec("UPDATE requests SET user_id=2; UPDATE orders SET total=120000");
    await expect(validateRelations(db)).rejects.toThrow(/tổng/);
    await db.exec("DELETE FROM order_items; UPDATE orders SET total=0");
    await expect(validateRelations(db)).rejects.toThrow(/tổng/);
  } finally { await db.close(); }
}, 30_000);

// Chỉ đọc bản sao mã hóa do người vận hành chọn. Không đưa dữ liệu vào thông báo lỗi.
if (process.env.npm_lifecycle_event === "backup:verify" || process.env.P0_ARCHIVE)
  it("diễn tập khôi phục Preview và đối chiếu PDF tiếng Việt", async () => {
  if (!process.env.P0_ARCHIVE) throw Error("Cần chọn bản sao bằng P0_ARCHIVE.");
  const { createReceipt } = await import("../web/src/orders/receipt");
  const { currency } = await import("../web/src/components/ShoppingControls");
  vi.stubGlobal("fetch", async (url: string) => {
    if (url !== "/assets/btec-ic-logo.png") throw Error("Không dùng mạng khi phục hồi.");
    return new Response(readFileSync("web/public/assets/btec-ic-logo.png"));
  });
  const archive = readArchive(process.env.P0_ARCHIVE);
  await expect(restore({ ...archive, sql: archive.sql + " " }, async () => {})).rejects.toThrow(/SQL/);
  const result = await restore(archive, async order => {
    const pdf = await createReceipt(order);
    const { text } = await extractText(new Uint8Array(await pdf.arrayBuffer()));
    const plain = text.join(" ").replace(/\s+/g, " ");
    if (![order.code, currency(order.total), "BẢN DÙNG THỬ"].every(s => plain.includes(s))) {
      throw Error("Phiếu PDF không khớp.");
    }
  });
  console.info("Đối soát phục hồi", result);
}, 120_000);
