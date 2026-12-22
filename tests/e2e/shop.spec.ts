import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { catalogQuery, readCatalog, readProduct } from "../../server/catalog/read";
import * as schema from "../../server/db/schema";
import { seedDemo } from "../../scripts/seed-demo";
import { seedProducts } from "../../scripts/fixtures/club";

const client = new PGlite();
const db = drizzle(client, { schema });
const path = "/cua-hang";
const esp = "ESP32 DevKit V1";

test.beforeAll(async () => {
  await client.query('CREATE COLLATION IF NOT EXISTS "vi-x-icu" (provider = icu, locale = \'vi\')');
  await migrate(db, { migrationsFolder: resolve("drizzle") });
  await seedDemo(db);
});
test.afterAll(() => client.close());

async function openShop(page: Page, query = "") {
  const state = { valid: true, requests: 0 };
  const user = { id: "customer", role: "CUSTOMER", email: "qa@example.test", fullName: "Khách thử", emailVerified: true };
  await page.route("**/api/me", route => state.valid
    ? route.fulfill({ json: { user, expiresAt: new Date(Date.now() + 3600000).toISOString() } })
    : route.fulfill({ status: 401, json: {} }));
  await page.route("**/api/club", route => route.fulfill({ json: { address: "Cần Thơ", members: [], images: {} } }));
  await page.route("**/api/cart", route => route.fulfill({ json: { items: [] } }));
  await page.route("**/api/favorites", route => route.fulfill({ json: { ids: [] } }));
  await page.route("**/api/products?*", async route => {
    state.requests++;
    const params = catalogQuery(new URL(route.request().url()).searchParams);
    if (!params) return route.fulfill({ status: 400, json: {} });
    if ("id" in params) {
      const product = await readProduct(db, params.id);
      if (!product) return route.fulfill({ status: 404, json: {} });
      return route.fulfill({ json: { ...product, image: "/assets/hero.jpg?large" } });
    }
    const data = await readCatalog(db, params);
    return route.fulfill({ json: { ...data, products: data.products.map(p => ({ ...p, image: "/assets/hero.jpg" })) } });
  });
  await page.goto(path + query);
  await expect(page.locator(".shop-card")).toHaveCount(8);
  return state;
}

test("Guest không được xem danh sách hoặc mở thẳng sản phẩm", async ({ page, request }) => {
  for (const query of ["", "?id=esp32"]) {
    const response = await request.get("/api/products" + query);
    expect(response.status()).toBe(401);
    expect(Object.keys(await response.json())).toEqual(["error"]);
    await page.goto(path + query);
    await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
    expect(new URL(page.url()).searchParams.get("tiep")).toBe(path + query);
    await expect(page.locator("body")).not.toContainText(esp);
  }
});

test("Customer tìm, lọc, sắp xếp và xem ảnh lớn bằng bàn phím", async ({ page }) => {
  await openShop(page);
  const search = page.getByRole("searchbox");
  const sort = page.getByRole("combobox", { name: "Sắp xếp" });
  const cards = page.locator(".shop-card");
  await search.fill("esp32");
  await expect(cards).toHaveCount(1);
  const boards = page.getByRole("button", { name: "Bo mạch", exact: true });
  await boards.click();
  await expect(boards).toHaveAttribute("aria-pressed", "true");
  await search.clear();
  await expect(cards).toHaveCount(2);
  for (const [value, name] of [["price-asc", esp], ["price-desc", "Arduino Uno R3"], ["name", "Arduino Uno R3"]]) {
    await sort.selectOption(value);
    await expect(cards.first().getByRole("button", { name, exact: true })).toHaveAccessibleName(name);
  }
  const opener = page.getByRole("button", { name: esp, exact: true });
  await opener.press("Enter");
  const dialog = page.getByRole("dialog", { name: esp });
  await expect(dialog).toContainText("125.000 ₫");
  await expect(dialog).toContainText("Giá minh họa");
  await dialog.getByRole("button", { name: "Phóng to ảnh" }).press("Enter");
  await expect(dialog.getByRole("button", { name: "Thu nhỏ ảnh" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toContainText("125.000 ₫");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
  await search.fill("không có mẫu này");
  await expect(page.getByText("Không tìm thấy sản phẩm.")).toBeVisible();
  await page.getByRole("button", { name: "Bỏ lọc" }).click();
  await expect(cards).toHaveCount(8);
  await expect(search).toHaveValue("");
  await expect(sort).toHaveValue("default");
  await expect(boards).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "Trang 2", exact: true }).click();
  await expect(cards).toHaveCount(2);
  await page.getByRole("button", { name: "Trang 1", exact: true }).click();
  await expect(cards).toHaveCount(8);
  await page.getByRole("button", { name: "Trang sau" }).click();
  await expect(cards).toHaveCount(2);
  await expect(cards.first()).toContainText("Kit lắp mạch cơ bản");
  await page.getByRole("button", { name: "Trang trước" }).click();
  await expect(cards).toHaveCount(8);
});

test("Thẻ lấp đầy khung ảnh ngang gần 4:3, giữ trọn ảnh rộng và ảnh chi tiết", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/assets/hero.jpg*", route => route.fulfill({
    contentType: "image/svg+xml",
    body: '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"/>',
  }));
  await openShop(page);
  const photo = page.locator(".shop-card img").first();
  await expect(photo).toHaveCSS("object-fit", "cover");
  await photo.click();
  await expect(page.getByRole("dialog").locator("img")).toHaveCSS("object-fit", "contain");
  await page.keyboard.press("Escape");
  await page.unroute("**/assets/hero.jpg*");
  await page.reload();
  await photo.evaluate(async el => (el as HTMLImageElement).decode());
  await expect(photo).toHaveCSS("object-fit", "contain");
});

