import { expect, test, type Page } from "@playwright/test";

const path = "/admin/san-pham";
const product = {
  id: "esp32", name: "ESP32 DevKit V1", price: 125000, version: 2, priceVersion: 1,
  categoryId: "boards", summary: "Bo mạch Wi-Fi", details: "Dùng lập trình.",
  isVisible: true, isIllustrative: true, isSample: true, image: "/assets/hero.jpg", altText: "Bo mạch",
};

async function mockApi(page: Page, role: "SUB_ADMIN" | "ADMIN" | "CUSTOMER" | null) {
  const state = {
    role, reads: [] as URLSearchParams[], writes: [] as FormData[], status: 200,
    item: { ...product }, total: 6, photoQuery: "?large",
  };
  await page.route("**/api/**", async route => {
    const request = route.request();
    const { pathname, searchParams } = new URL(request.url());
    if (pathname === "/api/me") {
      const user = { id: "a", role: state.role, emailVerified: true, email: "a@example.test", fullName: "Người thử" };
      return state.role
        ? route.fulfill({ json: { user, expiresAt: new Date(Date.now() + 3600000).toISOString() } })
        : route.fulfill({ status: 401, json: {} });
    }
    if (pathname === "/api/club") return route.fulfill({ status: 503, json: {} });
    if (pathname === "/api/cart") return route.fulfill({ json: { items: [] } });
    if (pathname === "/api/favorites") return route.fulfill({ json: { ids: [] } });
    if (pathname !== "/api/admin-products" && pathname !== "/api/products") return route.abort();
    if (request.method() !== "GET") {
      const body = new Response(new Uint8Array(request.postDataBuffer()!), { headers: request.headers() });
      state.writes.push(await body.formData());
      return route.fulfill({ status: state.status, json: state.status === 200 ? { id: product.id } : { error: "Lỗi" } });
    }
    state.reads.push(searchParams);
    if (searchParams.has("id")) return route.fulfill({ json: { ...state.item, image: product.image + state.photoQuery } });
    return route.fulfill({ json: {
      categories: [{ id: "boards", name: "Bo mạch" }], products: state.total ? [state.item] : [],
      page: Number(searchParams.get("page")), total: state.total, pageSize: 5,
    } });
  });
  return state;
}

async function checkWidths(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 390, 768, 1366]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
}

