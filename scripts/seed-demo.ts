import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createDbClient, type AppDatabase } from "../server/db/client";
import {
  achievements,
  categories,
  members,
  productImages,
  products,
  roles,
  settings,
} from "../server/db/schema";
import {
  seedAchievements,
  seedCategories,
  seedMembers,
  seedProductImages,
  seedProducts,
  seedRoles,
  seedSettings,
} from "./fixtures/club";

export function assertSeedAllowed(env: Record<string, string | undefined> = process.env): void {
  const isProd = env.APP_ENV === "production" || env.CONTEXT === "production";
  if (isProd && env.ALLOW_DEMO_SEED !== "true") {
    throw new Error(
      "Từ chối nạp dữ liệu mẫu trên môi trường production. Chỉ chạy khi đặt ALLOW_DEMO_SEED=true theo phê duyệt.",
    );
  }
}

export async function seedDemo(db: AppDatabase): Promise<void> {
  await db.transaction(async (tx) => {
    await tx.insert(roles).values([...seedRoles]).onConflictDoNothing({ target: roles.code });
    await tx
      .insert(settings)
      .values([...seedSettings])
      .onConflictDoNothing({ target: settings.key });
    await tx.insert(members).values([...seedMembers]).onConflictDoNothing({ target: members.id });
    await tx
      .insert(achievements)
      .values([...seedAchievements])
      .onConflictDoNothing({ target: achievements.id });
    await tx
      .insert(categories)
      .values([...seedCategories])
      .onConflictDoNothing({ target: categories.id });
    await tx
      .insert(products)
      .values([...seedProducts])
      .onConflictDoNothing({ target: products.id });
    await tx
      .insert(productImages)
      .values([...seedProductImages])
      .onConflictDoNothing({ target: productImages.id });
  });
}

async function main() {
  if (existsSync(".env")) {
    process.loadEnvFile(".env");
  }
  assertSeedAllowed(process.env);
  const { db, close } = createDbClient(process.env, true);
  try {
    await seedDemo(db);
    console.log("Đã nạp dữ liệu mẫu an toàn (idempotent). Không nạp tài khoản người dùng.");
  } finally {
    await close();
  }
}

const isEntrypoint =
  process.argv[1] !== undefined && fileURLToPath(import.meta.url) === resolve(process.argv[1]);

if (isEntrypoint) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}
