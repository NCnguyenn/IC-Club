import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { and, eq, sql } from "drizzle-orm";
import { type AppDatabase, createDbClient } from "../server/db/client";
import { users } from "../server/db/schema";

type Environment = Record<string, string | undefined>;

function clearProof(env: Environment) {
  delete env.INITIAL_ADMIN_EMAIL;
  delete env.INITIAL_ADMIN_NEON_AUTH_ID;
  delete env.INITIAL_ADMIN_BRANCH_ID;
}

// Chỉ dùng trong tiến trình quản trị cục bộ. Không cho email tự khai thay thế ID đã đối chiếu.
export async function initializeAdmin(db: AppDatabase, env: Environment) {
  const email = env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
  const authId = env.INITIAL_ADMIN_NEON_AUTH_ID?.trim().toLowerCase();
  const branch = env.INITIAL_ADMIN_BRANCH_ID?.trim();
  clearProof(env);

  if (env.APP_ENV !== "preview" || !branch?.startsWith("br-") || !email || !authId ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(authId)) return false;

  return db.transaction(async tx => {
    // Lấy khóa trước câu lệnh kiểm tra để lần chờ sau thấy kết quả đã commit.
    await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext('btec-ic-club.initial-admin'))`);
    const existing = await tx.select({ id: users.id }).from(users).where(eq(users.roleCode, "ADMIN")).limit(1);
    if (existing.length) return false;

    const candidates = await tx.select({ id: users.id, authId: users.neonAuthId })
      .from(users).where(sql`lower(btrim(${users.email})) = ${email}`).limit(2).for("update");
    if (candidates.length !== 1 || candidates[0].authId !== authId) return false;

    // Kiểm tra độc lập tính duy nhất ở nguồn danh tính do Neon quản lý, chỉ đọc schema đó.
    const updated = await tx.update(users).set({ roleCode: "ADMIN", updatedAt: new Date() })
      .where(and(
        eq(users.id, candidates[0].id),
        eq(users.roleCode, "CUSTOMER"),
        sql`current_setting('neon.branch_id', true) = ${branch}`,
        sql`(SELECT count(*) = 1 AND bool_and(id = ${authId}::uuid)
             FROM neon_auth."user" WHERE lower(btrim(email)) = ${email})`,
      )).returning({ id: users.id });
    return updated.length === 1;
  }, { isolationLevel: "read committed" });
}

async function main() {
  try {
    const { db, close } = createDbClient(process.env, true);
    try {
      if (!await initializeAdmin(db, process.env)) {
        console.error("Dừng khởi tạo. Kiểm tra môi trường, danh tính và Admin hiện có.");
        process.exitCode = 1;
        return;
      }
      console.log("Đã khởi tạo một Admin chính trên Preview.");
    } finally {
      await close();
    }
  } finally {
    clearProof(process.env);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  main().catch(() => {
    console.error("Không thể xác nhận kết quả khởi tạo. Kiểm tra trạng thái trước khi thử lại.");
    process.exitCode = 1;
  });
}