test("G02 · khung quản trị, hàng cần báo giá và bỏ lọc từ Tổng quan", async ({ page }) => {
  const state = await mockApi(page, "ADMIN");
  Object.assign(state.item, { price: null });
  await page.goto(path + "?status=quote&q=ESP");
  await expect(page.getByRole("link", { name: "Sản phẩm", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("link", { name: "Khách hàng" })).toBeVisible();
  await expect(page.getByRole("table")).toContainText("Cần báo giá");
  await expect(page.getByRole("button", { name: "Thêm sản phẩm" })).toHaveCSS("background-color", "rgb(255, 135, 38)");
  await expect(page.getByLabel("Trạng thái")).toHaveValue("quote");
  await expect(page.getByRole("searchbox")).toHaveValue("ESP");
  await page.getByRole("button", { name: "Thu gọn menu" }).click();
  state.total = 0;
  await page.getByRole("searchbox").fill("Không có");
  const reset = page.getByRole("button", { name: "Bỏ lọc" });
  await expect(reset).toBeVisible();
  state.total = 1;
  await reset.click();
  await expect(page.getByRole("table")).toBeVisible();
  expect(Object.fromEntries(state.reads.at(-1)!)).toMatchObject({ q: "", status: "all", page: "1" });
  await expect(page.getByRole("searchbox")).toBeFocused();
});

test("G02 · menu điện thoại cho Phó Admin, hủy ẩn và trở lại đúng sản phẩm", async ({ page }) => {
  const state = await mockApi(page, "SUB_ADMIN");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(path);
  await page.getByRole("button", { name: "Mở menu" }).click();
  await expect(page.getByRole("link", { name: "Khách hàng" })).toHaveCount(0);
  await page.keyboard.press("Escape");
  const more = page.getByRole("button", { name: "Thao tác với " + product.name });
  await more.press("Enter");
  await page.getByRole("dialog").getByRole("button", { name: "Ẩn sản phẩm" }).click();
  await expect(page.getByRole("dialog", { name: "Ẩn sản phẩm?" })).toContainText("Bo mạch");
  await expect(page.getByRole("button", { name: "Ẩn sản phẩm" })).toHaveCSS("background-color", "rgb(28, 24, 20)");
  await page.keyboard.press("Escape");
  await expect(more).toBeFocused();
  expect(state.writes).toHaveLength(0);
  await more.click();
  await page.getByRole("button", { name: "Sửa sản phẩm" }).click();
  await expect(page.getByLabel("Tên sản phẩm")).toHaveValue(product.name);
  await page.getByRole("button", { name: "Danh sách sản phẩm" }).click();
  await expect(more).toBeFocused();
});

test("G02 · làm mới khi thêm giữ ảnh, tên và trạng thái ẩn", async ({ page }) => {
  const state = await mockApi(page, "SUB_ADMIN");
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto(path);
  await page.getByRole("button", { name: "Thêm sản phẩm" }).click();
  const name = page.getByLabel("Tên sản phẩm");
  await name.fill("Mạch thử");
  await page.locator("input[type=file]").setInputFiles("web/public/assets/btec-ic-logo.png");
  await page.getByRole("button", { name: "Làm mới" }).click();
  await expect(page.getByText("Đã cập nhật danh mục.")).toBeVisible();
  await expect(name).toHaveValue("Mạch thử");
  await expect(page.getByAltText("Ảnh vừa chọn")).toBeVisible();
  await expect(page.getByRole("switch")).not.toBeChecked();
  expect(state.writes).toHaveLength(0);
});

test("G02 · đếm mô tả, làm mới khi sửa giữ nháp và đối chiếu bản mới", async ({ page }) => {
  const state = await mockApi(page, "ADMIN");
  await page.goto(path);
  await page.getByRole("button", { name: /^Sửa/ }).click();
  const summary = page.getByLabel("Mô tả ngắn");
  await summary.fill("Mạch thử");
  await expect(page.getByText("8 / 500", { exact: true })).toBeVisible();
  await page.getByLabel("Giá bán").clear();
  await expect(page.getByText("Khách có thể gửi yêu cầu báo giá.")).toBeVisible();
  state.item = { ...product, version: 3, details: "Mạch USB" };
  await page.getByRole("button", { name: "Làm mới" }).click();
  await page.getByRole("button", { name: "Xem bản mới" }).click();
  await expect(summary).toHaveValue("Mạch thử");
  await expect(page.getByLabel("Giá bán")).toHaveValue("");
  await expect(page.getByText("8 / 5.000", { exact: true })).toBeVisible();
  expect(state.writes).toHaveLength(0);
});

test("G02 · đổi giá kèm gia hạn URL ảnh chỉ hiện đối chiếu giá, không ghi đè nháp", async ({ page }) => {
  const state = await mockApi(page, "SUB_ADMIN");
  await page.goto(path);
  await page.getByRole("button", { name: /^Sửa/ }).click();
  const price = page.getByLabel("Giá bán");
  await price.fill("120000");
  state.photoQuery = "?updated";
  state.item = { ...product, version: 3, price: 140000, priceVersion: 2 };
  state.status = 409;
  await page.getByRole("button", { name: "Lưu thay đổi" }).click();
  await page.getByRole("button", { name: "Xem bản mới" }).click();
  await expect(page.getByText("Bản mới nhất có giá 140.000 ₫.")).toBeVisible();
  await expect(price).toHaveValue("120.000");
  await expect(page.locator("main img")).toHaveAttribute("src", /updated/);
  expect(state.writes).toHaveLength(1);
});

test("Giữ đích sau đăng nhập và chặn khách kể cả qua đường dẫn trực tiếp", async ({ page }) => {
  const state = await mockApi(page, null);
  await page.goto(path);
  await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
  expect(new URL(page.url()).searchParams.get("tiep")).toBe(path);
  state.role = "ADMIN";
  await page.evaluate(() => new BroadcastChannel("btec-auth").postMessage("changed"));
  await expect(page.getByRole("table")).toContainText(product.name);
  state.role = "CUSTOMER";
  await page.goto(path);
  await expect(page.getByRole("alert")).toContainText("không có quyền");
  await page.getByRole("button", { name: "Tài khoản" }).click();
  await expect(page.locator('a[href="/admin/san-pham"]')).toHaveCount(0);
  expect(state.reads).toHaveLength(1);
});

test("Phó Admin tìm, lọc, phân trang, xác nhận ẩn và hiện lại bằng bàn phím", async ({ page }) => {
  const state = await mockApi(page, "SUB_ADMIN");
  await page.goto("/tai-khoan");
  await page.getByRole("button", { name: "Tài khoản" }).click();
  await page.locator("header").getByRole("link", { name: "Quản lý sản phẩm" }).click();
  await expect(page.getByRole("table")).toContainText(product.name);
  await checkWidths(page);
  await page.getByRole("button", { name: "Trang sau" }).click();
  await expect(page.getByText("2 / 2")).toBeVisible();
  await page.getByRole("searchbox").fill("ESP");
  await page.getByLabel("Danh mục").selectOption("boards");
  await page.getByLabel("Trạng thái").selectOption("visible");
  const hide = page.getByRole("button", { name: /^Ẩn/ });
  await hide.press("Enter");
  expect(Object.fromEntries(state.reads.at(-1)!)).toMatchObject({
    q: "ESP", category: "boards", page: "1", pageSize: "5", status: "visible",
  });
  await page.keyboard.press("Escape");
  await expect(hide).toBeFocused();
  expect(state.writes).toHaveLength(0);
  await hide.press("Enter");
  state.item.isVisible = false;
  await page.getByRole("dialog").getByRole("button", { name: "Ẩn sản phẩm" }).click();
  await page.getByRole("button", { name: /^Hiện lại/ }).click();
  await expect.poll(() => state.writes.length).toBe(2);
  expect(Object.fromEntries(state.writes[0])).toEqual({ id: product.id, version: "2", isVisible: "false" });
  expect(state.writes[1].get("isVisible")).toBe("true");
});

test("Tạo mới mặc định ẩn, kiểm tra trường, giữ ảnh và giá trống khi thử lại", async ({ page }) => {
  const state = await mockApi(page, "SUB_ADMIN");
  await page.goto(path);
  const add = page.getByRole("button", { name: "Thêm sản phẩm" });
  await add.click();
  const visible = page.getByRole("switch", { name: "Hiện trên cửa hàng" });
  await expect(visible).not.toBeChecked();
  await checkWidths(page);
  await page.getByLabel("Tên sản phẩm").fill("Bộ thử");
  await page.getByLabel("Danh mục").selectOption("boards");
  const price = page.getByLabel("Giá bán");
  await price.fill("-1000");
  await page.getByLabel("Mô tả ngắn").fill("Dùng thử");
  await page.getByLabel("Mô tả chi tiết").fill("Kèm hướng dẫn.");
  const file = page.locator('input[type=file]');
  await file.setInputFiles({ name: "a.png", mimeType: "image/png", buffer: Buffer.alloc(2097153) });
  await add.click();
  await expect(page.getByText("Nhập số nguyên không âm hoặc để trống.")).toBeVisible();
  await expect(page.getByText(/Ảnh vượt quá 2 MB/)).toBeVisible();
  expect(state.writes).toHaveLength(0);
  await price.clear();
  await file.setInputFiles("web/public/assets/btec-ic-logo.png");
  state.status = 503;
  await add.click();
  await expect(page.getByRole("alert")).toContainText("Không thể lưu sản phẩm");
  await expect(page.getByLabel("Tên sản phẩm")).toHaveValue("Bộ thử");
  state.status = 200;
  await page.getByRole("button", { name: "Thử lại" }).click();
  await expect(page.getByRole("table")).toBeVisible();
  expect(state.writes).toHaveLength(2);
  expect(state.writes[0].get("createId")).toMatch(/^[a-f0-9-]{36}$/);
  expect(state.writes[1].get("createId")).toBe(state.writes[0].get("createId"));
  for (const data of state.writes) {
    expect(Object.fromEntries(data)).toMatchObject({ price: "", isVisible: "false", name: "Bộ thử" });
    expect((data.get("image") as File).name).toBe("btec-ic-logo.png");
  }
});

test("Không tạo lại khi mất phản hồi sau lần lưu thành công", async ({ page }) => {
  const state = await mockApi(page, "SUB_ADMIN");
  await page.goto(path);
  const add = page.getByRole("button", { name: "Thêm sản phẩm" });
  await add.click();
  await page.getByLabel("Tên sản phẩm").fill("Bộ thử");
  await page.getByLabel("Danh mục").selectOption("boards");
  await page.getByLabel("Mô tả ngắn").fill("Dòng một\nDòng hai");
  await page.getByLabel("Mô tả chi tiết").fill("Kèm hướng dẫn.");
  await page.locator("input[type=file]").setInputFiles("web/public/assets/btec-ic-logo.png");
  state.status = 503;
  await add.click();
  await expect(page.getByRole("alert")).toContainText("Không thể lưu");
  state.status = 409;
  await page.getByRole("button", { name: "Thử lại" }).click();
  await expect(page.getByRole("alert")).toContainText("Yêu cầu này đã được lưu");
  await expect(add).toBeDisabled();
  await page.getByRole("button", { name: "Về danh sách" }).click();
  await expect(page.getByRole("table")).toBeVisible();
  expect(state.writes).toHaveLength(2);
});

test("Đối chiếu xung đột giữ bản nháp, chỉ gửi lại sau khi xem bản mới", async ({ page }) => {
  const state = await mockApi(page, "ADMIN");
  await page.goto(path);
  await page.getByRole("button", { name: /^Sửa/ }).click();
  await expect(page.locator("main img")).toHaveAttribute("src", /large/);
  await checkWidths(page);
  const price = page.getByLabel("Giá bán");
  await expect(price).toHaveValue("125.000");
  await price.fill("135000");
  state.item = { ...product, price: 140000, version: 3, details: "Nội dung mới" };
  state.status = 409;
  const save = page.getByRole("button", { name: "Lưu thay đổi" });
  await save.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("135.000 ₫");
  await expect(dialog).toContainText("140.000 ₫");
  await dialog.getByRole("button", { name: "Xem bản mới" }).click();
  await expect(page.getByRole("complementary", { name: "Bản mới" })).toContainText("Nội dung mới");
  await expect(page.getByLabel("Mô tả chi tiết")).toHaveValue("Nội dung mới");
  await expect(price).toHaveValue("135.000");
  expect(state.writes).toHaveLength(1);
  expect(state.writes[0].has("image")).toBe(false);
  expect(state.writes[0].has("createId")).toBe(false);
  expect(Object.fromEntries(state.writes[0])).toMatchObject({ price: "135000", version: "2" });
  state.status = 403;
  await save.click();
  await expect(page.getByRole("alert")).toContainText("không có quyền");
  await expect(price).toHaveCount(0);
  expect(state.writes[1].get("version")).toBe("3");
});

test("Làm mới quản trị đặt lại chu kỳ và đồng bộ khi có mạng", async ({ page, context }) => {
  await page.clock.install();
  const state = await mockApi(page, "ADMIN");
  await page.goto(path);
  await expect(page.getByRole("table")).toBeVisible();
  await page.clock.fastForward(40000);
  state.total = 0;
  await page.getByRole("button", { name: "Làm mới" }).click();
  await expect(page.getByText("Không tìm thấy sản phẩm.")).toBeVisible();
  await page.clock.fastForward(40000);
  expect(state.reads).toHaveLength(2);
  await page.clock.fastForward(21000);
  await expect.poll(() => state.reads.length).toBe(3);
  await context.setOffline(true);
  await page.clock.fastForward(61000);
  expect(state.reads).toHaveLength(3);
  state.total = 1;
  await context.setOffline(false);
  await expect(page.getByRole("table")).toBeVisible();
  expect(state.reads).toHaveLength(4);
});

test("Khách đọc lại giá khi làm mới và bỏ sản phẩm đã ẩn khi quay lại", async ({ page }) => {
  const state = await mockApi(page, "CUSTOMER");
  await page.goto("/cua-hang");
  await expect(page.getByRole("article")).toContainText("125.000 ₫");
  state.item.price = 140000;
  await page.getByRole("button", { name: "Làm mới" }).click();
  await expect(page.getByRole("article")).toContainText("140.000 ₫");
  state.total = 0;
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })));
  await expect(page.getByText("Không tìm thấy sản phẩm.")).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(0);
});

