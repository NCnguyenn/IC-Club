import { expect, test, type Page } from "@playwright/test";
import type { Order, OrderRequest } from "../../shared/orders";

const board = {
  id: "esp32", name: "ESP32 DevKit V1", image: "/assets/hero.jpg", altText: "Bo mạch",
  summary: "Bộ phát triển", details: "Dùng để thử nghiệm", categoryId: "boards", price: 120000,
  available: true, priceVersion: 1, quantity: 1, isSample: true, isIllustrative: true,
};
const saved: Order = {
  code: "DH-0001", name: "Nguyễn Phước Nghĩa", phone: "0123456789", note: "Gọi trước khi giao.",
  address: "12 Đường Mẫu, Cái Răng, Cần Thơ", method: "delivery", status: "PENDING",
  createdAt: "2026-12-20T07:30:00Z", total: 160000,
  items: [{ productId: board.id, name: board.name, price: 160000, quantity: 1 }],
};
const priceChange = { error: "Giá đã thay đổi.", reason: "price",
  changes: [{ productId: board.id, price: 160000, priceVersion: 2 }] };
const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name, exact: typeof name === "string" });
const place = (page: Page) => button(page, "Đặt hàng thử");
async function fits(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => [document.documentElement, ...document.querySelectorAll("dialog[open], form, main")]
    .every(el => el.scrollWidth <= el.clientWidth + 1))).toBe(true);
}

async function checkout(page: Page, direct = false, items = [board]) {
  const state = { account: "a", sent: [] as OrderRequest[], reads: 0, deny: false, downloadError: false,
    result: { order: saved }, handle: async () => ({ status: 201, json: { order: saved } } as
      { status: number; json: unknown } | null) };
  await page.route("**/api/**", async route => {
    const request = route.request();
    const url = new URL(request.url());
    const json = (value: unknown, status = 200) => route.fulfill({ json: value, status });
    switch (url.pathname) {
      case "/api/me": return json({ user: { id: state.account, fullName: "Khách hàng", role: "CUSTOMER",
        emailVerified: true, email: "demo@example.test" }, expiresAt: new Date(Date.now() + 3600000).toISOString() });
      case "/api/club": return json({ pickupAddress: "BTEC FPT Cần Thơ (Đường số 22, Cần Thơ)", members: [], address: "Cần Thơ" });
      case "/api/cart": return json({ items });
      case "/api/favorites": return json({ ids: [] });
      case "/api/products": return json(url.searchParams.has("id") ? board :
        { categories: [], products: [board], page: 1, total: 1, pageSize: 8 });
      case "/api/orders": {
        expect(request.headers()["x-account-id"]).toBe(state.account);
        if (request.method() === "GET") {
          expect(url.searchParams.get("code")).toBe(saved.code);
          state.reads++;
          if (state.deny) return json({}, 403);
          if (state.downloadError) return json({}, 503);
          return json(state.result);
        }
        expect(request.method()).toBe("POST");
        state.sent.push(request.postDataJSON());
        const response = await state.handle();
        return response ? route.fulfill(response) : route.abort();
      }
      default: return json({}, 404);
    }
  });
  await page.goto(direct ? "/cua-hang?id=esp32" : "/cua-hang");
  if (direct) await button(page, "Mua ngay").click();
  else {
    await button(page, "Giỏ hàng (" + items.length + ")").click();
    await button(page, "Thông tin nhận hàng").click();
  }
  await page.getByLabel(/Họ tên người nhận/).fill(saved.name);
  await page.getByLabel(/Số điện thoại/).fill(saved.phone);
  await page.getByLabel(/Địa chỉ giao hàng/).fill(saved.address);
  await page.getByLabel(/Ghi chú/).fill(saved.note);
  await page.getByRole("checkbox", { name: /xác nhận họ tên/ }).check();
  return state;
}

for (const width of [320, 390, 768, 1366]) {
  test("Chỉ chốt 160.000 ₫ sau khi khách duyệt lại ở " + width + " px", async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    const state = await checkout(page);
    state.handle = async () => state.sent.length <= 2 ? { status: 409, json: priceChange } : { status: 201, json: state.result };
    await fits(page);
    await place(page).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("Giá đã thay đổi");
    await expect(dialog).toContainText("120.000 ₫");
    await expect(dialog).toContainText("160.000 ₫");
    await expect(dialog).toContainText("40.000 ₫");
    await fits(page);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    expect(state.sent).toHaveLength(1);
    await expect(place(page)).toBeFocused();
    await place(page).click();
    await button(page, /Đồng ý giá mới/).click();
    await expect(page.locator("main")).toContainText("Đã nhận đơn thử");
    await expect(page.locator("main")).toContainText("Chờ xác nhận");
    await expect(page.locator("main")).toContainText("160.000 ₫");
    await expect(page.locator("main")).not.toContainText("120.000 ₫");
    await expect(page.locator("main")).toContainText("14:30");
    expect(state.sent).toHaveLength(3);
    expect(state.sent[0].items[0]).toMatchObject({ price: 120000, priceVersion: 1 });
    expect(state.sent[2]).toMatchObject({ source: "cart", name: saved.name, address: saved.address, confirmed: true,
      items: [{ productId: "esp32", price: 160000, priceVersion: 2, quantity: 1 }] });
    expect(state.sent[2]).not.toHaveProperty("total");
    await fits(page);
    await page.getByRole("link", { name: "Về cửa hàng" }).click();
    await expect(button(page, "Giỏ hàng (1)")).toBeVisible();
  });
}

