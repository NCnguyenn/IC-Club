import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { showcase } from "../../server/showcase";

const esp = {
  id: "esp32", name: "ESP32 DevKit V1", price: 125000, priceVersion: 1, categoryId: "boards",
  summary: "Bo mạch tích hợp Wi-Fi và Bluetooth.", details: "Dùng để đọc cảm biến.",
  isIllustrative: true, isSample: true, image: "/assets/hero.jpg", altText: "Bo mạch", available: true,
};
const robot = { ...esp, id: "robot", name: "Robot mini vỏ xám", price: null, isIllustrative: false };
const uno = { ...esp, id: "uno", name: "Arduino Uno R3", price: 145000 };
const catalog = [esp, uno, robot];

async function setup(context: BrowserContext) {
  const state = { owner: "A", cart: new Map<string, number>(), saved: new Set<string>(), stale: false,
    mismatch: false, hidden: false, price: esp.price, writes: 0, saving: Promise.resolve() };
  await context.route("**/api/**", async route => {
    const req = route.request();
    const { pathname, searchParams } = new URL(req.url());
    const owner = state.owner;
    const json = (data: unknown, status = 200) => route.fulfill({ json: data, status });
    if (pathname === "/api/auth-otp-send") return json({});
    if (pathname === "/api/auth") {
      state.owner = req.postDataJSON().email.slice(0, 1).toUpperCase();
      return json({});
    }
    if (pathname === "/api/me" && req.method() === "DELETE") {
      state.owner = "";
      return json({});
    }
    if (!owner) return json({}, 401);
    if (pathname === "/api/me") return json({ user: {
      id: owner, role: "CUSTOMER", fullName: "Khách hàng", emailVerified: true, email: owner + "@example.test",
    }, expiresAt: new Date(Date.now() + 3600000).toISOString() });
    if (pathname === "/api/club") return json({
      address: "Cần Thơ", pickupAddress: "BTEC FPT Cần Thơ (Đường số 22, Cần Thơ)", images: {}, members: [], showcase,
    });
    const isSaved = searchParams.has("saved");
    if ((pathname !== "/api/products" || isSaved) && req.headers()["x-account-id"] !== owner) {
      state.mismatch = true;
      return json({}, 403);
    }
    const saved = catalog.filter(p => state.saved.has(owner + p.id));
    const list = isSaved ? saved : catalog;
    if (pathname === "/api/products") {
      if (searchParams.has("id")) return json({ ...esp, price: state.price }, state.hidden ? 404 : 200);
      return json({ categories: [{ id: "boards", name: "Bo mạch" }], products: list, total: list.length, page: 1, pageSize: 8 });
    }
    if (req.method() !== "GET") {
      state.writes++;
      const { productId, quantity, expectedQuantity } = req.postDataJSON();
      const key = owner + productId;
      if (pathname === "/api/favorites") {
        await state.saving;
        if (req.method() === "DELETE") state.saved.delete(key);
        else state.saved.add(key);
      } else {
        const current = state.cart.get(key) ?? 0;
        if (state.stale || (req.method() !== "POST" && current !== expectedQuantity)) return json({ error: "Giỏ đã thay đổi." }, 409);
        if (req.method() === "DELETE") state.cart.delete(key);
        else state.cart.set(key, req.method() === "POST" ? current + quantity : quantity);
      }
    }
    if (pathname === "/api/favorites") return json({ ids: catalog.filter(p => state.saved.has(owner + p.id)).map(p => p.id) });
    if (pathname !== "/api/cart") return json({}, 404);
    return json({ items: catalog.filter(p => state.cart.has(owner + p.id)).map(product => ({
      ...product, available: !state.hidden, price: product === esp ? state.price : product.price,
      quantity: state.cart.get(owner + product.id),
    })) });
  });
  return state;
}

const cart = (page: Page, count: number) => page.getByRole("button", { name: "Giỏ hàng (" + count + ")" });
const card = (page: Page, name: string) => page.getByRole("article").filter({ hasText: name });
const submit = (page: Page) => page.getByRole("button", { name: "Đặt hàng thử", exact: true });
const openDetails = (page: Page) => page.getByRole("button", { name: esp.name, exact: true }).click();
const buy = (page: Page) => page.getByRole("button", { name: "Mua ngay" }).click();
const checkWidth = async (page: Page) => {
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
    [...document.querySelectorAll("dialog[open], form")].every(node => node.scrollWidth <= node.clientWidth))).toBe(true);
};

