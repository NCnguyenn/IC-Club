import { expect, test, type Page } from "@playwright/test";
import { readdirSync } from "node:fs";
import { showcase } from "../../server/showcase";

const members = Array.from({ length: 6 }, (_, i) => ({
  id: "hoso-" + i, groupCode: i < 3 ? "MENTOR" : "LEADERSHIP",
  fullName: "Người thử " + i, title: "Vai trò " + i,
  image: i === 4 ? "/broken.webp" : null, initials: i === 4 ? "NPN" : "NT",
  achievements: [i < 2 ? "Đang cập nhật." : i === 5 ? "Knight · Summer 2026" : "Knight · Fall 2025"],
  phone: i === 3 || i === 4 ? "0000000000" : null,
}));
const data = { members, address: "Cái Răng, Cần Thơ", images: {}, showcase };

async function session(page: Page, role = "CUSTOMER") {
  const user = { role, id: "qa", email: "test@example.test", fullName: "Khách thử", emailVerified: true };
  await page.route("**/api/me", route => route.fulfill({
    json: { user, expiresAt: new Date(Date.now() + 3600000).toISOString() },
  }));
  await page.route("**/api/club", route => route.fulfill({ json: data }));
  await page.route("**/broken.webp", route => route.fulfill({ status: 404 }));
}

test("Vite không phục vụ ảnh chân dung và dữ liệu mẫu gốc qua đường tệp", async ({ request }) => {
  const portraits = readdirSync("assets").filter(name => name.startsWith("profile-"));
  expect(portraits.length).toBeGreaterThan(0);
  for (const file of ["scripts/fixtures/club.ts", "index.html", ...portraits.map(name => "assets/" + name)]) {
    const url = "/@fs/" + process.cwd().replaceAll("\\", "/") + "/" + file;
    expect((await request.get(url)).status()).toBe(403);
  }
});

test("Guest mở thẳng hồ sơ phải đăng nhập, không tải dữ liệu CLB", async ({ page, request }) => {
  const guest = await request.get("/api/club");
  expect(guest.status()).toBe(401);
  expect(Object.keys(await guest.json())).toEqual(["error"]);
  const reads: string[] = [];
  page.on("request", request => { if (request.url().endsWith("/api/club")) reads.push("read"); });
  await page.goto("/ve-clb#hoso-4");
  await expect(page).toHaveURL(/dang-nhap\?tiep=%2Fve-clb#hoso-4$/);
  expect(reads).toHaveLength(0);
});

test("Customer đi đến cả sáu hồ sơ và mở thành tích độc lập bằng bàn phím", async ({ page }) => {
  await session(page);
  await page.goto("/ve-clb");
  await page.getByRole("button", { name: "Sơ đồ tổ chức" }).press("Enter");
  const cards = page.locator("article[id]");
  await expect(cards).toHaveCount(6);
  for (const member of members) {
    await page.locator("#so-do").getByText(member.fullName).press("Enter");
    const card = page.locator("#" + member.id);
    await expect(card).toBeFocused();
    await expect(card).toContainText(member.title);
    await card.getByRole("button", { name: "Thành tích" }).press("Enter");
    await expect(card.getByText(member.achievements[0])).toBeVisible();
  }
  await expect(page.getByText("Đang cập nhật.")).toHaveCount(2);
  await expect(page.getByText("NPN")).toBeVisible();
  await cards.first().getByRole("button").press("Space");
  await expect(cards.first().getByText("Đang cập nhật.")).not.toBeVisible();
  await expect(cards.nth(1).getByText("Đang cập nhật.")).toBeVisible();
});

for (const width of [320, 390, 768, 1366]) {
  test("điều hướng chung, tài khoản và trang khách ở " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await session(page, "ADMIN");
    const customer = { fullName: "Khách thử", email: "customer@example.test", createdAt: "2026-12-18T00:00:00Z" };
    await page.route("**/api/admin-customers?**", route => route.fulfill({
      json: { customers: [customer], page: 1, pageSize: 10, total: 1 },
    }));
    await page.goto("/");
    const header = page.locator("header");
    if (width < 1024) await header.getByRole("button", { name: "Mở menu" }).click();
    for (const text of ["Trang chủ", "Về CLB", "Sản phẩm", "Thành tích", "Liên hệ"]) {
      await expect(header.getByRole("link", { name: text, exact: true })).toBeVisible();
    }
    if (width >= 1024) await header.getByRole("button", { name: "Tài khoản" }).click();
    await header.getByRole("link", { name: "Tài khoản" }).click();
    await expect(page.locator("main h1")).toHaveText("Tài khoản");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.locator("main").getByRole("link", { name: "Danh sách khách hàng" }).click();
    await expect(page.getByText(customer.email)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });

  test("Ban Chủ nhiệm xem đủ bốn trang, không tràn ngang ở " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await session(page, width === 390 || width === 1366 ? "ADMIN" : "SUB_ADMIN");
    for (const path of ["/", "/ve-clb", "/san-pham", "/thanh-tich"]) {
      await page.goto(path);
      await expect(page.locator(".studio main h1")).toBeVisible();
      await expect(page.locator("#lien-he")).toContainText("Cần Thơ");
      await expect(page.locator('footer a[href^="tel:"]')).toHaveCount(2);
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      if (path === "/san-pham") {
        await expect(page.locator("main h2")).toHaveCount(3);
        await expect(page.locator("main")).not.toContainText(/Mua ngay|giỏ hàng|₫/i);
      }
    }
    await page.getByRole("button", { name: "Summer 2026" }).click();
    await expect(page.locator("main")).not.toContainText("Knight · Fall 2025");
    await page.locator('a[href="/ve-clb#hoso-5"]').first().click();
    await expect(page.locator("#hoso-5")).toBeFocused();
  });
}

test("tuyết ghi nhớ lựa chọn, ưu tiên giảm chuyển động", async ({ page }) => {
  await session(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Bật tuyết" }).click();
  await expect(page.locator(".studio-snow")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Tắt tuyết" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Bật tuyết" })).toHaveAttribute("aria-pressed", "false");
  expect(await page.evaluate(() => ({ ...localStorage }))).toEqual({ "btec-snow": "off" });
  await page.getByRole("button", { name: "Bật tuyết" }).click();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".studio-snow")).not.toBeVisible();
  await expect(page.getByRole("button", { name: /tuyết/i })).toBeDisabled();
});

test("thử tải lại sau lỗi và xóa hồ sơ khi tab khác đăng xuất", async ({ page }) => {
  await session(page);
  await page.route("**/api/club", route => route.fulfill({ status: 503, json: {} }), { times: 1 });
  await page.goto("/ve-clb");
  await page.getByRole("button", { name: "Thử lại" }).click();
  await expect(page.locator("#hoso-4")).toBeVisible();
  await page.evaluate(() => new BroadcastChannel("btec-auth").postMessage("logout"));
  await expect(page.locator(".studio")).toHaveCount(0);
  await expect(page.locator("body")).not.toContainText("Người thử");
});
