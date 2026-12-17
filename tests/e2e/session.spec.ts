import { test, expect, type Page, type Route } from "@playwright/test";

const local = "http://localhost:5173";
const destination = "/theo-doi-yeu-cau.html?nguon=a#ma=abc";
const profile = { id: "a", fullName: "Khách thử A", role: "CUSTOMER", email: "a@example.test", emailVerified: false };
const password = "mat-khau-thu-15-ky-tu";

test("Vite chuyển đúng API cục bộ, Guest không nhận HTML hoặc dữ liệu riêng", async ({ request }) => {
  const guest = await request.get("/api/me");
  expect(guest.status()).toBe(401);
  expect(guest.headers()["cache-control"]).toBe("no-store");
  expect((await request.post("/api/auth", { headers: { origin: local }, data: {} })).status()).toBe(400);
  expect((await request.get("/api/does-not-exist")).status()).toBe(404);
});

async function submitLogin(page: Page) {
  await page.getByLabel("Email", { exact: true }).fill(profile.email);
  await page.getByLabel("Mật khẩu", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
}

test("đổi biểu mẫu không giành lại tiêu điểm khi người dùng đã chuyển sang ô mật khẩu", async ({ page }) => {
  await page.route("**/api/me", route => route.fulfill({ status: 401, json: {} }));
  await page.goto(local);
  await page.locator("#email").waitFor();
  for (const first of ["name", "email"]) {
    const focus = await page.evaluate(async () => {
      document.querySelector<HTMLButtonElement>("form + p button")?.click();
      await Promise.resolve();
      const initial = document.activeElement?.id;
      document.getElementById("password")?.focus();
      await new Promise(requestAnimationFrame);
      return { initial, current: document.activeElement?.id };
    });
    expect(focus).toEqual({ initial: first, current: "password" });
  }
});

test("đăng ký kiểm lỗi, thông báo xác minh và không gửi mật khẩu nhập lại", async ({ page }) => {
  await page.route("**/api/me", route => route.fulfill({ status: 401, json: {} }));
  let submissions = 0;
  await page.route("**/api/auth", async route => {
    submissions++;
    expect(Object.keys(route.request().postDataJSON()).sort()).toEqual(["action", "email", "name", "password"]);
    await route.fulfill({ json: { verificationRequired: true } });
  });
  await page.goto(local);
  await page.getByRole("button", { name: "Đăng ký", exact: true }).click();
  await page.getByLabel("Họ và tên").fill(profile.fullName);
  await page.getByLabel("Email", { exact: true }).fill(profile.email);
  const field = page.getByLabel("Mật khẩu", { exact: true });
  await expect(field).toHaveAttribute("minlength", "8");
  await field.fill("1234567");
  await page.getByRole("button", { name: "Tạo tài khoản", exact: true }).click();
  await expect(page.getByText("Mật khẩu cần ít nhất 8 ký tự.")).toBeVisible();
  expect(submissions).toBe(0);
  await field.fill("12345678");
  const confirm = page.getByLabel("Nhập lại mật khẩu", { exact: true });
  await confirm.fill("123456782");
  await page.getByRole("button", { name: "Tạo tài khoản", exact: true }).click();
  await expect(page.getByText(/không khớp|chưa khớp/)).toBeVisible();
  expect(submissions).toBe(0);
  await confirm.fill("12345678");
  await page.getByRole("button", { name: "Tạo tài khoản", exact: true }).click();
  await expect(page.getByText(/xác minh email/i)).toBeVisible();
  expect(submissions).toBe(1);
  await expect(page.getByText("Yêu cầu của tôi")).toHaveCount(0);
  await page.getByRole("button", { name: "Đăng ký", exact: true }).click();
  await page.getByLabel("Họ và tên").fill(profile.fullName);
  await page.getByLabel("Email", { exact: true }).fill(profile.email);
  await field.fill(password);
  await confirm.fill(password);
  await page.getByRole("button", { name: "Tạo tài khoản", exact: true }).click();
  await expect(page.getByText(/xác minh email/i)).toBeVisible({ timeout: 1500 });
  await expect(field).toHaveValue("");
  expect(submissions).toBe(2);
});

test("giữ liên kết nội bộ, đăng xuất hai tab và chặn dữ liệu cũ khi Quay lại", async ({ page, context }) => {
  let loggedIn = false;
  await context.route("**/api/auth", route => {
    loggedIn = true;
    return route.fulfill({ json: { ok: true } });
  });
  await context.route("**/api/me", route => {
    if (route.request().method() === "DELETE") {
      loggedIn = false;
      return route.fulfill({ json: { ok: true } });
    }
    return loggedIn
      ? route.fulfill({ json: { user: profile, expiresAt: new Date(Date.now() + 3600000).toISOString() } })
      : route.fulfill({ status: 401, json: {} });
  });
  await page.goto(local + destination);
  await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Đến nội dung chính" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  await submitLogin(page);
  await expect(page).toHaveURL(local + destination);
  await expect(page.getByText(profile.fullName)).toBeVisible();
  await expect(page.getByText("Yêu cầu của tôi")).toBeVisible();
  const second = await context.newPage();
  await second.goto(local + "/tai-khoan");
  await expect(second.getByText(profile.email)).toBeVisible();
  await second.getByRole("button", { name: "Đăng xuất" }).click();
  await expect(second.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
  await page.bringToFront();
  await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
  await expect(page.getByText(profile.fullName)).toHaveCount(0);
  await page.goto(local + "/tai-khoan");
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
  await expect(page.getByText(profile.email)).toHaveCount(0);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(profile.email);
});

test("đổi tài khoản trong tab khác, bỏ qua phản hồi cũ và kiểm tra lại khi khôi phục trang", async ({ page, context }) => {
  const userB = { ...profile, id: "b", fullName: "Khách thử B", email: "b@example.test" };
  let current: typeof profile | null = profile;
  let slow = false;
  let release!: () => void;
  const wait = new Promise<void>(resolve => { release = resolve; });
  let sent!: () => void;
  const responded = new Promise<void>(resolve => { sent = resolve; });
  await context.route("**/api/me", async route => {
    if (route.request().method() === "DELETE") {
      current = null;
      return route.fulfill({ json: { success: true } });
    }
    const user = current;
    if (slow && user === profile) await wait;
    if (!user) return route.fulfill({ status: 401, json: {} });
    await route.fulfill({ json: { user, expiresAt: new Date(Date.now() + 60000).toISOString() } });
    if (slow && user === profile) sent();
  });
  await context.route("**/api/auth", route => {
    current = userB;
    return route.fulfill({ json: { success: true } });
  });
  const second = await context.newPage();
  await second.goto(local);
  await expect(second.getByText(profile.email)).toBeVisible();
  slow = true;
  const pending = page.waitForRequest("**/api/me");
  await page.goto(local);
  await pending;
  await second.getByRole("button", { name: "Đăng xuất" }).click();
  await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
  await submitLogin(second);
  await expect(page.getByText(userB.email)).toBeVisible();
  release();
  await responded;
  await expect(page.getByText(userB.email)).toBeVisible();
  await expect(page.getByText(profile.email)).toHaveCount(0);
  current = null;
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })));
  await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
  await expect(page.getByText(userB.email)).toHaveCount(0);
});

