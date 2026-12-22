import { asc, eq, inArray, sql } from "drizzle-orm";
import { NeonHttpDatabase } from "drizzle-orm/neon-http";
import { requirePermission } from "../../server/auth/permissions";
import { withSessionCookie } from "../../server/auth/session";
import { createDbClient, type AppDatabase } from "../../server/db/client";
import { achievements, members, settings } from "../../server/db/schema";
import { json } from "../../server/http";
import { signImages } from "../../server/storage/images";
import { seedAchievements } from "../../scripts/fixtures/club";
import { showcase } from "../../server/showcase";
import type { ClubData, ClubMember } from "../../shared/club";

export const config = { path: "/api/club" };

// Thay các dòng demo tổng hợp bằng các danh hiệu có học kỳ đã đối chiếu trên ảnh V3.
// Giữ nguyên mọi mục bổ sung, không ghi đè bảng thành tích của CLB.
const distinctions = new Map([
  ["ach-luong-minh-khang-1", ["Excellent Student · Spring 2026"]],
  ["ach-luong-minh-khang-2", ["Knight · Fall 2025"]],
  ["ach-nguyen-phuoc-nghia-1", ["Outstanding Student · Fall 2025", "Excellent Student · Spring 2026"]],
  ["ach-tran-trieu-duy-1", ["Outstanding Active Student · Spring 2026", "Outstanding Active Student · Summer 2026", "Knight · Summer 2026"]],
]);

export async function readClub(db: AppDatabase): Promise<ClubData> {
  const locationQuery = db.select({ key: settings.key, value: settings.value }).from(settings)
    .where(inArray(settings.key, ["club_address", "pickup_address"]));
  const memberQuery = db.select({
    id: members.id, fullName: members.fullName, title: members.title, groupCode: members.groupCode,
    initials: members.initials, phone: members.phone, imageAlt: members.imageAlt,
    award: { id: achievements.id, content: achievements.content },
  }).from(members).leftJoin(achievements, eq(achievements.memberId, members.id))
    .where(eq(members.isVisible, true))
    .orderBy(sql<boolean>`${members.groupCode} = 'LEADERSHIP'`, asc(members.sortOrder), members.id, achievements.sortOrder);
  // Gửi hai truy vấn đọc trong cùng một yêu cầu Neon. PGlite dùng trình điều khiển cục bộ.
  const [locations, rows] = db instanceof NeonHttpDatabase
    ? await db.batch([locationQuery, memberQuery])
    : await Promise.all([locationQuery, memberQuery]);
  const people = new Map<string, ClubMember>();
  for (const { award, groupCode, ...person } of rows) {
    if (groupCode !== "MENTOR" && groupCode !== "LEADERSHIP") continue;
    const member: ClubMember = people.get(person.id) ?? { ...person, groupCode, achievements: [], image: null };
    if (award) {
      const original = seedAchievements.some(row =>
        row.id === award.id && row.memberId === person.id && row.content === award.content);
      const entries = original && distinctions.get(award.id);
      if (entries) member.achievements.push(...entries);
      else member.achievements.push(award.content);
    }
    people.set(person.id, member);
  }
  const images = await signImages(new Set(people.keys()));
  for (const member of people.values()) {
    const key = "portrait-" + member.id;
    member.image = images[key] ?? null;
    delete images[key];
  }
  return {
    address: locations.find(row => row.key === "club_address")?.value ?? "",
    pickupAddress: locations.find(row => row.key === "pickup_address")?.value,
    members: [...people.values()], images, showcase,
  };
}

export default async function handle(request: Request) {
  if (request.method !== "GET") return json({ error: "Phương thức không được hỗ trợ." }, 405, { allow: "GET" });
  try {
    const access = await requirePermission(request, "content.read");
    if (access instanceof Response) return access;
    const { db, close } = createDbClient("read");
    try {
      const start = performance.now();
      const response = withSessionCookie(json(await readClub(db)), access);
      if (access.timing) response.headers.append("Server-Timing", `club;dur=${Math.round(performance.now() - start)}`);
      return response;
    } finally {
      await close();
    }
  } catch {
    return json({ error: "Chưa thể tải thông tin CLB." }, 503);
  }
}
