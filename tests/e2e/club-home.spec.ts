import { expect, test, type Page } from "@playwright/test";
import { readdirSync } from "node:fs";
import { showcase } from "../../server/showcase";

const members = Array.from({ length: 6 }, (_, i) => ({
  id: "hoso-" + i, groupCode: i < 3 ? "MENTOR" : "LEADERSHIP",
  fullName: "Người thử " + i, title: "Vai trò " + i,
  image: i === 4 ? "/broken.webp" : null, initials: i === 4 ? "NPN" : "NT",
  achievements: [
    ["Đang cập nhật."], ["Đang cập nhật."], ["Hướng dẫn sinh viên."],
    ["Excellent Student · Spring 2026", "Knight · Fall 2025"],
    ["Outstanding Student · Fall 2025", "Excellent Student · Spring 2026"],
    ["Outstanding Active Student · Spring 2026", "Outstanding Active Student · Summer 2026", "Knight · Summer 2026"],
  ][i],
  phone: i === 3 || i === 4 ? "0000000000" : null,
}));
const images = Object.fromEntries(
  ["team", "hands", "group", "solder", "competition", "track", "mentor", "graduation", "model", "lab", "loader", "knight", "prize", "teamOk", "founders", "ceremony", "hoso-5"]
    .map(key => [key, "/assets/btec-ic-logo.png?" + key]),
);
const data = { members, address: "Cái Răng, Cần Thơ", images, showcase };

async function session(page: Page, role = "CUSTOMER") {
  const user = { role, id: "qa", email: "test@example.test", fullName: "Khách thử", emailVerified: true };
  await page.route("**/api/me", route => route.fulfill({
    json: { user, expiresAt: new Date(Date.now() + 3600000).toISOString() },
  }));
  await page.route("**/api/club", route => route.fulfill({ json: data }));
  await page.route("**/broken.webp", route => route.fulfill({ status: 404 }));
}

test("14B · Trang chủ đã xác thực hiện phần giới thiệu khi dữ liệu CLB còn chờ", async ({ page }) => {
  await session(page);
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/api/club", async route => {
    await gate;
    await route.fallback();
  });
  try {
    await page.goto("/");
    await expect(page.locator(".home-cover h1")).toBeVisible({ timeout: 3000 });
    await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
    await expect(page.getByText("Đang tải thông tin CLB…")).toBeVisible();
  } finally {
    release();
  }
  await expect(page.locator('a[href^="tel:"]').first()).toBeVisible();
});

test("14B · Bốn trang CLB dùng chung dữ liệu của phiên đang mở, Quay lại vẫn kiểm tra phiên", async ({ page }) => {
  await session(page);
  const calls: string[] = [];
  page.on("request", r => {
    if (/\/api\/(me|club)$/.test(r.url())) calls.push(new URL(r.url()).pathname);
  });
  await page.goto("/");
  await expect(page.locator(".studio-contact")).toBeVisible();
  await page.getByRole("link", { name: "Gặp gỡ đội ngũ" }).click();
  await expect(page.locator("#doi-ngu")).toBeInViewport();
  for (const name of ["Sản phẩm", "Thành tích", "Trang chủ"]) {
    const link = page.getByRole("navigation", { name: "Điều hướng chính" }).getByRole("link", { name });
    await link.click();
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(page.locator("main")).toBeFocused();
  }
  expect(calls).toEqual(["/api/me", "/api/club"]);
  await page.route("**/api/me", route => route.fulfill({ status: 401, json: {} }));
  await page.goBack();
  await expect(page).toHaveURL(/dang-nhap/);
  await expect(page.locator(".studio-contact")).toHaveCount(0);
});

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

for (const width of [320, 390, 768, 1440]) {
  test("Về CLB dẫn đến hành trình, đổi ảnh thực hành và mở sơ đồ ở " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await session(page);
    await page.goto("/ve-clb");
    const main = page.getByRole("main");
    await expect(main.locator("h1")).toContainText("Một mạch điện.");
    await main.getByRole("link", { name: "Xem hành trình" }).click();
    await expect(page.locator("#hanh-trinh")).toBeInViewport();
    const practice = main.getByRole("region", { name: /Một buổi ở CLB/ });
    const photo = practice.getByRole("img").first();
    await expect(photo).toHaveAttribute("src", images.hands);
    for (const [name, src] of [["Đọc sơ đồ", images.team], ["Đo kiểm và tìm lỗi", images.solder]]) {
      const step = practice.getByRole("button", { name });
      await step.press("Enter");
      await expect(step).toHaveAttribute("aria-expanded", "true");
      await expect(practice.locator('[aria-expanded="true"]')).toHaveCount(1);
      await expect(photo).toHaveAttribute("src", src);
    }
    await main.getByRole("link", { name: "Gặp gỡ đội ngũ" }).click();
    const chart = main.getByRole("button", { name: "Sơ đồ tổ chức" });
    await expect(chart).toBeFocused();
    await chart.press("Space");
    await expect(page.locator("#so-do a")).toHaveCount(6);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    expect(await main.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
    await chart.press("Space");
    await expect(page.locator("#so-do")).toBeHidden();
  });
}

