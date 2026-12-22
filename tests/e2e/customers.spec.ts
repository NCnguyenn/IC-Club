import { expect, test, type Page, type Route } from "@playwright/test";

const path = "/admin/khach-hang";
const first = "?page=1&pageSize=10";
const customer = {
  fullName: "Nguyễn Như Ý",
  email: "nguyen.nhu.y.dia.chi.email.thu.nghiem.dai@example.test",
  createdAt: "2026-12-16T18:05:00.000Z",
};

async function mockApi(page: Page, role: "ADMIN" | "SUB_ADMIN" | "CUSTOMER" | null) {
  const state = { role, reads: [] as string[], checks: 0, total: 11 };
  await page.context().route("**/api/**", route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.pathname === "/api/me") {
      if (request.method() === "DELETE") {
        state.role = null;
        return route.fulfill({ json: {} });
      }
      state.checks++;
      if (!state.role) return route.fulfill({ status: 401, json: {} });
      const user = { id: "a", fullName: "Người thử", email: "a@example.test", role: state.role, emailVerified: true };
      return route.fulfill({ json: { user, expiresAt: new Date(Date.now() + 3600000).toISOString() } });
    }
    if (url.pathname !== "/api/admin-customers" || request.method() !== "GET") return route.abort();
    state.reads.push(url.search);
    const index = Number(url.searchParams.get("page"));
    const customers = index === 1 ? Array.from({ length: 10 }, (_, i) => i === 0 ? customer :
      { ...customer, fullName: "Người " + i, email: i + "@example.test" }) :
      state.total > 10 ? [{ ...customer, fullName: "Khách cuối", email: "last@example.test" }] : [];
    return route.fulfill({ json: { customers, page: index, pageSize: 10, total: state.total } });
  });
  return state;
}

async function expectPrivateDataCleared(page: Page) {
  await expect(page.locator("body")).not.toContainText(customer.email);
  await expect(page.locator("body")).not.toContainText("11 khách hàng");
  await expect(page.locator("table")).toHaveCount(0);
}

test("Guest giữ đích nội bộ qua đăng nhập và chỉ mở trang khách hàng đã cho phép", async ({ page }) => {
  const state = await mockApi(page, null);
  await page.goto(path + "?nguon=a#ds");
  await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
  expect(new URL(page.url()).searchParams.get("tiep")).toBe(path + "?nguon=a");
  expect(new URL(page.url()).hash).toBe("#ds");
  expect(state.reads).toHaveLength(0);
  state.role = "ADMIN";
  await page.evaluate(() => new BroadcastChannel("btec-auth").postMessage("changed"));
  await expect(page.getByText(customer.email)).toBeVisible();
  await expect(page).toHaveURL(path + "?nguon=a#ds");
  await page.goto("/dang-nhap?tiep=" + encodeURIComponent(path + "/khac"));
  await expect(page).toHaveURL("/");
  expect(state.reads).toEqual([first]);
});

for (const role of ["SUB_ADMIN", "CUSTOMER"] as const) {
  test(role + " không có lối vào, không gọi danh sách kể cả qua URL trực tiếp", async ({ page }) => {
    const state = await mockApi(page, role);
    await page.goto("/tai-khoan");
    await expect(page.getByRole("heading", { name: "Tài khoản" })).toBeVisible();
    await expect(page.locator('a[href="/admin/khach-hang"]')).toHaveCount(0);
    await page.goto(path);
    await expect(page.getByRole("alert")).toContainText("không có quyền");
    await expect(page).toHaveURL("/tai-khoan");
    await expectPrivateDataCleared(page);
    expect(state.reads).toHaveLength(0);
  });
}

