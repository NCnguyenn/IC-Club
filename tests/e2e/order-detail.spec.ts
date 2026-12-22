import { expect, test, type Page } from "@playwright/test";
import type { Order } from "../../shared/orders";

const saved: Order = {
  code: "DH-0012", createdAt: "2026-12-20T08:18:00Z", status: "PENDING",
  name: "Nguyễn Minh An", phone: "0000000012", note: "Gọi trước khi giao.",
  method: "delivery", address: "12 Đường Mẫu, Cái Răng, Cần Thơ", total: 230000,
  items: [
    { productId: "esp", name: "ESP32 DevKit V1", quantity: 1, price: 160000 },
    { productId: "sensor", name: "Cảm biến DHT11", quantity: 2, price: 35000 },
  ],
};
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

async function openOrder(page: Page, initial: Order = saved) {
  const state = { order: initial, sent: [] as unknown[], reads: 0, failure: 0, wait: Promise.resolve() };
  await page.route("**/api/**", async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.pathname === "/api/me") return route.fulfill({ json: {
      user: { id: "staff", fullName: "Phó Admin", role: "SUB_ADMIN", emailVerified: true, email: "staff@example.test" },
      expiresAt: new Date(Date.now() + 3600000).toISOString(),
    } });
    if (url.pathname !== "/api/admin-orders") return route.fulfill({ status: 404, json: {} });
    expect(request.headers()["x-account-id"]).toBe("staff");
    if (request.method() === "POST") return route.fulfill({ json: { orders: [state.order], page: 1, total: 1, pageSize: 5, cursor:0 } });
    if (request.method() === "GET") {
      state.reads++;
      expect(url.searchParams.get("code")).toBe(saved.code);
    } else {
      expect(request.method()).toBe("PATCH");
      const patch = request.postDataJSON();
      state.sent.push(patch);
      await state.wait;
      if (state.failure) return route.fulfill({ status: state.failure, json: { error: "Chưa cập nhật được đơn." } });
      state.order = { ...state.order, status: patch.status };
    }
    return route.fulfill({ json: { order: state.order } });
  });
  await page.goto("/admin/don-hang");
  const detail = button(page, "Chi tiết " + saved.code);
  await expect(detail).toBeVisible();
  await detail.click();
  await expect(page.getByRole("heading", { name: "Đơn " + saved.code })).toBeVisible();
  return state;
}

async function fits(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => [document.documentElement, ...document.querySelectorAll("main, dialog[open], :has(> table), table, tbody td")]
    .every(el => el.scrollWidth <= el.clientWidth + 1))).toBe(true);
  expect(await page.locator("main :is(button, a)").evaluateAll(controls => controls.every(control => {
    const { width, height } = control.getBoundingClientRect();
    return width >= 44 && height >= 44;
  }))).toBe(true);
}

for (const width of [320, 390, 768, 1366]) {
  test("Phó Admin xem giá đã chốt, xác nhận và hoàn thành ở " + width + " px", async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    const state = await openOrder(page);
    const main = page.locator("main");
    for (const text of [saved.name, saved.address, saved.note, "15:18", "20/12/2026", "Giao tận nơi",
      "Chưa bao gồm phí giao hàng.", "ESP32 DevKit V1", "Cảm biến DHT11", "35.000 ₫", "70.000 ₫", "160.000 ₫",
      "230.000 ₫", "Chưa liên hệ được? Giữ đơn ở trạng thái chờ."]) await expect(main).toContainText(text);
    await expect(page.getByRole("link", { name: "Gọi điện" })).toHaveAttribute("href", "tel:" + saved.phone);
    await expect(main.getByText("0000 000 012")).toBeVisible();
    await expect(button(page, "Hoàn thành")).toHaveCount(0);
    await fits(page);
    const recipient = (await main.getByText(saved.name).boundingBox())!;
    const items = (await main.getByRole("table", { name: "Sản phẩm" }).boundingBox())!;
    if (width >= 768) expect(items.x + items.width).toBeLessThan(recipient.x);
    else expect(recipient.y + recipient.height).toBeLessThan(items.y);
    const confirm = button(page, "Xác nhận đơn");
    expect((await button(page, "Hủy đơn").boundingBox())!.y).toBe((await confirm.boundingBox())!.y);
    const dialog = page.getByRole("dialog");
    await confirm.click();
    await expect(dialog).toHaveAccessibleName("Xác nhận đơn DH-0012?");
    await expect(dialog).toContainText("đã liên hệ với khách");
    await expect(button(page, "Quay lại")).toBeFocused();
    const submit = dialog.getByRole("button", { name: "Xác nhận đơn" });
    expect((await button(page, "Quay lại").boundingBox())!.y).toBe((await submit.boundingBox())!.y);
    await fits(page);
    await page.keyboard.press("Escape");
    await expect(confirm).toBeFocused();
    expect(state.sent).toHaveLength(0);
    await confirm.click();
    let finish!: () => void;
    state.wait = new Promise(resolve => { finish = resolve; });
    await submit.evaluate(el => {
      (el as HTMLButtonElement).click();
      (el as HTMLButtonElement).click();
    });
    await expect.poll(() => state.sent.length).toBe(1);
    await expect(button(page, "Hủy đơn")).toBeDisabled();
    finish();
    await expect(main).toContainText("Đã xác nhận");
    await expect(confirm).toHaveCount(0);
    await button(page, "Hoàn thành").click();
    await expect(dialog).toHaveAccessibleName("Hoàn thành đơn DH-0012?");
    await expect(dialog).toContainText("Chỉ hoàn thành khi khách đã nhận hàng.");
    await fits(page);
    await dialog.getByRole("button", { name: "Hoàn thành" }).click();
    await expect(main).toContainText("Khách đã nhận hàng");
    await expect(main).toContainText("Không thể đổi trạng thái.");
    await expect(main.getByRole("button", { name: /Hoàn thành|Hủy đơn|Xác nhận đơn/ })).toHaveCount(0);
    expect(state.sent).toEqual([
      { code: saved.code, expectedStatus: "PENDING", status: "CONFIRMED" },
      { code: saved.code, expectedStatus: "CONFIRMED", status: "COMPLETED" },
    ]);
    await fits(page);
  });
}