test("A01 giữ hash của trang gốc qua đăng nhập", async ({ page }) => {
  let loggedIn = false;
  await page.route("**/api/auth", route => {
    loggedIn = true;
    return route.fulfill({ json: { ok: true } });
  });
  await page.route("**/api/me", route => loggedIn
    ? route.fulfill({ json: { user: profile, expiresAt: new Date(Date.now() + 60000).toISOString() } })
    : route.fulfill({ status: 401, json: {} }));
  await page.goto(local + "/#muc");
  await expect(page).toHaveURL(local + "/dang-nhap#muc");
  await submitLogin(page);
  await expect(page.getByText(profile.email)).toBeVisible();
  await expect(page).toHaveURL(local + "/#muc");
});

test("A01 phiên đã hết hạn khi nhận phản hồi vẫn giữ đích đăng nhập", async ({ page }) => {
  await page.route("**/api/me", route => route.fulfill({
    json: { user: profile, expiresAt: new Date(Date.now() - 1000).toISOString() },
  }));
  await page.goto(local + destination);
  await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
  await expect(page).toHaveURL(local + "/dang-nhap?tiep=%2Ftheo-doi-yeu-cau.html%3Fnguon%3Da#ma=abc");
  await expect(page.getByText(profile.email)).toHaveCount(0);
});

for (const trigger of ["pageshow", "reload"]) {
  test(`A01 thu hồi phiên khi ${trigger} buộc tab kia ẩn hồ sơ ngay khi kiểm tra lại`, async ({ page, context }) => {
    const other = await context.newPage();
    await context.route("**/api/me", route => route.fulfill({
      json: { user: profile, expiresAt: new Date(Date.now() + 60000).toISOString() },
    }));
    for (const tab of [page, other]) {
      await tab.goto(local + destination);
      await expect(tab.getByText(profile.email)).toBeVisible();
    }
    const pending: Route[] = [];
    await other.route("**/api/me", route => { pending.push(route); });
    let checks = 0;
    await page.route("**/api/me", route => {
      checks++;
      return route.fulfill({ status: 401, json: {} });
    });
    if (trigger === "reload") await page.reload();
    else await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })));
    await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
    await expect(other.getByText(profile.email)).toHaveCount(0);
    await expect.poll(() => pending.length).toBe(1);
    await pending[0].fulfill({ status: 401, json: {} });
    await expect(other.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
    await expect(other).toHaveURL(page.url());
    expect(checks).toBe(1);
    expect(pending).toHaveLength(1);
  });
}

