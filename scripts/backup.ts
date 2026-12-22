import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { getCACertificates } from "node:tls";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync, gunzipSync } from "node:zlib";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { Client } from "@neondatabase/serverless";
import { storageConfig } from "../server/storage/images";
import { versions } from "../server/storage/versions";

const limit = 128 * 1024 * 1024;
const tables = ["roles", "users", "members", "achievements", "settings", "categories", "products",
  "product_images", "favorites", "cart_items", "orders", "order_items", "requests", "messages", "notifications"];
export const checksum = (data: Buffer) => createHash("sha256").update(data).digest("hex");

// Cùng múi giờ UTC và thứ tự byte khi so Neon với PostgreSQL biệt lập.
export const auditSql = `SELECT jsonb_object_agg(name, jsonb_build_array(n, digest)) as records,
  (SELECT coalesce(sum(total),0)::text FROM public.orders) as total,
  (SELECT count(*)::int FROM pg_tables WHERE schemaname='public') as tables,
  (SELECT coalesce(array_agg(key ORDER BY key COLLATE "C"),'{}') FROM (
    SELECT object_key AS key FROM public.product_images UNION SELECT thumb_key FROM public.product_images
  ) AS keys) AS products
  FROM (${tables.map(table => `SELECT '${table}' AS name, count(*)::int AS n,
    encode(sha256(convert_to(coalesce(string_agg(to_jsonb(t)::text, E'\\n' ORDER BY to_jsonb(t)::text COLLATE "C"),''),'UTF8')),'hex') AS digest
    FROM public."${table}" t`).join(" UNION ALL ")}) AS audit`;

export interface Audit {
  records: Record<string, [number, string]>;
  total: string;
  tables: number;
  products: string[];
}
export interface Archive {
  format: 1;
  created: string;
  environment: "preview";
  migration: string;
  audit: Audit;
  sql: string;
  sqlHash: string;
  club: Record<string, string>;
  hashes: Record<string, string>;
  images: Record<string, string>;
}

export function imageKeys(audit: Audit, club: Record<string, string>) {
  const keys = Object.entries(club).flatMap(([id, v]) =>
    ["", "-thumb"].map(suffix => `club/${id}/${v}${suffix}.webp`)).concat(audit.products);
  if (keys.some(key => !/^(club|products)\/[a-zA-Z0-9-]+\/[\w-]+\.webp$/.test(key))
    || keys.length !== new Set(keys).size || audit.products.length !== 2 * audit.records.product_images[0])
    throw Error("Danh sách khóa ảnh không hợp lệ.");
  return keys;
}

export function checkPreview(env: NodeJS.ProcessEnv, branch: string, hostname: string) {
  if (env.APP_ENV !== "preview" || env.CONTEXT === "production" || !/^br-[a-z0-9-]+$/.test(branch)
    || env.PREVIEW_BRANCH_ID !== branch || hostname.includes("-pooler")) throw Error("Sai nhánh hoặc kết nối.");
}

export function checkImages(hashes: Record<string, string>, files: Record<string, Buffer>) {
  if (Object.keys(hashes).length !== Object.keys(files).length ||
    Object.entries(hashes).some(([key, sum]) => !Object.hasOwn(files, key) || checksum(files[key]) !== sum))
    throw Error("Sai ảnh hoặc mã kiểm tra.");
}

// DPAPI CurrentUser trên máy vận hành Windows. Không dùng khóa của ứng dụng hoặc ghi tệp rõ.
function dpapi(data: Buffer, action: "Protect" | "Unprotect") {
  const system = process.env.SystemRoot;
  if (!system || process.platform !== "win32" || !data.length || data.length > limit) throw Error("Không thể dùng DPAPI.");
  const command = `$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.Security;
    $inputStream=New-Object IO.MemoryStream; [Console]::OpenStandardInput().CopyTo($inputStream);
    $out=[Security.Cryptography.ProtectedData]::${action}($inputStream.ToArray(),$null,'CurrentUser');
    [Console]::OpenStandardOutput().Write($out,0,$out.Length)`;
  const result = spawnSync(join(system, "System32/WindowsPowerShell/v1.0/powershell.exe"),
    ["-NoProfile", "-NonInteractive", "-Command", command],
    { input: data, windowsHide: true, timeout: 60_000, maxBuffer: limit, env: { SystemRoot: system, TEMP: process.env.TEMP } });
  if (result.status !== 0 || !result.stdout?.length) throw Error("Không xác thực được bản sao bằng DPAPI.");
  return result.stdout;
}
export const protect = (data: Buffer) => dpapi(data, "Protect");
export const unprotect = (data: Buffer) => dpapi(data, "Unprotect");

function folder() {
  if (!process.env.LOCALAPPDATA) throw Error("Thiếu kho cục bộ.");
  const dir = resolve(process.env.LOCALAPPDATA, "BTEC-IC-Club/Backups/Phase14");
  if (dir.toLowerCase().startsWith(process.cwd().toLowerCase())) throw Error("Kho phải nằm ngoài Git.");
  return dir;
}

export function readArchive(name: string): Archive {
  if (!/^preview-[\dTZ-]+\.dpapi$/.test(name)) throw Error("Tên bản sao không hợp lệ.");
  const data = unprotect(readFileSync(join(folder(), name)));
  return JSON.parse(gunzipSync(data, { maxOutputLength: limit }).toString("utf8"));
}