test("Chuyển động Cửa hàng theo thao tác, tôn trọng giảm chuyển động", async ({ page, context }) => {
  await setup(context);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/cua-hang");
  await page.evaluate(() => document.addEventListener("animationstart", event => {
    if (event.animationName.startsWith("shop-")) document.body.dataset.motion =
      (document.body.dataset.motion ?? "") + " " + event.animationName;
  }));
  const item = card(page, esp.name);
  const heart = item.getByRole("button", { name: /yêu thích/i });
  await expect(page.locator(".shop-signal")).toHaveCSS("animation-name", "shop-current");
  expect(await heart.evaluate(button => {
    const box = button.getBoundingClientRect();
    const icon = button.querySelector("svg")!.getBoundingClientRect();
    return Math.abs((box.left + box.right) - (icon.left + icon.right));
  })).toBeLessThan(2);
  await item.hover();
  await expect(item.locator("img")).not.toHaveCSS("transform", "none");
  await heart.click();
  await expect(page.locator("body")).toHaveAttribute("data-motion", /shop-heart/);
  await item.getByRole("button", { name: "Thêm vào giỏ" }).click();
  await expect(cart(page, 1)).toBeVisible();
  await expect(page.locator("body")).toHaveAttribute("data-motion", /shop-bag/);
  await openDetails(page);
  await expect(page.locator("body")).toHaveAttribute("data-motion", /shop-open/);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Bo mạch", exact: true }).click();
  await expect(page.locator(".shop-grid")).toHaveCSS("animation-name", "shop-fade");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await item.hover();
  await expect(item.locator("img")).toHaveCSS("transform", "none");
  await expect.poll(() => page.locator(".storefront").evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
});

test("Yêu thích riêng, lọc và bỏ lưu cả hàng cần báo giá", async ({ page, context }) => {
  const state = await setup(context);
  await page.goto("/cua-hang");
  const item = card(page, robot.name);
  await expect(item).toContainText("Hỏi báo giá");
  await expect(item).not.toContainText("Thêm vào giỏ");
  await item.getByRole("button", { name: /yêu thích/i }).click();
  await page.getByRole("button", { name: "Yêu thích (1)" }).click();
  await expect(page.getByRole("article")).toHaveCount(1);
  await item.getByRole("button", { name: /yêu thích/i }).click();
  await expect(page.getByText("Chưa có sản phẩm yêu thích")).toBeVisible();
  await page.getByRole("button", { name: "Xem tất cả sản phẩm" }).click();
  await expect(page.getByRole("article")).toHaveCount(3);
  expect(state.mismatch).toBe(false);
});

test("Giỏ máy tính nằm dưới thanh điều hướng và đóng khi bấm vùng nền phía trên", async ({ page, context }) => {
  await setup(context);
  await page.setViewportSize({ width: 1366, height: 844 });
  await page.goto("/cua-hang");
  await cart(page, 0).click();
  const drawer = page.getByRole("dialog");
  await expect(drawer).toContainText("Giỏ hàng đang trống");
  const header = await page.locator(".studio-header").boundingBox();
  const panel = await drawer.boundingBox();
  expect(panel!.y).toBeCloseTo(header!.y + header!.height, 0);
  expect(panel!.height + panel!.y).toBeCloseTo(844, 0);
  await page.mouse.click(1250, 30);
  await expect(drawer).toBeHidden();
  await expect(cart(page, 0)).toBeFocused();
});

test("Yêu thích trống trên điện thoại chỉ hiện hướng dẫn và nút quay về rộng bằng khung", async ({ page, context }) => {
  await setup(context);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/cua-hang");
  await page.getByRole("button", { name: "Yêu thích (0)" }).click();
  const back = page.getByRole("button", { name: "Xem tất cả sản phẩm" });
  await expect(back).toBeVisible();
  await expect(page.getByRole("search")).toBeHidden();
  await expect(page.getByRole("button", { name: "Bỏ lọc" })).toBeHidden();
  expect((await back.boundingBox())!.width).toBeCloseTo((await page.locator(".storefront").boundingBox())!.width, 0);
  await back.click();
  await expect(page.getByRole("search")).toBeVisible();
  await checkWidth(page);
});

for (const width of [320, 390, 768, 1366]) {
  test("Giỏ hàng, nhận tại CLB, giao tận nơi và Mua ngay ở " + width + " px", async ({ page, context }) => {
    const state = await setup(context);
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/cua-hang");
    await checkWidth(page);
    await cart(page, 0).press("Enter");
    await expect(page.getByRole("dialog")).toContainText("Giỏ hàng đang trống");
    await page.keyboard.press("Escape");
    await expect(cart(page, 0)).toBeFocused();
    for (const product of [esp, esp, uno]) {
      await card(page, product.name).getByRole("button", { name: "Thêm vào giỏ" }).click();
    }
    await cart(page, 3).click();
    const drawer = page.getByRole("dialog");
    await expect(drawer).toContainText("395.000 ₫");
    await expect(drawer).toContainText("250.000 ₫");
    if (width >= 390) {
      const line = drawer.locator(".cart-actions").first();
      expect(await line.evaluate(row => row.scrollHeight <= 48)).toBe(true);
    }
    await checkWidth(page);
    await drawer.getByRole("button", { name: /Giảm.*ESP32/ }).click();
    await expect(drawer).toContainText("270.000 ₫");
    await drawer.getByRole("button", { name: /Tăng.*ESP32/ }).click();
    await expect(drawer).toContainText("395.000 ₫");
    await drawer.getByRole("button", { name: /Thông tin nhận hàng/ }).click();
    await submit(page).click();
    await expect(page.getByText("Nhập địa chỉ giao hàng.")).toBeVisible();
    const name = page.getByLabel(/Họ tên người nhận/);
    await expect(name).toHaveValue("");
    await name.fill(" Khách hàng ");
    await page.getByLabel(/Số điện thoại/).fill("12345678");
    await submit(page).click();
    await expect(page.getByText("Nhập từ 9 đến 15 chữ số.")).toBeVisible();
    await expect(name).toHaveAttribute("aria-invalid", "true");
    await page.getByLabel("Nhận tại CLB").check();
    await expect(page.locator("main")).toContainText("Đường số 22");
    await expect(page.getByLabel(/Địa chỉ giao hàng/)).toHaveCount(0);
    await name.fill("Tên thử");
    await page.getByLabel(/Số điện thoại/).fill("012 345 6789");
    await page.getByRole("checkbox", { name: /xác nhận họ tên/ }).check();
    await page.route("**/api/orders", route => {
      expect(route.request().postDataJSON()).toMatchObject({ name: "Tên thử", method: "pickup",
        phone: "0123456789", address: "BTEC FPT Cần Thơ (Đường số 22, Cần Thơ)", confirmed: true });
      return route.fulfill({ status: 429, json: { error: "Vui lòng thử lại." } });
    });
    await submit(page).click();
    await expect(page.getByRole("alert")).toContainText("thử lại sau một phút");
    await expect(name).toHaveValue("Tên thử");
    await checkWidth(page);
    await page.getByRole("button", { name: "Quay lại giỏ hàng" }).click();
    await drawer.getByRole("button", { name: /Xóa.*Arduino/ }).click();
    await expect(drawer).not.toContainText(uno.name);
    await page.keyboard.press("Escape");
    await openDetails(page);
    await page.getByRole("dialog").getByRole("button", { name: /Tăng/ }).click();
    await expect(page.getByRole("dialog").locator(".shop-photo img")).toHaveCSS("object-fit", "contain");
    await checkWidth(page);
    await buy(page);
    await expect(page.locator("main")).toContainText("250.000 ₫");
    await expect(page.locator("main")).toContainText("Mua ngay");
    await expect(page.locator("main")).not.toContainText(uno.name);
    await expect(page.getByLabel(/Số điện thoại/)).toHaveValue("");
    await checkWidth(page);
    await page.getByRole("button", { name: "Quay lại sản phẩm" }).click();
    await expect(page.getByRole("dialog")).toContainText(esp.name);
    expect(state.writes).toBe(6);
    expect(state.mismatch).toBe(false);
  });
}

test("Đổi giá, ẩn sản phẩm và xung đột không cho tiếp tục với giỏ cũ", async ({ context, page }) => {
  const state = await setup(context);
  state.cart.set("Aesp32", 1);
  await page.goto("/cua-hang");
  await expect(cart(page, 1)).toBeVisible();
  state.price = 135000;
  await cart(page, 1).click();
  const drawer = page.getByRole("dialog");
  await expect(drawer).toContainText("135.000 ₫");
  state.stale = true;
  state.hidden = true;
  await drawer.getByRole("button", { name: /Tăng.*ESP32/ }).click();
  await expect(drawer).toContainText("không còn");
  await expect(drawer).toContainText("Chưa thể tính");
  await expect(drawer.getByRole("button", { name: /Thông tin nhận hàng/ })).toBeDisabled();
  state.stale = false;
  await drawer.getByRole("button", { name: /Xóa/ }).click();
  await expect(drawer).toContainText("Giỏ hàng đang trống");
});

test("Quay lại trong cùng tài liệu phải xác minh lại phiên trước khi hiển thị thông tin nhận hàng", async ({ page, context }) => {
  const state = await setup(context);
  await page.goto("/cua-hang?id=esp32");
  await buy(page);
  await page.getByLabel(/Số điện thoại/).fill("0123456789");
  await page.evaluate(() => history.pushState(null, "", "#lien-he"));
  state.owner = "";
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
  await expect(page.getByLabel(/Số điện thoại/)).toHaveCount(0);
});

test("Không mở bộ lọc khi thao tác lưu chưa hoàn thành", async ({ page, context }) => {
  const state = await setup(context);
  await page.goto("/cua-hang");
  const button = page.getByRole("button", { name: "Yêu thích (0)" });
  await expect(button).toBeEnabled();
  let release!: () => void;
  state.saving = new Promise<void>(resolve => { release = resolve; });
  try {
    await card(page, esp.name).getByRole("button", { name: /yêu thích/i }).click();
    await expect(button).toBeDisabled({ timeout: 1500 });
  } finally { release(); }
  await page.getByRole("button", { name: "Yêu thích (1)" }).click();
  await expect(page.getByRole("article")).toHaveCount(1);
});

test("Mất phản hồi bỏ yêu thích, tải lại cả số lượng và danh sách đã lọc", async ({ page, context }) => {
  const state = await setup(context);
  state.saved.add("Aesp32");
  await page.goto("/cua-hang");
  await page.getByRole("button", { name: "Yêu thích (1)" }).click();
  await expect(page.getByRole("article")).toHaveCount(1);
  await page.route("**/api/favorites", async route => {
    expect(route.request().method()).toBe("DELETE");
    state.saved.clear();
    await route.abort();
  }, { times: 1 });
  await page.getByRole("button", { name: /Bỏ yêu thích/ }).click();
  await page.getByRole("alert").getByRole("button", { name: "Tải lại" }).click();
  await expect(page.getByRole("button", { name: "Yêu thích (0)" })).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(0);
  await expect(page.getByText("Chưa có sản phẩm yêu thích")).toBeVisible();
});

test("Mất phản hồi khi bỏ mục cuối trang 2, Tải lại trở về trang hợp lệ", async ({ page, context }) => {
  await setup(context);
  const list = Array.from({ length: 9 }, (_, i) => ({ ...esp, id: "board-" + i, name: "Bo " + i }));
  await page.route("**/api/favorites", route => {
    if (route.request().method() === "DELETE") {
      list.pop();
      return route.abort();
    }
    return route.fulfill({ json: { ids: list.map(p => p.id) } });
  });
  await page.route("**/api/products?*", route => {
    const index = Number(new URL(route.request().url()).searchParams.get("page"));
    return route.fulfill({ json: { categories: [], page: index, pageSize: 8,
      products: list.slice((index - 1) * 8, index * 8), total: list.length } });
  });
  await page.goto("/cua-hang");
  await page.getByRole("button", { name: "Yêu thích (9)" }).click();
  await page.getByRole("button", { name: "Trang sau" }).click();
  await expect(page.getByRole("article")).toHaveCount(1);
  await page.getByRole("button", { name: /Bỏ yêu thích/ }).click();
  await page.getByRole("alert").getByRole("button", { name: "Tải lại" }).click();
  await expect(page.getByRole("article")).toHaveCount(8);
  await expect(page.getByRole("navigation", { name: "Phân trang" })).toHaveCount(0);
});

test("Dọn khóa cũ, hai Customer cùng trình duyệt, hai tab, Back, reload và phản hồi muộn", async ({ page, context }) => {
  const state = await setup(context);
  await page.goto("/cua-hang");
  await page.evaluate(() => {
    for (const key of ["btec-ic-shop-cart-v1", "btec-ic-shop-buyer-v1", "btec-ic-shop-favorite:robot", "keep"]) {
      localStorage.setItem(key, "cũ");
    }
  });
  await page.reload();
  await expect(cart(page, 0)).toBeVisible();
  expect(await page.evaluate(() => Object.keys(localStorage).filter(key => key === "keep" || key.startsWith("btec-ic-shop-")))).toEqual(["keep"]);
  await card(page, esp.name).getByRole("button", { name: /yêu thích/i }).click();
  await card(page, esp.name).getByRole("button", { name: "Thêm vào giỏ" }).click();
  await cart(page, 1).click();
  await page.getByRole("button", { name: "Thông tin nhận hàng" }).click();
  await page.getByLabel(/Họ tên người nhận/).fill("Tên riêng A");
  await page.getByLabel(/Số điện thoại/).fill("0123456789");
  await page.getByLabel(/Địa chỉ giao hàng/).fill("Địa chỉ riêng A");
  await page.getByLabel(/Ghi chú/).fill("Chỉ A");
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))).not.toMatch(/riêng A|0123456789|Chỉ A/);
  const other = await context.newPage();
  await other.goto("/cua-hang");
  await expect(cart(other, 1)).toBeVisible();
  let release!: () => void;
  const hold = new Promise<void>(resolve => { release = resolve; });
  let complete!: () => void;
  const sent = new Promise<void>(resolve => { complete = resolve; });
  await other.route("**/api/cart", async route => {
    await hold;
    try { await route.fulfill({ json: { items: [{ ...esp, quantity: 42 }] } }); }
    finally { complete(); }
  }, { times: 1 });
  const slow = other.waitForRequest("**/api/cart");
  await cart(other, 1).click();
  await slow;
  await other.keyboard.press("Escape");
  await other.getByRole("button", { name: "Tài khoản" }).click();
  await other.getByRole("button", { name: "Đăng xuất" }).click();
  await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
  async function login(owner: string) {
    await other.getByLabel("Email", { exact: true }).fill(owner + "@example.test");
    await other.getByRole("button", { name: "Gửi mã OTP" }).click();
    await other.getByLabel("Mã OTP", { exact: true }).fill("012345");
    await other.getByRole("button", { name: "Xác minh" }).click();
    await expect(other.getByRole("button", { name: "Tài khoản" })).toBeVisible();
  }
  await login("b");
  release();
  await sent;
  await expect(page.getByRole("button", { name: "Tài khoản" })).toBeVisible();
  await expect(page.getByLabel(/Số điện thoại/)).toHaveCount(0);
  await page.getByRole("button", { name: "Tài khoản" }).click();
  await expect(page.getByText("B@example.test")).toBeVisible();
  for (const tab of [page, other]) {
    await tab.goto("/cua-hang");
    await expect(cart(tab, 0)).toBeVisible();
    await expect(tab.getByRole("button", { name: "Yêu thích (0)" })).toBeVisible();
    await openDetails(tab);
    await buy(tab);
    for (const label of [/Họ tên người nhận/, /Số điện thoại/, /Địa chỉ giao hàng/, /Ghi chú/]) {
      await expect(tab.getByLabel(label)).toHaveValue("");
    }
    await tab.getByLabel("Nhận tại CLB").check();
    await expect(tab.getByLabel(/Số điện thoại/)).toHaveValue("");
    await tab.goto("/tai-khoan");
    await tab.goBack();
    await expect(cart(tab, 0)).toBeVisible();
    await tab.reload();
    await expect(cart(tab, 0)).toBeVisible();
    await expect(tab.getByRole("dialog", { name: esp.name })).toBeVisible();
    await tab.keyboard.press("Escape");
    await expect(tab.getByRole("dialog")).toHaveCount(0);
    await expect(tab.locator("body")).not.toContainText("riêng A");
  }
  await other.getByRole("button", { name: "Tài khoản" }).click();
  await other.getByRole("button", { name: "Đăng xuất" }).click();
  await login("a");
  await other.goto("/cua-hang");
  await expect(cart(other, 1)).toBeVisible();
  await expect(other.getByRole("button", { name: "Yêu thích (1)" })).toBeVisible();
  expect(state.mismatch).toBe(false);
});