test("Về CLB có tín hiệu ở ảnh mở đầu trên điện thoại và tắt khi giảm chuyển động", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await session(page);
  await page.goto("/ve-clb");
  const cover = page.locator(".topstory");
  expect(await cover.evaluate(el => el.getAnimations({ subtree: true }).length)).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => cover.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
});

test("mở lại liên kết hành trình sau khi dữ liệu CLB tải xong", async ({ page }) => {
  await session(page);
  await page.setViewportSize({ width: 390, height: 600 });
  await page.goto("/ve-clb#hanh-trinh");
  await expect(page.locator("#hanh-trinh")).toBeInViewport();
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
    await expect(page.locator("main article")).not.toContainText("Fall 2025");
    await page.locator('a[href="/ve-clb#hoso-5"]').first().click();
    await expect(page.locator("#hoso-5")).toBeFocused();
  });
}

for (const width of [320, 390, 768, 1440]) {
  test("Thành tích lọc học kỳ, đếm đúng và giữ liên kết hồ sơ ở " + width, async ({ page }) => {
    await session(page);
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/thanh-tich");
    const main = page.getByRole("main");
    await expect(main.locator("h1")).toContainText("Khi nỗ lực");
    await main.getByRole("link", { name: "Bảng vinh danh" }).click();
    const hall = main.locator("#bang-vinh-danh");
    await expect(hall).toBeInViewport();
    await expect(hall.getByText("NPN")).toBeVisible();
    const counts = [
      ["Fall 2025", 2, 2], ["Spring 2026", 3, 3], ["Summer 2026", 1, 2], ["Tất cả", 3, 7],
    ] as const;
    for (const [term, people, count] of counts) {
      const button = hall.getByRole("button", { name: term });
      await button.press("Enter");
      await expect(button).toBeFocused();
      await expect(button).toHaveAttribute("aria-pressed", "true");
      await expect(hall.locator("article")).toHaveCount(people);
      await expect(hall.getByRole("status")).toContainText(`${count} lượt vinh danh · ${people} sinh viên`);
      if (term !== "Tất cả") {
        for (const label of await hall.locator("article small").allTextContents()) expect(label).toBe(term);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
    expect(await main.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
    await main.getByRole("link", { name: "Giải tập thể" }).click();
    await expect(main.locator("#giai-tap-the")).toBeInViewport();
    await page.reload();
    await expect(main.locator("#giai-tap-the")).toBeInViewport();
    await hall.getByRole("button", { name: "Summer 2026" }).click();
    await hall.getByRole("link", { name: "Người thử 5" }).click();
    await expect(page.locator("#hoso-5")).toBeFocused();
  });
}

for (const width of [320, 390, 768, 1440]) {
  test("Sản phẩm mở ảnh, chuyển góc nhìn và chọn bộ phận của xe ở " + width, async ({ page }) => {
    await session(page);
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/san-pham");
    const main = page.getByRole("main");
    await expect(main.locator("h1")).toContainText("Từ bản vẽ");
    await main.getByRole("link", { name: "Khám phá 3 mô hình" }).click();
    const room = main.locator("#ban-dan");
    await expect(room).toBeInViewport();
    await page.reload();
    await expect(room).toBeInViewport();
    await room.getByRole("button", { name: "Ảnh tiếp theo" }).click();
    await expect(room.getByAltText(showcase.room.detailAlt)).toBeVisible();
    const expand = room.getByRole("button", { name: /Phóng to/ });
    await expand.click();
    const viewer = page.getByRole("dialog");
    await expect(viewer).toContainText("02 / 02");
    await expect(viewer.getByAltText(showcase.room.detailAlt)).toBeVisible();
    await page.keyboard.press("ArrowLeft");
    await expect(viewer.getByAltText(showcase.room.alt)).toBeVisible();
    await viewer.getByRole("button", { name: "Ảnh trước" }).click();
    await expect(viewer).toContainText("02 / 02");
    await page.keyboard.press("Escape");
    await expect(expand).toBeFocused();
    await expect(viewer).toHaveCount(0);
    const pin = main.getByRole("button", { name: "Khung xe bốn bánh" });
    await pin.click();
    await expect(pin).toHaveAttribute("aria-pressed", "true");
    const other = main.getByRole("button", { name: "Gầu xúc và tay nâng" });
    await other.press("Enter");
    await expect(other).toHaveAttribute("aria-pressed", "true");
    await expect(pin).toHaveAttribute("aria-pressed", "false");
    for (const key of ["loader", "figures"] as const) {
      await main.getByRole("button", { name: new RegExp("Phóng to.*" + showcase[key].name) }).click();
      await expect(viewer.getByAltText(showcase[key].alt)).toBeVisible();
      await expect(viewer.getByRole("button")).toHaveCount(1);
      await viewer.getByRole("button", { name: "Đóng ảnh" }).click();
    }
    await expect(main.getByText("STL / 3MF")).toBeVisible();
    expect(await main.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

test("Sản phẩm hỗ trợ vuốt, ảnh lỗi và đóng ảnh riêng khi mất phiên", async ({ page }) => {
  await session(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/assets/btec-ic-logo.png?loader", r => r.fulfill({ status: 404 }));
  await page.goto("/san-pham");
  const room = page.locator("#ban-dan");
  const photo = room.getByAltText(showcase.room.alt);
  await photo.scrollIntoViewIfNeeded();
  await photo.dispatchEvent("touchstart", { touches: [{ identifier: 1, clientX: 300, clientY: 200 }] });
  await photo.dispatchEvent("touchend", { changedTouches: [{ identifier: 1, clientX: 50, clientY: 203 }] });
  await expect(room.getByAltText(showcase.room.detailAlt)).toBeVisible();
  await expect(page.getByText("Ảnh đang cập nhật")).toHaveCount(1);
  await room.getByRole("button", { name: /Phóng to/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.evaluate(() => new BroadcastChannel("btec-auth").postMessage("logout"));
  await expect(page.locator("dialog, #ban-dan")).toHaveCount(0);
});

test("Sản phẩm chạy nét vẽ, từng bước xử lý và quy trình in khi cuộn", async ({ page }) => {
  await session(page);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    document.addEventListener("animationstart", event => {
      if (event.animationName.startsWith("exhibit-")) {
        document.documentElement.setAttribute("data-" + event.animationName, "yes");
      }
    });
  });
  await page.goto("/san-pham");
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-exhibit-draw", "yes");
  await page.getByText("Phơi UV").scrollIntoViewIfNeeded();
  await expect(root).toHaveAttribute("data-exhibit-wafer", "yes");
  await page.getByRole("button", { name: "Khung xe bốn bánh" }).scrollIntoViewIfNeeded();
  await expect(root).toHaveAttribute("data-exhibit-pulse", "yes");
  await page.getByText("STL / 3MF").scrollIntoViewIfNeeded();
  await expect(root).toHaveAttribute("data-exhibit-print", "yes");
});

test("Thành tích chạy hiệu ứng khi cuộn, đổi kỳ và rê chuột", async ({ page }) => {
  await session(page);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    document.addEventListener("animationstart", event => {
      if (event.animationName.startsWith("honor-")) {
        document.documentElement.dataset.effects = (document.documentElement.dataset.effects ?? "") + event.animationName + " ";
      }
    });
  });
  await page.goto("/thanh-tich");
  const main = page.getByRole("main");
  const animations = () => page.evaluate(() => document.documentElement.dataset.effects?.split(" ") ?? []);
  await expect.poll(animations).toEqual(expect.arrayContaining(["honor-float", "honor-signal"]));
  await main.getByRole("button", { name: "Summer 2026" }).click();
  await expect.poll(animations).toContain("honor-switch");
  const portrait = main.locator("article img");
  await main.locator("article").hover();
  await expect.poll(() => portrait.evaluate(el => getComputedStyle(el).transform)).not.toBe("none");
  await main.locator("#giai-tap-the").scrollIntoViewIfNeeded();
  await expect.poll(animations).toContain("honor-race");
  await main.locator("figure").last().scrollIntoViewIfNeeded();
  await expect.poll(animations).toContain("honor-photo");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => main.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
});

test("Trang chủ có hero sát hai mép, bốn lĩnh vực và liên kết nội bộ", async ({ page }) => {
  await session(page);
  await page.goto("/");
  const main = page.getByRole("main");
  const hero = main.locator("section").first();
  await expect(hero).toContainText("Từ ý tưởng nhỏ.");
  for (const width of [320, 390, 768, 1366, 1680, 2560]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await hero.boundingBox()).toMatchObject({ x: 0, width });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
  await expect(page.locator('header a[href="#lien-he"]')).toBeVisible();
  await expect(main.getByRole("link", { name: "Xem sản phẩm" })).toHaveAttribute("href", "/san-pham");
  await expect(main.getByRole("link", { name: "Gặp gỡ đội ngũ" })).toHaveAttribute("href", "/ve-clb#doi-ngu");
  const fields = main.getByRole("region", { name: "Chúng tôi làm gì?" });
  await expect(fields.getByRole("button")).toHaveCount(4);
  const detail = fields.getByRole("button", { name: "Điện tử ứng dụng" });
  await detail.press("Enter");
  await expect(detail).toHaveAttribute("aria-expanded", "true");
  await detail.press("Space");
  await expect(detail).toHaveAttribute("aria-expanded", "false");
  await main.getByRole("link", { name: "Gặp gỡ đội ngũ" }).click();
  await expect(page.locator("#doi-ngu")).toBeInViewport();
});

test("Khoảnh khắc tự chạy, tạm dừng, chuyển nối vòng hai chiều rồi chạy tiếp", async ({ page }) => {
  await session(page);
  await page.goto("/");
  const reel = page.getByRole("region", { name: /Khoảnh khắc đáng nhớ/ });
  await reel.scrollIntoViewIfNeeded();
  const first = reel.locator("figure").first();
  const offset = () => first.evaluate(el => el.getBoundingClientRect().left);
  const start = await offset();
  await expect.poll(offset).toBeLessThan(start - 4);
  await expect.poll(() => reel.locator("img").evaluateAll(items =>
    items.every(item => (item as HTMLImageElement).naturalWidth > 0)), { timeout: 2000 }).toBe(true);
  await reel.getByRole("button", { name: "Tạm dừng" }).click();
  const paused = await offset();
  await page.waitForTimeout(180);
  expect(await offset()).toBeCloseTo(paused, 1);
  const prev = reel.getByRole("button", { name: "Ảnh trước" });
  const next = reel.getByRole("button", { name: "Ảnh sau" });
  const left = await reel.locator("h2").evaluate(el => el.getBoundingClientRect().left);
  const position = (text: string) => reel.getByText(text, { exact: true }).first()
    .evaluate(el => el.getBoundingClientRect().left);
  await prev.press("Enter");
  await expect.poll(() => position("Ngày tốt nghiệp tại BTEC")).toBeCloseTo(left, 0);
  await next.press("Enter");
  await expect.poll(offset).toBeCloseTo(left, 0);
  await reel.getByRole("button", { name: "Tiếp tục" }).click();
  await expect.poll(offset).toBeLessThan(left - 4);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(reel.getByRole("button")).toHaveCount(2);
  const still = await offset();
  await page.waitForTimeout(200);
  expect(await offset()).toBeCloseTo(still, 1);
  await next.click();
  await expect.poll(() => position("Thiết kế mạch ứng dụng cơ bản")).toBeCloseTo(left, 0);
});

test("Khoảnh khắc trên điện thoại chỉ hiện chú thích đủ chỗ và nhận thao tác vuốt", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await session(page);
  await page.goto("/");
  const reel = page.getByRole("region", { name: /Khoảnh khắc đáng nhớ/ });
  await reel.scrollIntoViewIfNeeded();
  const captions = reel.locator("figcaption");
  await expect(captions.nth(0)).toHaveCSS("opacity", "1");
  await expect(captions.nth(1)).toHaveCSS("opacity", "0");
  const rect = await reel.locator("img").first().boundingBox();
  if (!rect) throw new Error("Thiếu ảnh hoạt động");
  const client = await page.context().newCDPSession(page);
  const touch = (x: number) => [{ x, y: rect.y + rect.height / 2 }];
  await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: touch(260) });
  await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: touch(100) });
  await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect(captions.nth(1)).toHaveCSS("opacity", "1");
  await expect(captions.nth(0)).toHaveCSS("opacity", "0");
  await reel.getByRole("button", { name: "Ảnh trước" }).press("ArrowLeft");
  await expect(captions.nth(0)).toHaveCSS("opacity", "1");
});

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