test("Mất mạng không xóa bản đang sửa, hết phiên xóa cả biểu mẫu", async ({ page, context }) => {
  const state = await mockApi(page, "ADMIN");
  await page.goto(path);
  await page.getByRole("button", { name: /^Sửa/ }).click();
  const name = page.getByLabel("Tên sản phẩm");
  await name.fill("Tên đang sửa");
  await context.setOffline(true);
  await expect(name).toHaveValue("Tên đang sửa");
  await context.setOffline(false);
  await expect(name).toHaveValue("Tên đang sửa");
  state.role = null;
  await page.evaluate(() => new BroadcastChannel("btec-auth").postMessage("expired"));
  await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
  await expect(name).toHaveCount(0);
  await expect(page.locator(".product-editor")).toHaveCount(0);
});

async function changeTab(page: Page, hidden: boolean) {
  await page.evaluate(value => {
    Object.defineProperty(document, "hidden", { configurable: true, value });
    document.dispatchEvent(new Event("visibilitychange"));
  }, hidden);
}

test("Biểu mẫu đang mở phát hiện mất quyền từ thiết bị khác", async ({ page }) => {
  await page.clock.install();
  const state = await mockApi(page, "SUB_ADMIN");
  await page.goto(path);
  await page.getByRole("button", { name: "Thêm sản phẩm" }).click();
  const name = page.getByLabel("Tên sản phẩm");
  await name.fill("Chỉ ở ban chủ nhiệm");
  await page.clock.fastForward(61000);
  await expect(name).toHaveValue("Chỉ ở ban chủ nhiệm");
  state.role = "CUSTOMER";
  await page.clock.fastForward(61000);
  await expect(name).toHaveCount(0);
  await expect(page.getByRole("alert")).toContainText("không có quyền");
});

