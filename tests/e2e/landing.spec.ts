import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("**/api/me", route => route.fulfill({ status: 401, json: {} }));
});

test("Guest xem giới thiệu CLB và chỉ tải tài nguyên công khai", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", request => {
    const { pathname } = new URL(request.url());
    // Vite thêm /@fs/<thư mục dự án> và có thể nhúng SVG khi nhập mô-đun.
    if (pathname.startsWith("/api/") || request.resourceType() === "image" || pathname.endsWith(".svg")) {
      requests.push(pathname.replace(/^\/@fs\/.*\/assets\//, "/assets/"));
    }
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Câu lạc bộ Vi mạch BTEC" })).toBeVisible();
  await expect(page.getByText(/tự tay lắp thử/)).toBeVisible();
  for (const name of ["Đọc sơ đồ và lắp mạch", "Đo tín hiệu, tìm lỗi", "Thiết kế vi mạch", "Đèn tự sáng khi trời tối"]) {
    await expect(page.getByRole("heading", { name })).toBeVisible();
  }
  await expect(page.getByText("Đường số 22, phường Cái Răng, thành phố Cần Thơ")).toBeVisible();
  await expect(page.locator("form, a[href^='tel:'], a[href^='mailto:']")).toHaveCount(0);
  await page.getByRole("contentinfo").scrollIntoViewIfNeeded();
  const images = page.locator("img");
  await expect(images).toHaveCount(8);
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  }
  const assets = ["btec-ic-logo.png", "hero.jpg", "landing/team.jpg", "landing/board.jpg",
    "landing/scope.jpg", "landing/chip.svg", "landing/light.jpg", "landing/bridge.svg"];
  expect([...new Set(requests)].sort()).toEqual(["/api/me", ...assets.map(name => `/assets/${name}`)].sort());
  const login = page.getByRole("link", { name: "Đăng nhập" });
  await expect(login).toHaveCount(2);
  await expect(login.first()).toHaveAttribute("href", "/dang-nhap");
  await login.last().click();
  await expect(page).toHaveURL("/dang-nhap");
});

for (const width of [320, 390, 768, 1366]) {
  test(`Điều hướng bàn phím, hỏi đáp và cuộn trong trang ở ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/index.html");
    const header = page.getByRole("banner");
    await expect(header.getByRole("link", { name: "Đăng nhập" })).toBeInViewport();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Đến nội dung chính" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("main")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Khám phá CLB" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { name: /Từ sơ đồ trên giấy/ })).toBeInViewport();
    await page.getByRole("link", { name: "Về đầu trang" }).press("Enter");
    await expect(header).toBeInViewport();
    const menu = header.getByRole("button", { name: /menu/i });
    const nav = header.getByRole("navigation");
    if (width < 1024) {
      await expect(nav).toBeHidden();
      await menu.press("Enter");
      await expect(menu).toHaveAttribute("aria-expanded", "true");
      await page.keyboard.press("Tab");
      await expect(nav.getByRole("link", { name: "Về CLB" })).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(menu).toBeFocused();
      await expect(nav).toBeHidden();
      await menu.press("Space");
    }
    await expect(nav.getByRole("link")).toHaveText(["Về CLB", "Hoạt động", "Góc thực hành", "Tham gia", "Hỏi đáp"]);
    await nav.getByRole("link", { name: "Hỏi đáp" }).press("Enter");
    await expect(page.getByRole("heading", { name: "Bạn còn thắc mắc?" })).toBeInViewport();
    if (width < 1024) await expect(menu).toHaveAttribute("aria-expanded", "false");
    const answer = page.getByText(/Hãy thử một mạch đèn LED/);
    await expect(answer).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(page.getByText("Chưa biết điện tử thì bắt đầu từ đâu?")).toBeFocused();
    await page.keyboard.press("Space");
    await expect(answer).toBeHidden();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expect(page.getByText(/Bạn chỉ cần chọn Google/)).toBeVisible();
    await expect(page.locator("main")).not.toContainText(/Chọn tư cách|hồ sơ Thành viên|mã số sinh viên/i);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

test("Mở trực tiếp liên kết Hỏi đáp sau khi kiểm tra phiên", async ({ page }) => {
  await page.goto("/#hoi-dap");
  await expect(page.getByRole("heading", { name: "Bạn còn thắc mắc?" })).toBeInViewport();
});

test("14B.4 · Hoãn vẽ Hỏi đáp ngoài màn hình, mở đúng nội dung khi cuộn tới", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/");
  const faq = page.locator("#hoi-dap");
  await expect(faq).toBeAttached();
  await expect(faq).not.toBeInViewport();
  await expect.poll(() => faq.locator("summary").first().evaluate(el =>
    el.checkVisibility({ contentVisibilityAuto: true }))).toBe(false);
  await page.locator('a[href="#hoi-dap"]').first().click();
  const question = faq.locator("summary").nth(1);
  await expect(question).toBeInViewport();
  await question.click();
  await expect(faq.getByText(/Bạn chỉ cần chọn Google/)).toBeInViewport();
});
