import { expect, test, type Page } from "@playwright/test";

const email = "kiem-thu@example.test";
const otp = "012345";
const password = "mat-khau-thu";

test.beforeEach(async ({ page }) => {
  await page.route("**/api/**", route => route.abort());
  await page.route("**/api/me", route => route.fulfill({ status: 401, json: {} }));
  await page.goto("/dang-nhap");
});

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const field = (page: Page, name: string) => page.getByLabel(name, { exact: true });

async function checkWidths(page: Page) {
  for (const width of [320, 390, 768, 1366]) {
    await page.setViewportSize({ width, height: 720 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
}

test("A02 chọn tư cách, đổi lối đăng nhập bằng bàn phím và xóa mật khẩu cũ", async ({ page }) => {
  const guest = page.getByRole("tab", { name: "Khách / Thành viên" });
  const staff = page.getByRole("tab", { name: "Ban Chủ nhiệm" });
  await expect(guest).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("radio", { name: "Khách hàng" })).toBeChecked();
  await expect(page.getByRole("link", { name: "Về trang giới thiệu" })).toHaveAttribute("href", "/");
  await expect(page.locator('input[type="password"]')).toHaveCount(0);
  await checkWidths(page);
  await guest.press("ArrowRight");
  await expect(staff).toBeFocused();
  await expect(staff).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("link", { name: /Google/ })).toHaveCount(0);
  await field(page, "Mật khẩu").fill(password);
  await button(page, "Hiện mật khẩu").click();
  await expect(field(page, "Mật khẩu")).toHaveAttribute("type", "text");
  await staff.press("ArrowLeft");
  await expect(guest).toBeFocused();
  await staff.click();
  await expect(field(page, "Mật khẩu")).toHaveValue("");
  await expect(field(page, "Mật khẩu")).toHaveAttribute("type", "password");
  await checkWidths(page);
});

test("A02 OTP giữ số 0 đầu, báo lỗi, gửi lại và đổi email không đổi tư cách", async ({ page }) => {
  const sends: unknown[] = [];
  const attempts: unknown[] = [];
  await page.route("**/api/auth-otp-send", route => {
    sends.push(route.request().postDataJSON());
    return route.fulfill({ status: 202, json: { success: true } });
  });
  await page.route("**/api/auth", route => {
    attempts.push(route.request().postDataJSON());
    return route.fulfill({ status: 401, json: { error: "Không thể xác thực." } });
  });
  await page.getByRole("radio", { name: "Thành viên CLB" }).check();
  await field(page, "Email").fill("sai@diachi");
  await button(page, "Gửi mã OTP").click();
  await expect(field(page, "Email")).toBeFocused();
  await expect(page.getByRole("alert")).toContainText("email hợp lệ");
  await field(page, "Email").fill(email);
  await button(page, "Gửi mã OTP").click();
  const code = field(page, "Mã OTP");
  await expect(code).toBeFocused();
  await expect(code).toHaveAttribute("autocomplete", "one-time-code");
  await expect(code).toHaveAttribute("inputmode", "numeric");
  await code.fill("12345");
  await button(page, "Xác minh").click();
  await expect(page.getByRole("alert")).toContainText("6 chữ số");
  await code.fill(otp);
  await expect.poll(() => code.evaluate(input => input.scrollLeft)).toBe(0);
  await code.press("Enter");
  await expect(page.getByRole("alert")).toContainText("Mã không đúng hoặc đã hết hạn");
  await expect(code).toHaveAttribute("aria-invalid", "true");
  expect(attempts).toEqual([{ action: "verify-otp", email, otp, accountType: "MEMBER" }]);
  await checkWidths(page);
  await button(page, "Gửi lại mã").click();
  await expect(code).toHaveValue("");
  await expect(code).toBeFocused();
  await expect(page.getByRole("status")).toContainText("gửi lại");
  expect(sends).toEqual(Array(2).fill({ email, purpose: "sign-in" }));
  await button(page, "Đổi email").click();
  await expect(field(page, "Email")).toBeFocused();
  await expect(page.getByRole("radio", { name: "Thành viên CLB" })).toBeChecked();
  await expect(page).toHaveURL("/dang-nhap");
});

test("A02 giới hạn 429 cho phép thử lại, chặn gửi trùng và hủy yêu cầu khi đổi tab", async ({ page }) => {
  let sends = 0;
  await page.route("**/api/auth-otp-send", route => {
    if (++sends === 1) return route.fulfill({ status: 429 });
  });
  await field(page, "Email").fill(email);
  await button(page, "Gửi mã OTP").click();
  await expect(page.getByRole("alert")).toContainText(/thử quá nhiều|chờ/i);
  await expect(field(page, "Email")).toHaveValue(email);
  const pending = page.waitForRequest("**/api/auth-otp-send");
  await button(page, "Gửi mã OTP").click();
  await pending;
  await expect(page.getByRole("button", { name: /Đang gửi/ })).toBeDisabled();
  await page.getByRole("form").evaluate(form => (form as HTMLFormElement).requestSubmit());
  const cancelled = page.waitForEvent("requestfailed", request => request.url().endsWith("/api/auth-otp-send"));
  await page.getByRole("tab", { name: "Ban Chủ nhiệm" }).click();
  await cancelled;
  await expect(field(page, "Mật khẩu")).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);
  expect(sends).toBe(2);
});