test("Danh bạ dùng menu quản trị, giữ thông tin và phân trang trên điện thoại", async ({page}) => {
  await mockApi(page, "ADMIN");
  await page.goto(path);
  const current = page.getByRole("navigation", {name:"Quản lý",exact:true}).getByRole("link", {name:"Khách hàng"});
  await expect(current).toHaveAttribute("aria-current","page");
  await expect(page.getByText("Chỉ Admin chính")).toBeVisible();
  await expect(page.getByRole("row").filter({hasText:customer.email})).toContainText("NÝ");
  await page.setViewportSize({width:320,height:740});
  await page.getByRole("button",{name:"Mở menu"}).click();
  await expect(current).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button",{name:"Trang sau"}).click();
  await expect(page.getByText("Khách cuối")).toBeVisible();
  await expect(page.getByRole("navigation",{name:"Phân trang"})).toContainText("2 / 2");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("Admin xem ba cột, giờ Việt Nam và chuyển trang trên các cỡ màn hình", async ({ page }) => {
  const state = await mockApi(page, "ADMIN");
  await page.goto("/tai-khoan");
  await page.getByRole("link", { name: "Danh sách khách hàng" }).click();
  await expect(page).toHaveURL(path);
  await expect(page.getByText(customer.email)).toBeVisible();
  await expect(page.getByText(customer.fullName)).toBeVisible();
  await expect(page.getByText("17/12/2026").first()).toBeVisible();
  await expect(page.getByRole("columnheader")).toHaveCount(3);
  await expect(page.getByRole("table")).not.toContainText(/Tư cách|Thành viên|MSSV|Chuyên ngành/);
  await expect(page.getByText("11 khách hàng", { exact: true })).toBeVisible();
  await expect(page.getByRole("navigation", {name:"Phân trang"})).toContainText("Hiển thị 1–10 trong 11 khách hàng");
  for (const width of [320, 390, 768, 1366]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(page.getByText(customer.email)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  const prev = page.getByRole("button", { name: "Trang trước" });
  const next = page.getByRole("button", { name: "Trang sau" });
  await expect(prev).toBeDisabled();
  await next.click();
  await expect(page.getByText("Khách cuối")).toBeVisible();
  await expect(next).toBeDisabled();
  await prev.click();
  await expect(page.getByText(customer.email)).toBeVisible();
  expect(state.reads).toEqual([first, "?page=2&pageSize=10", first]);
});

test("Tải lại trang cuối hợp lệ khi số khách giảm từ 11 xuống 10", async ({ page }) => {
  const state = await mockApi(page, "ADMIN");
  await page.goto(path);
  await page.getByRole("button", { name: "Trang sau" }).click();
  await expect(page.getByText("Khách cuối")).toBeVisible();
  state.total = 10;
  await page.getByRole("button", { name: "Làm mới" }).click();
  await expect(page.getByText("10 khách hàng")).toBeVisible();
  await expect(page.getByText("2 / 1")).toHaveCount(0);
  await expect(page.getByText(customer.email)).toBeVisible();
  expect(state.reads).toEqual([first, "?page=2&pageSize=10", "?page=2&pageSize=10", first]);
});

test("Hiện trạng thái tải, lỗi an toàn, thử lại và danh sách trống", async ({ page }) => {
  await mockApi(page, "ADMIN");
  const pending: Route[] = [];
  await page.route("**/api/admin-customers?*", route => { pending.push(route); });
  await page.goto(path);
  await expect(page.getByRole("status")).toContainText("Đang tải");
  await expect.poll(() => pending.length).toBe(1);
  await pending[0].fulfill({ status: 500, json: { error: customer.email } });
  await expect(page.getByRole("alert")).toContainText("Chưa thể tải");
  await expectPrivateDataCleared(page);
  await page.getByRole("button", { name: "Thử lại" }).click();
  await expect.poll(() => pending.length).toBe(2);
  await pending[1].fulfill({ json: { customers: [], page: 1, pageSize: 10, total: 0 } });
  await expect(page.getByText("Chưa có khách hàng.")).toBeVisible();
});

test("Không hiện dữ liệu khi ngày đăng ký không hợp lệ", async ({ page }) => {
  await mockApi(page, "ADMIN");
  await page.route("**/api/admin-customers?*", route => route.fulfill({
    json: { customers: [{ ...customer, createdAt: "?" }], page: 1, pageSize: 10, total: 1 },
  }));
  await page.goto(path);
  await expect(page.getByRole("alert")).toContainText("Chưa thể tải");
  await expectPrivateDataCleared(page);
});

for (const status of [401, 403]) {
  test(status + " xóa dữ liệu khi làm mới, kiểm tra lại phiên một lần", async ({ page }) => {
    const state = await mockApi(page, "ADMIN");
    await page.goto(path);
    await expect(page.getByText(customer.email)).toBeVisible();
    await page.route("**/api/admin-customers?*", route => route.fulfill({ status }));
    if (status === 401) state.role = null;
    await page.getByRole("button", { name: "Làm mới" }).click();
    if (status === 401) await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
    else await expect(page).toHaveURL("/tai-khoan");
    await expectPrivateDataCleared(page);
    expect(state.checks).toBe(2);
  });
}

for (const status of [401, 403]) {
  test(`Polling gửi ETag, giữ bảng khi 304, tải mới thủ công và xóa bảng khi ${status}`, async ({ page }) => {
    await page.clock.install();
    const state = await mockApi(page, "ADMIN");
    const conditions: (string | undefined)[] = [];
    await page.route("**/api/admin-customers?*", route => {
      conditions.push(route.request().headers()["if-none-match"]);
      if (conditions.length === 2) return route.fulfill({ status: 304 });
      if (conditions.length === 4) return route.fulfill({ status });
      return route.fulfill({
        headers: { ETag: conditions.length === 1 ? '"v1"' : '"v2"' },
        json: { customers: [customer], page: 1, pageSize: 10, total: 1 },
      });
    });
    await page.goto(path);
    await expect(page.getByText(customer.email)).toBeVisible();
    const refresh = page.getByRole("button", { name: "Làm mới" });
    await page.clock.fastForward(61000);
    await expect.poll(() => conditions.length).toBe(2);
    expect(conditions).toEqual([undefined, '"v1"']);
    await expect(refresh).toBeEnabled();
    await expect(page.getByText(customer.email)).toBeVisible();
    await refresh.click();
    await expect.poll(() => conditions.length).toBe(3);
    await expect(refresh).toBeEnabled();
    state.role = status === 401 ? null : "SUB_ADMIN";
    await page.clock.fastForward(61000);
    if (status === 401) await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
    else await expect(page).toHaveURL("/tai-khoan");
    await expectPrivateDataCleared(page);
    expect(conditions).toEqual([undefined, '"v1"', undefined, '"v2"']);
    expect(state.checks).toBe(2);
  });
}

test("Mất mạng ẩn bảng và chỉ hiển thị lại sau khi máy chủ xác nhận mốc cũ", async ({ page, context }) => {
  await mockApi(page, "ADMIN");
  const pending: Route[] = [];
  await page.route("**/api/admin-customers?*", route => { pending.push(route); });
  await page.goto(path);
  await expect.poll(() => pending.length).toBe(1);
  await pending[0].fulfill({
    headers: { ETag: '"page-1"' },
    json: { customers: [customer], page: 1, pageSize: 10, total: 1 },
  });
  await expect(page.getByText(customer.email)).toBeVisible();
  await context.setOffline(true);
  await expectPrivateDataCleared(page);
  await context.setOffline(false);
  await expect.poll(() => pending.length).toBe(2);
  await expectPrivateDataCleared(page);
  expect(pending[1].request().headers()["if-none-match"]).toBe('"page-1"');
  await pending[1].fulfill({ status: 304 });
  await expect(page.getByText(customer.email)).toBeVisible();
});

test("Ẩn tab xóa bảng, khi quay lại kiểm tra quyền đã thu hồi", async ({ page }) => {
  const state = await mockApi(page, "ADMIN");
  await page.goto(path);
  await expect(page.getByText(customer.email)).toBeVisible();
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expectPrivateDataCleared(page);
  state.role = "SUB_ADMIN";
  await page.evaluate(() => {
    Reflect.deleteProperty(document, "hidden");
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(page.getByRole("alert")).toContainText("không có quyền");
  expect(state.reads).toEqual([first]);
});

test("Mở lại tab khi mất mạng, có mạng tự kiểm tra phiên rồi tải danh sách đúng một lần", async ({ page, context }) => {
  const state = await mockApi(page, "ADMIN");
  await page.goto(path);
  await expect(page.getByText(customer.email)).toBeVisible();
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expectPrivateDataCleared(page);
  await context.setOffline(true);
  await page.route("**/api/me", route => route.abort("internetdisconnected"));
  await page.evaluate(() => {
    Reflect.deleteProperty(document, "hidden");
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(page.getByRole("alert")).toBeVisible();
  await expectPrivateDataCleared(page);
  await page.unroute("**/api/me");
  await context.setOffline(false);
  await expect(page.getByText(customer.email)).toBeVisible();
  expect(state.checks).toBe(2);
  expect(state.reads).toEqual([first, first]);
});

test("Mất mạng giữa lúc kiểm tra phiên thì tự đồng bộ một lần khi kết nối lại", async ({ page, context }) => {
  const state = await mockApi(page, "ADMIN");
  await page.goto(path);
  await expect(page.getByText(customer.email)).toBeVisible();
  const pending: Route[] = [];
  await page.route("**/api/me", route => { pending.push(route); }, { times: 1 });
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })));
  await expect.poll(() => pending.length).toBe(1);
  await context.setOffline(true);
  await pending[0].abort("internetdisconnected");
  await expect(page.getByRole("alert")).toBeVisible();
  await expectPrivateDataCleared(page);
  await context.setOffline(false);
  await expect(page.getByText(customer.email)).toBeVisible();
  expect(state.reads).toEqual([first, first]);
  expect(state.checks).toBe(2);
});

test("Làm mới đặt lại chu kỳ 60 giây, dừng khi mất mạng hoặc rời trang", async ({ page, context }) => {
  await page.clock.install();
  const state = await mockApi(page, "ADMIN");
  await page.goto(path);
  await expect(page.getByText(customer.email)).toBeVisible();
  await page.clock.fastForward(40000);
  expect(state.reads).toHaveLength(1);
  await page.getByRole("button", { name: "Làm mới" }).click();
  await expect.poll(() => state.reads.length).toBe(2);
  await page.clock.fastForward(40000);
  expect(state.reads).toHaveLength(2);
  await page.clock.fastForward(21000);
  await expect.poll(() => state.reads.length).toBe(3);
  await context.setOffline(true);
  await expectPrivateDataCleared(page);
  await page.clock.fastForward(61000);
  expect(state.reads).toHaveLength(3);
  await context.setOffline(false);
  await expect(page.getByText(customer.email)).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
  await page.clock.fastForward(30000);
  await expect(page.getByRole("button", { name: "Làm mới" })).toBeEnabled();
  await page.getByRole("link", { name: "Tài khoản" }).click();
  await expect(page.getByRole("heading", { name: "Tài khoản" })).toBeVisible();
  await page.clock.fastForward(61000);
  expect(state.reads).toHaveLength(4);
});

test("Đăng xuất tab khác khi còn yêu cầu đang chờ không làm hiện lại dữ liệu", async ({ page, context }) => {
  await mockApi(page, "ADMIN");
  await page.goto(path);
  await expect(page.getByText(customer.email)).toBeVisible();
  const pending: Route[] = [];
  await page.route("**/api/admin-customers?*", route => { pending.push(route); });
  await page.getByRole("button", { name: "Làm mới" }).click();
  await expect.poll(() => pending.length).toBe(1);
  const other = await context.newPage();
  await other.goto("/tai-khoan");
  await other.getByRole("button", { name: "Đăng xuất" }).click();
  await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
  await pending[0].fulfill({ json: { customers: [customer], page: 1, pageSize: 10, total: 1 } });
  await expectPrivateDataCleared(page);
});
