import { expect, test, type Page, type Route } from "@playwright/test";

const destination = "/theo-doi-yeu-cau.html?nguon=clb#tin";
const details = { fullName: "Hồ Ngọc An", major: "Thiết kế vi mạch", studentId: "00123" };
const guest = {
  id: "1", emailVerified: true, email: "profile@example.test", role: "CUSTOMER",
  fullName: "Khách hàng", accountType: "CUSTOMER", major: null, studentId: null,
};

async function session(page: Page, pending = true) {
  const state = { pending, member: false, payloads: [] as unknown[] };
  await page.route("**/api/me", route => {
    if (route.request().method() === "PATCH") {
      const body = route.request().postDataJSON();
      state.payloads.push(body);
      state.pending = false;
      state.member = !body.skip;
      return route.fulfill({ json: { success: true } });
    }
    const user = state.member ? { ...guest, ...details, accountType: "MEMBER" } : guest;
    return route.fulfill({ headers: { ETag: '"profile-1"' }, json: {
      user, expiresAt: new Date(Date.now() + 90000).toISOString(), needsMemberProfile: state.pending,
    } });
  });
  return state;
}

const save = (page: Page) => page.getByRole("button", { name: "Lưu và tiếp tục" });
const skip = (page: Page) => page.getByRole("button", { name: "Bỏ qua, tiếp tục với tư cách Khách hàng" });
async function fill(page: Page) {
  await page.getByLabel("Họ và tên").fill("  " + details.fullName);
  await page.getByLabel("Chuyên ngành").fill(details.major);
  await page.getByLabel("MSSV").fill(details.studentId);
}

test("A04 lưu 3 trường trên cùng hồ sơ, bỏ tên tạm, giữ MSSV và đích", async ({ page }) => {
  const state = await session(page);
  await page.goto("/dang-nhap?tiep=" + encodeURIComponent(destination));
  await expect(page.getByRole("heading", { name: "Hồ sơ Thành viên" })).toBeVisible();
  await expect(page.getByLabel("Họ và tên")).toHaveValue("");
  await save(page).click();
  await expect(page.getByRole("alert")).toBeVisible();
  expect(state.payloads).toEqual([]);
  for (const width of [320, 390, 768, 1366]) {
    await page.setViewportSize({ width, height: 720 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await fill(page);
  await save(page).click();
  await expect(page.getByText(details.studentId)).toBeVisible();
  expect(state.payloads).toEqual([details]);
  await expect(page).toHaveURL(destination);
  await page.reload();
  await expect(page.getByText(details.major)).toBeVisible();
  await expect(page.getByText("Thành viên CLB", { exact: true })).toBeVisible();
  await expect(skip(page)).toHaveCount(0);
});

test("A04 bỏ qua không lưu dữ liệu dở dang, nâng tư cách và sửa tại Tài khoản", async ({ page }) => {
  const state = await session(page);
  await page.goto(destination);
  await fill(page);
  await skip(page).click();
  await expect(page.getByRole("heading", { name: "Tài khoản" })).toBeVisible();
  await expect(page).toHaveURL(destination);
  expect(state.payloads).toEqual([{ skip: true }]);
  await page.getByRole("button", { name: "Trở thành Thành viên CLB" }).click();
  await expect(skip(page)).toHaveCount(0);
  await fill(page);
  await save(page).click();
  await page.getByRole("button", { name: "Cập nhật hồ sơ Thành viên" }).click();
  await expect(page.getByLabel("MSSV")).toHaveValue(details.studentId);
  await page.getByRole("button", { name: "Hủy" }).click();
  await expect(page.getByText(details.fullName)).toBeVisible();
  expect(state.payloads).toEqual([{ skip: true }, details]);
});

test("A04 giữ đích bị hạn chế tới khi bỏ qua, sau đó chặn theo quyền", async ({ page }) => {
  await session(page);
  const target = "/admin/khach-hang?thu=1#danh-sach";
  await page.goto(target);
  await expect(skip(page)).toBeVisible();
  await expect(page).toHaveURL(target);
  await skip(page).click();
  await expect(page).toHaveURL("/tai-khoan");
  await expect(page.getByRole("alert")).toContainText("không có quyền");
});

test("A04 không tự ghi đè khi hồ sơ trên thiết bị khác đã thay đổi", async ({ page }) => {
  await session(page);
  await page.goto(destination);
  await fill(page);
  let condition: string | undefined;
  await page.route("**/api/me", route => {
    condition = route.request().headers()["if-match"];
    return route.fulfill({ status: 412, json: { error: "Hồ sơ đã thay đổi. Hãy tải lại trang." } });
  });
  await save(page).click();
  await expect(page.getByRole("alert")).toContainText("Hồ sơ đã thay đổi");
  expect(condition).toBe('"profile-1"');
  await expect(page.getByLabel("MSSV")).toHaveValue(details.studentId);
});

test("A04 từ chối PATCH do hết phiên, xóa ngay dữ liệu riêng", async ({ page }) => {
  await session(page);
  await page.goto(destination);
  await fill(page);
  const requests: Route[] = [];
  await page.route("**/api/me", route => {
    if (route.request().method() === "PATCH") requests.push(route);
    else return route.fulfill({ status: 401, json: {} });
  });
  await save(page).click();
  await expect.poll(() => requests.length).toBe(1);
  await expect(skip(page)).toBeDisabled();
  await requests[0].fulfill({ status: 401, json: {} });
  await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
  await expect(page.getByLabel("MSSV")).toHaveCount(0);
  await expect(page.getByText(details.fullName)).toHaveCount(0);
});