test("A02 đổi email trong lúc xác minh hủy đăng nhập và xóa mã cũ", async ({ page }) => {
  await page.route("**/api/auth-otp-send", route => route.fulfill({ status: 202, json: { success: true } }));
  await page.route("**/api/auth", () => {});
  await field(page, "Email").fill(email);
  await button(page, "Gửi mã OTP").click();
  await field(page, "Mã OTP").fill(otp);
  const pending = page.waitForRequest("**/api/auth");
  await button(page, "Xác minh").click();
  const request = await pending;
  expect(request.postDataJSON()).toEqual({ action: "verify-otp", email, otp, accountType: "CUSTOMER" });
  const cancelled = page.waitForEvent("requestfailed", r => r === request);
  await button(page, "Đổi email").click();
  await cancelled;
  await field(page, "Email").fill("khach-khac@example.test");
  await button(page, "Gửi mã OTP").click();
  await expect(field(page, "Mã OTP")).toHaveValue("");
  await expect(page.getByText(email)).toHaveCount(0);
});

test("A03, A05 đặt mật khẩu riêng bằng OTP rồi đăng nhập lại bằng mật khẩu", async ({ page }) => {
  const calls: unknown[] = [];
  await page.route("**/api/auth-otp-send", route => {
    calls.push(route.request().postDataJSON());
    return route.fulfill({ status: 202, json: { success: true } });
  });
  await page.route("**/api/auth", route => {
    const payload = route.request().postDataJSON();
    calls.push(payload);
    if (payload.action === "staff-reset-password") return route.fulfill({ json: { success: true } });
    return route.fulfill({ status: 401, json: { error: "Không thể xác thực." } });
  });
  await page.getByRole("tab", { name: "Ban Chủ nhiệm" }).click();
  await field(page, "Email").fill(email);
  const current = field(page, "Mật khẩu");
  await current.fill("1234567");
  await button(page, "Đăng nhập").click();
  await expect(page.getByRole("alert")).toContainText("8");
  await expect(current).toBeFocused();
  await button(page, "Đặt mật khẩu lần đầu hoặc quên mật khẩu").click();
  await expect(field(page, "Email")).toHaveValue(email);
  await button(page, "Gửi mã OTP").click();
  await expect(field(page, "Mã OTP")).toBeFocused();
  await button(page, "Gửi lại mã").click();
  await expect(page.getByRole("status")).toContainText("gửi lại");
  await field(page, "Mã OTP").fill(otp);
  const next = field(page, "Mật khẩu mới");
  await expect(next).toHaveAttribute("maxlength", "128");
  await next.fill("1234567");
  await button(page, "Lưu mật khẩu").click();
  await expect(next).toBeFocused();
  await next.fill(password);
  await field(page, "Nhập lại mật khẩu").fill(password + "x");
  await button(page, "Lưu mật khẩu").click();
  await expect(page.getByRole("alert")).toContainText("không khớp");
  await checkWidths(page);
  await field(page, "Nhập lại mật khẩu").fill(password);
  await button(page, "Lưu mật khẩu").click();
  await expect(page.getByRole("status")).toContainText("đăng nhập");
  await expect(current).toHaveValue("");
  await expect(field(page, "Email")).toHaveValue(email);
  await current.fill(password);
  await button(page, "Đăng nhập").click();
  await expect(page.getByRole("alert")).toBeVisible();
  expect(calls).toEqual([
    { email, purpose: "forget-password" }, { email, purpose: "forget-password" },
    { action: "staff-reset-password", email, otp, password },
    { action: "staff-login", email, password },
  ]);
  await expect(page).toHaveURL("/dang-nhap");
  const stored = await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]));
  expect(stored).not.toContain(otp);
  expect(stored).not.toContain(password);
});