function dump(url: URL, snapshot: string) {
  const exe = process.env.PG_DUMP_PATH;
  if (!exe || !/^[A-Fa-f0-9-]+$/.test(snapshot)) throw Error("Thiếu pg_dump hoặc mốc đọc.");
  // Bản libpq độc lập trên Windows không nhất thiết có kho CA của hệ thống.
  const ca = getCACertificates("bundled").join("\n");
  const roots = join(folder(), checksum(Buffer.from(ca)) + ".crt");
  mkdirSync(folder(), { recursive: true });
  writeFileSync(roots, ca);
  const result = spawnSync(exe, ["--no-password", "--no-owner", "--no-privileges", "--no-comments",
    "--schema=public", "--column-inserts", "--encoding=UTF8", "--snapshot=" + snapshot],
  { windowsHide: true, timeout: 90_000, maxBuffer: limit, env: {
    SystemRoot: process.env.SystemRoot, PGHOST: url.hostname, PGPORT: url.port || "5432",
    PGDATABASE: decodeURIComponent(url.pathname.slice(1)), PGUSER: decodeURIComponent(url.username),
    PGPASSWORD: decodeURIComponent(url.password), PGSSLMODE: "verify-full", PGSSLROOTCERT: roots,
    PGCONNECT_TIMEOUT: "15", PGCHANNELBINDING: "require",
  } });
  if (result.status !== 0 || !result.stdout?.length) {
    const message = result.stderr?.toString() ?? "";
    const reason = ["certificate", "channel binding", "SSL", "timeout", "snapshot", "version mismatch", "authentication"]
      .find(item => message.toLowerCase().includes(item.toLowerCase()));
    console.error("pg_dump", result.status, reason ?? "failed");
    throw Error("pg_dump không hoàn tất.");
  }
  return result.stdout;
}

async function exportSnapshot() {
  const url = new URL(process.env.DATABASE_URL_DIRECT!);
  if (!/^[a-z0-9-]+\.(c-\d+\.)?ap-southeast-1\.aws\.neon\.tech$/.test(url.hostname) ||
    !/^\/[\w-]+$/.test(url.pathname) || url.hostname.includes("-pooler") || process.env.APP_ENV !== "preview"
    || process.env.CONTEXT === "production") throw Error("Cần kết nối trực tiếp Preview.");
  const db = new Client({ connectionString: url.href });
  try {
    await db.connect();
    await db.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
    await db.query("SET LOCAL TIME ZONE 'UTC'");
    const { branch } = (await db.query("SELECT current_setting('neon.branch_id', true) AS branch")).rows[0];
    checkPreview(process.env, branch, url.hostname);
    console.info("Đúng nhánh Preview, giao dịch chỉ đọc.");
    const { snapshot, migration, created } = (await db.query(`SELECT pg_export_snapshot() AS snapshot,
      (SELECT max(created_at)::text FROM drizzle.__drizzle_migrations) AS migration, now() AS created`)).rows[0];
    const audit: Audit = (await db.query(auditSql)).rows[0];
    if (audit.tables !== tables.length || !migration) throw Error("Kiểm tra lại phiên bản cấu trúc.");
    const sql = dump(url, snapshot);
    console.info("Đã đọc SQL và số liệu đối chiếu cùng mốc.");
    return { sql: sql.toString("utf8"), sqlHash: checksum(sql), audit, migration, created: created.toISOString() };
  } finally {
    await db.end();
  }
}

async function backup() {
  const db = await exportSnapshot();
  const { client, bucket } = storageConfig(process.env.CLUB_STORAGE!);
  const hashes: Record<string, string> = {};
  const images: Record<string, string> = {};
  try {
    const keys = imageKeys(db.audit, versions);
    for (let i = 0; i < keys.length; i += 4) {
      await Promise.all(keys.slice(i, i + 4).map(async key => {
        const result = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
        const data = Buffer.from(await result.Body!.transformToByteArray());
        if (!data.length || result.ContentLength !== data.length) throw Error("Ảnh không đầy đủ.");
        images[key] = data.toString("base64");
        hashes[key] = checksum(data);
      }));
    }
  } finally { client.destroy(); }
  const archive: Archive = { format: 1, environment: "preview", ...db, club: versions, hashes, images };
  console.info("Đã đọc đủ ảnh.");
  const data = Buffer.from(JSON.stringify(archive));
  if (data.length > limit) throw Error("Vượt giới hạn sao lưu.");
  const encrypted = protect(gzipSync(data));
  const name = "preview-" + db.created.replace(/[:.]/g, "-") + ".dpapi";
  mkdirSync(folder(), { recursive: true });
  writeFileSync(join(folder(), name), encrypted, { flag: "wx" });
  console.info({ name, bytes: encrypted.length, tables: db.audit.tables, images: Object.keys(images).length });
  console.info("BTEC_ARCHIVE=" + name);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  backup().catch((error: unknown) => {
    if (error instanceof Error && "code" in error && /^[0-9A-Z]{5}$/.test(String(error.code))) {
      console.error("Mã lỗi SQL", error.code);
    }
    console.error("Không thể tạo bản sao Preview. Kiểm tra nhánh, pg_dump, ảnh và DPAPI. Giữ bản tốt trước đó.");
    process.exitCode = 1;
  });
}