test("Cửa hàng mới giữ bộ lọc khi đổi bố cục và hiển thị đủ thẻ ở hàng đầu", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openShop(page);
  const cards = page.locator(".shop-card");
  const columns = () => cards.evaluateAll(items => {
    const tops = items.map(item => item.getBoundingClientRect().top);
    return tops.filter(y => y === tops[0]).length;
  });
  await page.evaluate(() => document.fonts.ready);
  expect(await columns()).toBe(2);
  const longSummary = cards.nth(4).locator("p").first();
  await expect(longSummary).toHaveText(seedProducts[4].summary);
  expect(await longSummary.evaluate(el => el.clientHeight / parseFloat(getComputedStyle(el).lineHeight))).toBeLessThan(2.1);
  await cards.nth(4).getByRole("img").click();
  await expect(page.getByRole("dialog")).toContainText(seedProducts[4].summary);
  await page.keyboard.press("Escape");
  await page.getByRole("combobox", { name: "Danh mục" }).selectOption("boards");
  await expect(cards).toHaveCount(2);
  await cards.first().getByRole("img").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("button", { name: "Mua ngay" })).toBeInViewport();
  await expect.poll(() => dialog.evaluate(d => Math.round(d.getBoundingClientRect().bottom))).toBe(844);
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.getByRole("button", { name: "Bo mạch", pressed: true, exact: true }).waitFor();
  await page.getByRole("button", { name: "Tất cả", exact: true }).click();
  await page.getByRole("combobox", { name: "Sắp xếp" }).selectOption("price-asc");
  await expect(cards.first()).toContainText("89.000 ₫");
  expect(await columns()).toBe(4);
  await expect(cards.nth(3).getByRole("button", { name: "Thêm vào giỏ" })).toBeInViewport({ ratio: 1 });
});

for (const width of [320, 390, 768, 1366]) {
  test("Xem thử và hỏi báo giá ở " + width + " px", async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await openShop(page);
    const cards = page.locator(".shop-card");
    await page.evaluate(() => document.fonts.ready);
    await expect(cards.first()).toBeInViewport();
    const box = await cards.first().boundingBox();
    expect(box!.y).toBeLessThan(540);
    await expect(cards.filter({ hasText: "Hỏi báo giá" })).toHaveCount(6);
    await expect(cards.filter({ hasText: "Ảnh và giá minh họa" })).toHaveCount(2);
    await expect(cards.first()).not.toContainText("0 ₫");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await cards.first().getByRole("img").click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText(seedProducts[0].details);
    await expect(dialog).toContainText("Hỏi báo giá");
    await expect(dialog).toContainText("Chưa có giá niêm yết");
    await expect(dialog).not.toContainText(/0 ₫|Mua ngay|Thêm vào giỏ/);
    expect(await dialog.evaluate(d => d.scrollWidth <= d.clientWidth)).toBe(true);
    const photo = dialog.locator("img");
    const before = await photo.boundingBox();
    await dialog.getByRole("button", { name: "Phóng to ảnh" }).click();
    await expect(dialog.getByRole("button", { name: "Thu nhỏ ảnh" })).toBeVisible();
    expect((await photo.boundingBox())!.width).toBeGreaterThan(before!.width * 1.25);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.keyboard.press("Escape");
    await dialog.getByRole("button", { name: "Đóng chi tiết" }).click();
    await expect(dialog).toHaveCount(0);
  });
}

