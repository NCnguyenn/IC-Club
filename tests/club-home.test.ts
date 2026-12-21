import { resolve } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, afterEach, beforeAll, expect, it, vi } from "vitest";
import club from "../netlify/functions/club";
import { seedDemo } from "../scripts/seed-demo";
import * as schema from "../server/db/schema";
import { storageConfig } from "../server/storage/images";
import type { ClubData } from "../shared/club";

const client = new PGlite();
const db = drizzle(client, { schema });
const close = vi.fn();
vi.mock("../server/db/client", () => ({ createDbClient: () => ({ db, close }) }));
let role: string | null;
vi.mock("../server/auth/session", () => ({
  currentSession: async () => role ? { user: { role } } : null,
  withSessionCookie: (response: Response) => response,
}));
const config = {
  endpoint: "https://example.storage.c-1.ap-southeast-1.aws.neon.tech",
  region: "ap-southeast-1", bucket: "test-images", accessKeyId: "fixture", secretAccessKey: "fixture",
};
const get = () => club(new Request("https://example.test/api/club"));

beforeAll(async () => {
  await migrate(db, { migrationsFolder: resolve("drizzle") });
  await seedDemo(db);
  vi.stubEnv("CLUB_STORAGE", JSON.stringify(config));
});
afterEach(() => { role = null; });
afterAll(async () => { vi.unstubAllEnvs(); await client.close(); });

it("không đọc dữ liệu CLB cho Guest, quyền lạ hoặc phương thức ghi", async () => {
  const guest = await get();
  expect(guest.status).toBe(401);
  expect(Object.keys(await guest.json())).toEqual(["error"]);
  role = "UNKNOWN";
  expect((await get()).status).toBe(403);
  expect((await club(new Request("https://example.test/api/club", { method: "POST" }))).status).toBe(405);
  expect(close).not.toHaveBeenCalled();
});

it.each(["CUSTOMER", "SUB_ADMIN", "ADMIN"])("đọc đúng 6 hồ sơ và ảnh có hạn với %s", async r => {
  role = r;
  const response = await get();
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("no-store");
  const data: ClubData = await response.json();
  expect(data.address).toContain("Cần Thơ");
  expect(data.pickupAddress).toContain("BTEC FPT Cần Thơ (Đường số 22");
  expect(data.members.map(m => m.groupCode)).toEqual([
    "MENTOR", "MENTOR", "MENTOR", "LEADERSHIP", "LEADERSHIP", "LEADERSHIP",
  ]);
  expect(data.members.filter(m => m.phone)).toHaveLength(2);
  expect(data.members.flatMap(m => m.achievements).filter(a => a === "Đang cập nhật.")).toHaveLength(2);
  expect(data.members.slice(3).flatMap(m => m.achievements)).toHaveLength(7);
  expect(data.members[4].initials).toBe("NPN");
  expect(Object.keys(data.members[0])).not.toContain("imageKey");
  expect(data.images.model).toBeTruthy();
  expect(data.images.teamOk).toBeTruthy();
  expect(data.images.founders).toBeTruthy();
  expect(data.showcase?.room.name).toBe("Phòng sạch quang khắc");
  expect(data.showcase?.loader.name).toBe("Robot xe xúc mini");
  expect(data.showcase?.figures.formats).toBe("STL / 3MF");
  for (const url of [...data.members.map(m => m.image), ...Object.values(data.images)]) {
    const signed = new URL(url!);
    expect(signed.origin).toBe(config.endpoint);
    expect(signed.pathname).toMatch(/^\/test-images\/club\/[\w-]+\/[a-f0-9]{16}(-thumb)?\.webp$/);
    expect(signed.searchParams.get("X-Amz-Expires")).toBe("900");
    expect(signed.searchParams.has("X-Amz-Signature")).toBe(true);
  }
});

it("ẩn hồ sơ thì không cấp ảnh, thành tích hoặc liên hệ của người đó", async () => {
  role = "CUSTOMER";
  const { members } = schema;
  const id = "nguyen-phuoc-nghia";
  await db.update(members).set({ isVisible: false }).where(eq(members.id, id));
  const response = await get();
  expect(response.status).toBe(200);
  const data: ClubData = await response.json();
  expect(data.members).toHaveLength(5);
  expect(data.members.filter(m => m.phone)).toHaveLength(1);
  expect(JSON.stringify(data).includes(id)).toBe(false);
  await db.update(members).set({ isVisible: true }).where(eq(members.id, id));
});

it("không thay thế hay khôi phục thành tích đã sửa hoặc xóa", async () => {
  role = "CUSTOMER";
  const { achievements } = schema;
  await db.update(achievements).set({ content: "Đã cập nhật" })
    .where(eq(achievements.id, "ach-luong-minh-khang-1"));
  await db.delete(achievements).where(eq(achievements.id, "ach-luong-minh-khang-2"));
  const data: ClubData = await (await get()).json();
  expect(data.members[3].achievements).toEqual(["Đã cập nhật"]);
});

it("thiếu Storage vẫn có chữ viết tắt, từ chối endpoint ngoài Neon", async () => {
  expect(() => storageConfig(JSON.stringify({ ...config, endpoint: "https://untrusted.example" }))).toThrow();
  vi.stubEnv("CLUB_STORAGE", "");
  role = "ADMIN";
  const data: ClubData = await (await get()).json();
  expect(data.images).toEqual({});
  expect(data.members.every(m => !m.image && m.initials)).toBe(true);
});
