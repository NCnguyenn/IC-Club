import { neon, Pool } from "@neondatabase/serverless";
import { drizzle as drizzleHttp } from "drizzle-orm/neon-http";
import { drizzle } from "drizzle-orm/neon-serverless";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

export type AppDatabase = PgDatabase<PgQueryResultHKT, typeof schema>;

export function getDatabaseUrl(
  env: Record<string, string | undefined> = process.env,
  preferDirect = false,
): string {
  const candidate = preferDirect ? env.DATABASE_URL_DIRECT || env.DATABASE_URL : env.DATABASE_URL;
  const value = candidate?.trim();
  if (!value) {
    const key = preferDirect ? "DATABASE_URL_DIRECT hoặc DATABASE_URL" : "DATABASE_URL";
    throw new Error(`Thiếu biến môi trường ${key}. Vui lòng cấu hình trước khi kết nối cơ sở dữ liệu.`);
  }
  return value;
}

export function createDbClient(
  env: Record<string, string | undefined> | "read" = process.env,
  preferDirect = false,
): { db: AppDatabase; close: () => Promise<void>; pool?: Pool } {
  // Truy vấn độc lập không cần mở WebSocket. Giao dịch và các lệnh ghi vẫn dùng Pool.
  if (env === "read") {
    const client = neon(getDatabaseUrl(), {
      fetchOptions: { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(10_000) },
    });
    return { db: drizzleHttp({ client, schema }), close: async () => {} };
  }
  const connectionString = getDatabaseUrl(env, preferDirect);
  const pool = new Pool({ connectionString });
  const db = drizzle({ client: pool, schema });
  return {
    db,
    pool,
    close: () => pool.end(),
  };
}