test("Hỏi báo giá từ sản phẩm chưa có giá điền sẵn tên và chủ đề", async ({ page }) => {
  const robot = seedProducts[0];
  await openShop(page, "?id=" + robot.id);
  await page.getByRole("dialog").getByRole("link", { name: "Hỏi báo giá" }).click();
  await expect(page.getByLabel("Tiêu đề")).toHaveValue(robot.name);
  await expect(page.getByLabel("Chủ đề")).toHaveValue("Thông tin và giá sản phẩm");
  await expect(page.getByLabel("Email liên hệ")).toHaveValue("qa@example.test");
  await expect(page.locator("main")).not.toContainText(/Mua ngay|Thêm vào giỏ/);
  await page.getByLabel("Mô tả").fill("Xin hỏi giá.");
  const sending = page.waitForRequest("**/api/requests");
  await page.route("**/api/requests", route => route.fulfill({status: 400, json: {error:"Dữ liệu không hợp lệ."}}));
  await page.getByRole("button", { name:"Gửi phiếu" }).click();
  expect((await sending).postDataJSON()).toMatchObject({type:"SUPPORT", subject:robot.name, topic:"Thông tin và giá sản phẩm"});
  await expect(page.getByRole("alert")).toContainText("Dữ liệu không hợp lệ.");
  await expect(page.getByLabel("Mô tả")).toHaveValue("Xin hỏi giá.");
});

test("Hỏi báo giá giữ bản nháp và mã lần gửi qua mất mạng", async ({page,context})=>{
  await openShop(page, "?id=" + seedProducts[0].id);
  await page.getByRole("dialog").getByRole("link", { name: "Hỏi báo giá" }).click();
  const description=page.getByLabel("Mô tả");
  await description.fill("Cần hỏi giá robot");
  const ids:string[]=[];
  await page.route("**/api/requests", route=>{
    const input=route.request().postDataJSON();
    ids.push(input.requestId);
    return ids.length===1 ? route.abort() : route.fulfill({json:{ticket:{
      ...input,code:"HT-0003",createdAt:"2026-12-20T08:26:00Z",status:"NEW",key:"abc",
    }}});
  });
  await page.getByRole("button",{name:"Gửi phiếu"}).click();
  const retry=page.getByRole("button",{name:"Thử gửi lại"});
  await expect(retry).toBeVisible();
  await context.setOffline(true);
  await expect.poll(()=>page.evaluate(()=>navigator.onLine)).toBe(false);
  await expect(description).toHaveValue("Cần hỏi giá robot");
  await context.setOffline(false);
  await retry.click();
  await expect(page.getByText("HT-0003")).toBeVisible();
  expect(ids).toHaveLength(2);
  expect(ids[0]).toBe(ids[1]);
});

