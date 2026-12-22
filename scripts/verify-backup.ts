import { isDeepStrictEqual } from "node:util";
import { PGlite } from "@electric-sql/pglite";
import sharp from "sharp";
import type { Order } from "../shared/orders";
import { auditSql, checkImages, checksum, imageKeys, type Archive, type Audit } from "./backup";

export async function validateRelations(db: PGlite) {
  const { rows: [result] } = await db.query<{ orphan: boolean; wrong: boolean; admin: boolean }>(`
    SELECT EXISTS (SELECT 1 FROM requests r LEFT JOIN users u ON u.id=r.user_id WHERE u.id IS NULL) AS orphan,
      EXISTS (SELECT 1 FROM orders o LEFT JOIN users u ON u.id=o.user_id WHERE u.id IS NULL OR
        o.total IS DISTINCT FROM (SELECT sum(i.price::bigint*i.quantity) FROM order_items i WHERE i.order_id=o.id)) AS wrong,
      (SELECT count(*) FROM users WHERE role_code='ADMIN') = 1 AS admin`);
  if (result.orphan) throw Error("Thiếu chủ phiếu.");
  if (result.wrong) throw Error("Thiếu chủ đơn hoặc sai tổng.");
  if (!result.admin) throw Error("Sai số Admin chính.");
}

// Chỉ gọi từ Vitest. Luôn tạo mới DB và kho tệp trong bộ nhớ, không nhận URL đích.
export async function restore(archive: Archive, checkPdf: (order: Order) => Promise<void>) {
  if (archive.format !== 1 || archive.environment !== "preview" || !archive.migration ||
    checksum(Buffer.from(archive.sql)) !== archive.sqlHash) throw Error("Sai bản sao hoặc mã kiểm tra SQL.");
  const db = new PGlite();
  let step = "SQL";
  try {
    // pg_dump xuất hai lệnh dành cho psql. PGlite nhận SQL trực tiếp và đã có schema public rỗng.
    const sql = archive.sql.replace(/^\\(?:un)?restrict [A-Za-z0-9]+\r?$/gm, "")
      .replace(/^CREATE SCHEMA public;\r?$/m, "");
    await db.exec(sql);
    await db.exec("SET search_path TO public, pg_catalog; SET TIME ZONE 'UTC'");
    step = "đối chiếu bảng";
    const { rows: [audit] } = await db.query<Audit>(auditSql);
    if (!isDeepStrictEqual(audit, archive.audit)) throw Error();
    step = "chủ sở hữu, quyền và tổng đơn";
    await validateRelations(db);
    step = "ảnh";
    const expected = imageKeys(audit, archive.club);
    const images = Object.fromEntries(Object.entries(archive.images).map(([key, data]) => [key, Buffer.from(data, "base64")]));
    checkImages(archive.hashes, images);
    if (Object.keys(images).length !== expected.length) throw Error();
    for (const key of expected) {
      if (!Object.hasOwn(images, key)) throw Error();
      const image = sharp(images[key], { failOn: "warning" });
      if ((await image.metadata()).format !== "webp") throw Error();
      await image.resize(1).raw().toBuffer();
    }

    step = "PDF";
    const { rows } = await db.query<Order>(`SELECT o.code, o.name, o.phone, o.address, o.note,
      o.method, o.status, o.total::float8 AS total, to_char(o.created_at,'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS "createdAt",
      json_agg(json_build_object('productId',i.product_id,'name',i.name,'quantity',i.quantity,'price',i.price)
        ORDER BY i.position) AS items
      FROM orders o JOIN order_items i ON i.order_id=o.id GROUP BY o.id`);
    if (rows.length !== audit.records.orders[0]) throw Error();
    for (const row of rows) await checkPdf(row);
    return { tables: audit.tables, images: expected.length, pdfs: rows.length, tickets: audit.records.requests[0] };
  } catch {
    // Lỗi PostgreSQL có thể kèm dữ liệu của khách.
    throw Error("Không đạt bước " + step);
  } finally { await db.close(); }
}