test("hết phiên tự xóa hồ sơ và giữ đích khi đăng nhập lại", async ({ page }) => {
  let expired = false;
  await page.route("**/api/me", route => {
    if (expired) return route.fulfill({ status: 401, json: {} });
    expired = true;
    return route.fulfill({ json: { user: profile, expiresAt: new Date(Date.now() + 1200).toISOString() } });
  });
  await page.goto(local + destination);
  await expect(page.getByText(profile.email)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
  await expect(page.getByText(profile.email)).toHaveCount(0);
  expect(new URL(page.url()).hash).toBe("#ma=abc");
});

test("giữ nội dung khi mất mạng, không chuyển ra ngoài và không tràn màn hình", async ({ page }) => {
  await page.route("**/api/me", route => route.fulfill({ status: 401, json: {} }));
  await page.route("**/api/auth", route => route.abort());
  await page.goto(local + "/dang-nhap?tiep=%2F%2Foutside.test");
  await submitLogin(page);
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.getByLabel("Email", { exact: true })).toHaveValue(profile.email);
  await expect(page).toHaveURL(local + "/dang-nhap");
  for (const width of [320, 390, 768, 1366]) {
    await page.setViewportSize({ width, height: 720 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await expect(page.getByRole("button", { name: "Đăng nhập", exact: true })).toBeEnabled();
  }
});

test("đăng xuất lỗi phải ẩn hồ sơ ở cả hai tab và có thể thử lại", async ({ page, context }) => {
  let attempts = 0;
  await context.route("**/api/me", route => {
    if (route.request().method() === "DELETE") {
      attempts++;
      if (attempts === 1) return route.abort();
      return route.fulfill({ json: { success: true } });
    }
    return route.fulfill({ json: { user: profile, expiresAt: new Date(Date.now() + 60000).toISOString() } });
  });
  const other = await context.newPage();
  for (const tab of [page, other]) {
    await tab.goto(local);
    await expect(tab.getByText(profile.email)).toBeVisible();
  }
  await page.getByRole("button", { name: "Đăng xuất" }).click();
  for (const tab of [page, other]) {
    await expect(tab.getByRole("button", { name: "Thử đăng xuất lại" })).toBeVisible();
    await expect(tab.getByText(profile.email)).toHaveCount(0);
  }
  await other.getByRole("button", { name: "Thử đăng xuất lại" }).click();
  for (const tab of [page, other]) {
    await expect(tab.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
  }
  expect(attempts).toBe(2);
});

test("giữ biểu mẫu đăng ký khi chuyển tab, xóa khi rời trang", async ({ page }) => {
  await page.route("**/api/me", route => route.fulfill({ status: 401, json: {} }));
  await page.goto(local);
  await page.getByRole("button", { name: "Đăng ký", exact: true }).click();
  await page.getByLabel("Họ và tên").fill(profile.fullName);
  await page.evaluate(() => {
    for (const hidden of [true, false]) {
      Object.defineProperty(document, "hidden", { value: hidden, configurable: true });
      document.dispatchEvent(new Event("visibilitychange"));
    }
  });
  await expect(page.getByLabel("Họ và tên")).toHaveValue(profile.fullName, { timeout: 1500 });
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pagehide", { persisted: true })));
  await expect(page.getByLabel("Họ và tên")).toHaveCount(0);
});

test("đóng tab đang đăng xuất không làm kẹt tab còn lại", async ({ page, context }) => {
  await page.clock.install();
  await context.route("**/api/me", route => {
    if (route.request().method() === "DELETE") return;
    return route.fulfill({ json: { user: profile, expiresAt: new Date(Date.now() + 3600000).toISOString() } });
  });
  const other = await context.newPage();
  for (const tab of [page, other]) {
    await tab.goto(local);
    await expect(tab.getByText(profile.email)).toBeVisible();
  }
  await other.getByRole("button", { name: "Đăng xuất" }).click();
  await expect(page.getByText("Đang đăng xuất…")).toBeVisible();
  await other.close();
  await page.clock.fastForward(25000);
  await expect(page.getByRole("button", { name: "Thử đăng xuất lại" })).toBeVisible({ timeout: 1500 });
  await expect(page.getByText(profile.email)).toHaveCount(0);
});