test("Có giá mới khi đổi tab vẫn giữ phiếu báo giá và mã thử lại", async ({page})=>{
  const robot = seedProducts[0];
  await openShop(page,"?id="+robot.id);
  await page.getByRole("dialog").getByRole("link",{name:"Hỏi báo giá"}).click();
  const description = page.getByLabel("Mô tả");
  await description.fill("Cần thông tin và giá");
  const ids:string[]=[];
  await page.route("**/api/requests", route=>{
    const input=route.request().postDataJSON();
    ids.push(input.requestId);
    return ids.length===1 ? route.abort() : route.fulfill({json:{ticket:{
      ...input,code:"HT-0005",createdAt:"2026-12-20T08:26:00Z",status:"NEW",key:"abc",
    }}});
  });
  await page.getByRole("button",{name:"Gửi phiếu"}).click();
  const retry=page.getByRole("button",{name:"Thử gửi lại"});
  await expect(retry).toBeVisible();
  const hide = (value:boolean)=> page.evaluate(hidden=>{
    Object.defineProperty(document,"hidden",{value:hidden,configurable:true});
    document.dispatchEvent(new Event("visibilitychange"));
  },value);
  await hide(true);
  await expect(retry).not.toBeVisible();
  await page.route("**/api/products?*",route=>route.fulfill({json:{...robot,price:123000}}));
  await hide(false);
  await expect(page.locator("main")).toContainText("Sản phẩm đã có giá");
  await expect(description).toHaveValue("Cần thông tin và giá");
  await retry.click();
  await expect(page.getByText("HT-0005")).toBeVisible();
  expect(ids).toHaveLength(2);
  expect(ids[0]).toBe(ids[1]);
  await hide(true);
  await hide(false);
  await expect(page.getByText("HT-0005")).toBeVisible();
  await page.reload();
  await expect(page.locator("main")).toContainText("Sản phẩm đã có giá");
  await expect(description).toHaveCount(0);
  await hide(true);
  await page.route("**/api/products?*",route=>route.fulfill({json:{...robot,price:null}}));
  await hide(false);
  await expect(page.getByLabel("Tiêu đề")).toHaveValue(robot.name);
  await expect(page.getByLabel("Chủ đề")).toHaveValue("Thông tin và giá sản phẩm");
});

test("Liên kết chi tiết, sản phẩm ẩn, mất mạng và thử lại", async ({ page }) => {
  await openShop(page, "?id=esp32");
  await expect(page.getByRole("dialog")).toContainText(esp);
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/\/cua-hang$/);
  await page.goto(path + "?id=missing");
  await expect(page.getByRole("dialog")).toContainText("Không tìm thấy sản phẩm");
  await page.keyboard.press("Escape");
  await page.context().setOffline(true);
  await expect(page.getByRole("alert")).toContainText("Mất kết nối mạng");
  await page.context().setOffline(false);
  await page.getByRole("button", { name: "Thử lại" }).click();
  await expect(page.locator(".shop-card")).toHaveCount(8);
});

test("Phiên hết hạn khi tải chi tiết xóa ngay dữ liệu cửa hàng", async ({ page }) => {
  const state = await openShop(page);
  state.valid = false;
  await page.route("**/api/products?*", route => route.fulfill({ status: 401, json: {} }));
  await page.getByRole("button", { name: esp, exact: true }).click();
  await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
  await expect(page.locator(".shop-card,dialog")).toHaveCount(0);
  await expect(page.locator("body")).not.toContainText(esp);
});

test("Thử lại sau lỗi không hiện kết quả trước đó dưới bộ lọc mới", async ({ page }) => {
  await openShop(page);
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  let reads = 0;
  await page.route("**/api/products?*", async route => {
    if (++reads === 1) return route.fulfill({ status: 503, json: {} });
    await gate;
    return route.fallback();
  });
  await page.getByRole("searchbox").fill("esp32");
  await page.getByRole("button", { name: "Thử lại" }).click();
  await expect.poll(() => reads).toBe(2);
  try {
    expect(await page.locator(".shop-card").count()).toBe(0);
  } finally {
    release();
  }
  await expect(page.locator(".shop-card")).toHaveCount(1);
});

test("Tải lại ảnh lớn khi máy chủ cấp lại cùng URL", async ({ page }) => {
  await openShop(page);
  await page.route("**/assets/hero.jpg?large", route => route.abort(), { times: 1 });
  await page.getByRole("button", { name: esp, exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Thử lại" }).click({ timeout: 3000 });
  await expect(dialog.getByRole("button", { name: "Phóng to ảnh" })).toBeVisible();
});

test("Không đọc định kỳ ở trang khách, kể cả khi chi tiết đang mở", async ({ page }) => {
  await page.clock.install();
  const state = await openShop(page, "?id=esp32");
  await expect(page.getByRole("dialog")).toContainText(esp);
  const calls = state.requests;
  const reads: string[] = [];
  page.on("request", req => {
    if (req.url().includes("/api/club")) reads.push("club");
  });
  await page.clock.fastForward(14 * 60000);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(resolve)));
  expect(state.requests).toBe(calls);
  expect(reads).toHaveLength(0);
});