test("Phân biệt hàng ẩn, hàng cần báo giá và hàng tăng giá cùng giỏ", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  const state = await checkout(page, false, [board, { ...board, id: "uno", name: "Arduino Uno" },
    { ...board, id: "mini", name: "Robot mini" }]);
  state.handle = async () => ({ status: 409, json: { reason: "unavailable", error: "Cần kiểm tra lại",
    changes: [...priceChange.changes, { productId: "uno", price: null, priceVersion: null },
      { productId: "mini", price: null, priceVersion: 2 }] } });
  await place(page).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("160.000 ₫");
  await expect(dialog).toContainText("Tạm ngừng bán");
  await expect(dialog).toContainText("Cần báo giá");
  await expect(dialog.getByText("Tổng mới")).toHaveCount(0);
  await expect(button(page, /Đồng ý/)).toHaveCount(0);
  await fits(page);
  await dialog.getByRole("button", { name: "Quay lại giỏ hàng" }).click();
  await expect(page.getByRole("dialog", { name: "Giỏ hàng" })).toBeVisible();
  expect(state.sent).toHaveLength(1);
});

test("CLB gỡ điểm nhận trong lúc nhập, chuyển về giao tận nơi không mất dữ liệu", async ({ page }) => {
  const state = await checkout(page);
  state.handle = async () => ({ status: 422, json: { error: "Chưa có địa điểm nhận hàng tại CLB." } });
  await page.getByLabel("Nhận tại CLB").check();
  await place(page).click();
  await expect(page.getByRole("alert")).toContainText("Chưa có địa điểm");
  await page.getByLabel("Giao tận nơi").check();
  await expect(page.getByLabel(/Địa chỉ giao hàng/)).toHaveValue(saved.address);
  await expect(page.getByRole("alert")).toHaveCount(0);
});

for (const close of ["Esc", "Đóng"]) {
  test(close + " cảnh báo hàng ngừng bán vẫn chặn gửi lại giỏ cũ", async ({ page }) => {
    const state = await checkout(page);
    state.handle = async () => ({ status: 409, json: { reason: "unavailable", error: "Sản phẩm ngừng bán",
      changes: [{ productId: "esp32", price: null, priceVersion: null }] } });
    await place(page).click();
    await expect(page.getByRole("dialog")).toContainText("Tạm ngừng bán");
    if (close === "Esc") await page.keyboard.press("Escape");
    else await button(page, "Đóng").click();
    await expect(place(page)).toHaveCount(0);
    await expect(page.getByLabel(/Họ tên người nhận/)).toHaveValue(saved.name);
    await page.getByLabel(/Họ tên người nhận/).press("Enter");
    await expect(page.getByRole("alert")).toContainText("Sản phẩm ngừng bán");
    await button(page, "Kiểm tra lại giỏ").click();
    await expect(page.getByRole("dialog", { name: "Giỏ hàng" })).toBeVisible();
    expect(state.sent).toHaveLength(1);
  });
}

test("Bỏ đặt và hàng cần báo giá không thể tạo đơn", async ({ page }) => {
  const state = await checkout(page);
  state.handle = async () => ({ status: 409, json: { reason: "unavailable", error: "Cần báo giá",
    changes: [{ productId: "esp32", price: null, priceVersion: 2 }] } });
  await place(page).click();
  await expect(page.getByRole("dialog")).toContainText("cần báo giá");
  await expect(button(page, /Đồng ý/)).toHaveCount(0);
  await button(page, "Bỏ đặt").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(button(page, "Giỏ hàng (1)")).toBeVisible();
  expect(state.sent).toHaveLength(1);
});