test("Tên dài và số tiền lớn không tràn khi thu hẹp màn hình", async ({ page }) => {
  const item = { ...saved.items[0], name: "ESP32".repeat(20), price: 2147483647, quantity: 99 };
  await openOrder(page, { ...saved, name: "An".repeat(40), note: "a".repeat(250),
    items: [item], total: item.price * item.quantity });
  for (const width of [1024, 768, 320]) {
    await page.setViewportSize({ width, height: 720 });
    await fits(page);
    await expect(page.getByRole("cell", { name: "212.600.881.053 ₫" })).toBeVisible();
  }
});

for (const status of ["PENDING", "CONFIRMED"] as const) {
  test("Hủy đơn " + status + " nhận tại CLB phải xác nhận và vẫn xem được thông tin", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    const state = await openOrder(page, { ...saved, status, method: "pickup", address: "Tại CLB", note: "" });
    const main = page.locator("main");
    await expect(main).toContainText("Nhận tại CLB");
    await expect(main).not.toContainText("phí giao");
    await expect(main).not.toContainText("Ghi chú");
    await button(page, "Hủy đơn").click();
    const dialog = page.getByRole("dialog", { name: "Hủy đơn DH-0012?" });
    await expect(dialog).toContainText("không thể hoàn tác");
    await expect(button(page, "Giữ đơn")).toBeFocused();
    await fits(page);
    await button(page, "Giữ đơn").click();
    await expect(button(page, "Hủy đơn")).toBeFocused();
    expect(state.sent).toHaveLength(0);
    await button(page, "Hủy đơn").click();
    await button(page, "Xác nhận hủy").click();
    await expect(main).toContainText("Đơn đã hủy");
    await expect(main).toContainText("Chỉ xem lại thông tin đơn.");
    await expect(main).toContainText("230.000 ₫");
    await expect(main.getByRole("button", { name: /Hoàn thành|Hủy đơn|Xác nhận đơn/ })).toHaveCount(0);
    expect(state.sent).toEqual([{ code: saved.code, expectedStatus: status, status: "CANCELLED" }]);
  });
}

for (const dismiss of [true, false]) {
  test("Đơn đã thay đổi chỉ tiếp tục sau khi tải lại " + (dismiss ? "từ trang" : "từ cảnh báo"), async ({ page }) => {
    await page.setViewportSize({ width: dismiss ? 1366 : 320, height: 700 });
    const state = await openOrder(page);
    state.failure = 409;
    state.order = { ...saved, status: "CONFIRMED" };
    const reads = state.reads;
    await button(page, "Hủy đơn").click();
    await button(page, "Xác nhận hủy").click();
    const warning = page.getByRole("dialog", { name: /Đơn đã thay đổi/ });
    await expect(warning).toContainText("Người khác vừa cập nhật đơn này.");
    await expect(page.locator("main [role=alert]")).toBeHidden();
    await expect(warning.getByRole("button", { name: "Xác nhận hủy" })).toHaveCount(0);
    await fits(page);
    if (dismiss) {
      await button(page, "Đóng").click();
      await expect(page.getByRole("alert")).toBeFocused();
      await expect(button(page, "Hủy đơn")).toBeDisabled();
      await expect(button(page, "Xác nhận đơn")).toBeDisabled();
    }
    await button(page, dismiss ? "Làm mới" : "Tải lại đơn").click();
    await expect(warning).toHaveCount(0);
    await expect(button(page, "Hoàn thành")).toBeEnabled();
    expect(state.sent).toHaveLength(1);
    expect(state.reads).toBe(reads + 1);
  });
}

test("Sao chép đúng số cho Zalo thủ công và báo khi trình duyệt từ chối", async ({ page }) => {
  await openOrder(page);
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { configurable: true,
    value: { writeText: (phone: string) => { document.body.dataset.copied = phone; } } }));
  await button(page, "Sao chép số").click();
  await expect(page.locator("body")).toHaveAttribute("data-copied", saved.phone);
  await expect(page.locator("main")).toContainText("Đã sao chép");
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { value: undefined }));
  await button(page, "Sao chép số").click();
  await expect(page.locator("main")).toContainText("sao chép thủ công");
});

test("Lỗi lưu hiện thông báo và không tự chuyển trạng thái", async ({ page }) => {
  const state = await openOrder(page);
  state.failure = 503;
  await button(page, "Hủy đơn").click();
  await button(page, "Xác nhận hủy").click();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.locator("main")).toContainText("Chờ xác nhận");
  await expect(button(page, "Hủy đơn")).toBeDisabled();
  await expect(button(page, "Xác nhận đơn")).toBeDisabled();
  await button(page, "Làm mới").click();
  await expect(button(page, "Xác nhận đơn")).toBeEnabled();
  expect(state.sent).toHaveLength(1);
});