test("Tạm ngắt lúc lưu rồi mất mạng khi quay lại vẫn giữ bản nháp và tệp đến khi kiểm tra được phiên", async ({ page, context }) => {
  await mockApi(page, "ADMIN");
  await page.goto(path);
  await page.getByRole("button", { name: /^Sửa/ }).click();
  const name = page.getByLabel("Tên sản phẩm");
  await name.fill("Mạch đang thử");
  await page.locator("input[type=file]").setInputFiles("web/public/assets/btec-ic-logo.png");
  const save = page.getByRole("button", { name: "Lưu thay đổi" });
  let release!: () => void;
  const hold = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/api/admin-products", async route => {
    await hold;
    await route.abort();
  }, {times:1});
  await save.click();
  await expect(page.getByText("Đang lưu…")).toBeVisible();
  await changeTab(page,true);
  release();
  await context.setOffline(true);
  await changeTab(page,false);
  await expect(name).toBeHidden();
  await context.setOffline(false);
  await expect(name).toHaveValue("Mạch đang thử");
  await expect(page.getByAltText("Ảnh vừa chọn")).toBeVisible();
  await expect(save).toBeEnabled();
  await save.click();
  await expect(page.getByRole("table")).toBeVisible();
});

test("Quay lại tab chỉ khôi phục bản nháp cho cùng tài khoản và vai trò", async ({ page }) => {
  const state = await mockApi(page, "SUB_ADMIN");
  await page.goto(path);
  await page.getByRole("button", { name: /^Sửa/ }).click();
  const name = page.getByLabel("Tên sản phẩm");
  await name.fill("Tên đang sửa");
  await page.locator("input[type=file]").setInputFiles("web/public/assets/btec-ic-logo.png");
  await changeTab(page,true);
  await expect(name).toBeHidden();
  await changeTab(page,false);
  await expect(name).toHaveValue("Tên đang sửa");
  await expect(page.getByAltText("Ảnh vừa chọn")).toBeVisible();
  await changeTab(page,true);
  state.role = "ADMIN";
  await changeTab(page,false);
  await expect(page.getByRole("table")).toBeVisible();
  await expect(name).toHaveCount(0);
});