test("Mua ngay, nhận tại CLB, mất phản hồi và nhấn đúp chỉ dùng một mã lần đặt", async ({ page }) => {
  const state = await checkout(page, true);
  state.result.order = { ...saved, address: "Đường số 22, Cần Thơ", method: "pickup",
    total: 120000, items: [{ ...saved.items[0], price: 120000 }] };
  await page.getByLabel("Nhận tại CLB").check();
  state.handle = async () => state.sent.length === 1 ? null : { status: 200, json: state.result };
  await place(page).evaluate(el => { (el as HTMLButtonElement).click(); (el as HTMLButtonElement).click(); });
  await expect(page.getByRole("dialog")).toContainText("Mất kết nối");
  await button(page, "Kiểm tra lại đơn").click();
  await expect(page.locator("main")).toContainText(saved.code);
  await expect(page.locator("main")).toContainText("Đường số 22");
  await expect(page.locator("main")).not.toContainText("phí giao");
  expect(state.sent).toHaveLength(2);
  expect(state.sent[0].requestId).toMatch(/^[0-9a-f-]{36}$/);
  expect(state.sent[0]).toEqual(state.sent[1]);
  expect(state.sent[0]).toMatchObject({ source: "direct", method: "pickup", address: "BTEC FPT Cần Thơ (Đường số 22, Cần Thơ)" });
});

test("Quay lại từ liên hệ giữ lần đặt và phiếu sau khi kiểm tra lại cùng chủ", async ({ page }) => {
  const state = await checkout(page, true);
  state.handle = async () => state.sent.length === 1 ? null : { status: 200, json: state.result };
  await place(page).click();
  await expect(page.getByRole("dialog")).toContainText("Mất kết nối");
  async function back() {
    await page.evaluate(() => history.pushState(null, "", "#lien-he"));
    await Promise.all([page.waitForResponse("**/api/me"), page.goBack()]);
  }
  await back();
  await button(page, "Kiểm tra lại đơn").click({ timeout: 5000 });
  await expect(page.locator("main")).toContainText(saved.code);
  expect(state.sent).toHaveLength(2);
  expect(state.sent[0]).toEqual(state.sent[1]);
  await back();
  await expect(button(page, "Tải phiếu PDF")).toBeVisible();
  state.account = "b";
  await back();
  await expect(button(page, "Mua ngay")).toBeVisible();
  await expect(page.locator("main")).not.toContainText(saved.code);
});

test("Thử lại PDF kiểm tra chủ đơn, tải đúng mã và không gửi lại đơn", async ({ page }) => {
  const state = await checkout(page);
  state.downloadError = true;
  await place(page).click();
  await button(page, "Tải phiếu PDF").click();
  await expect(page.getByRole("alert")).toContainText("Chưa tải được PDF");
  state.downloadError = false;
  const download = page.waitForEvent("download");
  await button(page, "Thử tải lại PDF").click();
  const receipt = await download;
  expect(receipt.suggestedFilename()).toBe("DH-0001.pdf");
  expect(await receipt.failure()).toBeNull();
  expect(state.reads).toBe(2);
  expect(state.sent).toHaveLength(1);
  state.deny = true;
  await button(page, "Tải phiếu PDF").click();
  await expect(page.getByText(saved.code)).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText(saved.name);
});

test("Khách tải lại phiếu đã hủy, không còn báo chờ liên hệ", async ({page}) => {
  const state = await checkout(page);
  await place(page).click();
  await expect(page.locator("main")).toContainText("Chờ xác nhận");
  state.result.order = {...saved, status:"CANCELLED"};
  const download = page.waitForEvent("download");
  await button(page, "Tải phiếu PDF").click();
  await download;
  await expect(page.locator("main")).toContainText("Đã hủy");
  await expect(page.locator("main")).not.toContainText("CLB sẽ liên hệ");
  expect(state.sent).toHaveLength(1);
});

test("Ẩn tab giữa lúc gửi, kiểm tra lại đúng lần đặt khi cùng chủ, xóa khi đổi chủ", async ({ page }) => {
  const state = await checkout(page);
  let finish!: () => void;
  const pending = new Promise<void>(resolve => { finish = resolve; });
  state.handle = async () => { await pending; return { status: 201, json: state.result }; };
  await place(page).click();
  await expect.poll(() => state.sent.length).toBe(1);
  const visibility = (hidden: boolean) => page.evaluate(value => {
    Object.defineProperty(document, "hidden", { value, configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
  }, hidden);
  await visibility(true);
  finish();
  await visibility(false);
  await button(page, "Kiểm tra lại đơn").click();
  await expect(page.locator("main")).toContainText(saved.code);
  expect(state.sent[0]).toEqual(state.sent[1]);
  await visibility(true);
  state.account = "b";
  await visibility(false);
  await expect(button(page, "Giỏ hàng (1)")).toBeVisible();
  await expect(page.locator("main")).not.toContainText(saved.name);
  await expect(page.locator("main")).not.toContainText(saved.code);
});
