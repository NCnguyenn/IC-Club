import { and, desc, eq, gt, sql } from "drizzle-orm";
import type { AdminChange, AdminChanges } from "../shared/changes";
import type { AppDatabase } from "./db/client";
import { notifications } from "./db/schema";

const audience = eq(notifications.audience, "admin.refresh");

export async function recordChange(tx: AppDatabase, kind: AdminChange["kind"], code: string) {
  // Tuần tự hóa đến commit. Lệnh sau khóa dùng snapshot READ COMMITTED mới, rollback không tiêu mất ID.
  await tx.execute(sql`LOCK TABLE ${notifications} IN SHARE ROW EXCLUSIVE MODE`);
  await tx.insert(notifications).values({
    id: sql`(SELECT coalesce(max(id), 0) + 1 FROM ${notifications})`, kind, code,
  });
}

export async function currentCursor(tx: AppDatabase) {
  const [last] = await tx.select({ id: notifications.id }).from(notifications)
    .where(audience).orderBy(desc(notifications.id)).limit(1);
  return last?.id ?? 0;
}

export async function changesSince(tx: AppDatabase, after: number): Promise<AdminChanges> {
  const pageSize = 100;
  const { id, kind, code } = notifications;
  const rows = await tx.select({ id, kind, code }).from(notifications)
    .where(and(audience, gt(id, after))).orderBy(id).limit(pageSize + 1);
  const changes = rows.slice(0, pageSize);
  return { cursor: changes.at(-1)?.id ?? after, changes, more: rows.length > pageSize };
}
