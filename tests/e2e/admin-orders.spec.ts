import { expect, test, type Page } from "@playwright/test";

const path = "/admin/don-hang";
const sample = { code: "DH-0012", createdAt: "2026-12-20T08:18:00Z", name: "Nguyễn Minh An",
  status: "PENDING", method: "delivery", total: 230000 };
const detail = { ...sample, phone: "0000000012", address: "12 Đường Mẫu, Cái Răng, Cần Thơ",
  note: "Gọi trước khi giao.", items: [{productId: "esp32", name: "ESP32 DevKit V1", price: 160000, quantity: 1},
    {productId: "dht", name: "Cảm biến DHT11", price: 35000, quantity: 2}] };
const btn = (page: Page, name: string) => page.getByRole("button", {name, exact: true});

async function setup(page: Page, role: string | null) {
  const state = { role, requests: [] as { q: string; status: string; page: number }[], total: 12, error: 0,
    current: {...detail}, read: Promise.resolve() };
  await page.route("**/api/**", async route => {
    const req = route.request(), url = new URL(req.url());
    const json = (data: unknown, status = 200) => route.fulfill({json: data, status});
    if (url.pathname === "/api/me") return state.role ? json({
      user: {id: "actor", emailVerified: true, role: state.role, fullName: "Người thử", email: "actor@example.test"},
      expiresAt: new Date(Date.now() + 3600000).toISOString(),
    }) : json({}, 401);
    if (url.pathname === "/api/admin-changes") return json({cursor:0,changes:[],more:false});
    if (url.pathname !== "/api/admin-orders") return json({}, 404);
    expect(req.headers()["x-account-id"]).toBe("actor");
    if (req.method() === "GET") {
      expect(url.searchParams.get("code")).toBe(sample.code);
      await state.read;
      return json({order: state.current});
    }
    if (req.method() === "PATCH") {
      state.current.status = req.postDataJSON().status;
      return json({order: state.current});
    }
    expect(req.method()).toBe("POST");
    expect(url.search).toBe("");
    const body = req.postDataJSON();
    state.requests.push(body);
    if (state.error) return json({}, state.error);
    const rows = [sample, {...sample, code:"DH-0011", name:"Lê Ngọc Vy", method:"pickup", status:"CONFIRMED"},
      {...sample, code:"DH-0009", name:"Phạm Minh Khoa", status:"COMPLETED"},
      {...sample, code:"DH-0008", name:"Võ Hà My", status:"CANCELLED"}];
    const current = Math.min(body.page, Math.max(1, Math.ceil(state.total / 5)));
    return json({orders: state.total ? rows : [], total: state.total, pageSize: 5, page: current, cursor:0});
  });
  return state;
}

test("Guest giữ đích, Customer không thấy quản lý đơn và không đọc dữ liệu", async ({page}) => {
  const state = await setup(page, null);
  await page.goto(path);
  await expect(page.getByRole("heading", {name:"Đăng nhập"})).toBeVisible();
  expect(new URL(page.url()).searchParams.get("tiep")).toBe(path);
  state.role = "CUSTOMER";
  await page.goto(path);
  await expect(page.getByRole("alert")).toContainText("không có quyền");
  await btn(page, "Tài khoản").click();
  await expect(page.locator('a[href="/admin/don-hang"]')).toHaveCount(0);
  expect(state.requests).toHaveLength(0);
});

test("Phó Admin tìm và lọc riêng tư, giữ trang khi mở chi tiết và làm mới", async ({page}) => {
  const state = await setup(page, "SUB_ADMIN");
  await page.goto("/tai-khoan");
  await expect(page.locator('main a[href="/admin/don-hang"]')).toHaveCount(1);
  await btn(page, "Tài khoản").click();
  await page.locator("header").getByRole("link",{name:"Quản lý đơn hàng"}).click();
  const main = page.locator("main");
  await expect(main).toContainText(sample.name);
  for (const text of ["Chờ xác nhận","Đã xác nhận","Hoàn thành","Đã hủy","15:18","230.000 ₫"]) {
    await expect(main).toContainText(text);
  }
  await expect(main).not.toContainText(detail.phone);
  for (const width of [320,390,768,1366]) {
    await page.setViewportSize({width,height:844});
    await page.evaluate(()=>document.fonts.ready);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
    expect(await page.locator("main h1").evaluate(h => h.clientHeight / parseFloat(getComputedStyle(h).lineHeight))).toBeLessThan(1.1);
    await expect(btn(page,"Chi tiết DH-0012")).toBeVisible();
  }
  await btn(page,"Trang sau").click();
  await expect(page.getByText("2 / 3")).toBeVisible();
  const search = page.getByRole("searchbox");
  await search.fill(detail.phone);
  await btn(page,"Chờ xác nhận").click();
  await expect.poll(()=>state.requests.at(-1)).toEqual({q:detail.phone,status:"PENDING",page:1});
  await btn(page,"Trang sau").click();
  await expect(page.getByText("2 / 3")).toBeVisible();
  await btn(page,"Chi tiết DH-0012").click();
  await expect(main).toContainText(detail.note);
  await btn(page,"Danh sách đơn hàng").click();
  await expect(search).toHaveValue(detail.phone);
  await expect(page.getByText("2 / 3")).toBeVisible();
  const before = state.requests.length;
  await btn(page,"Làm mới").click();
  await expect.poll(()=>state.requests.length).toBe(before + 1);
  expect(state.requests.at(-1)).toEqual({q:detail.phone,status:"PENDING",page:2});
  expect(page.url()).not.toContain(detail.phone);
});

test("Bộ lọc máy tính đồng bộ với điện thoại và menu Phó Admin không lộ khách hàng", async ({page}) => {
  const state = await setup(page, "SUB_ADMIN");
  await page.setViewportSize({width:1366,height:768});
  await page.goto(path);
  const nav = page.getByRole("navigation", { name:"Quản lý" });
  await expect(nav.getByRole("link", {name:"Đơn hàng"})).toHaveAttribute("aria-current","page");
  await expect(nav.getByRole("link", {name:"Khách hàng"})).toHaveCount(0);
  await btn(page,"Thu gọn menu").click();
  await expect(nav).toBeHidden();
  await btn(page,"Mở menu").click();
  await expect(nav).toBeVisible();
  await btn(page,"Trang sau").click();
  await btn(page,"Đã xác nhận").click();
  await expect.poll(()=>state.requests.at(-1)).toEqual({q:"",status:"CONFIRMED",page:1});
  await expect(btn(page,"Đã xác nhận")).toHaveAttribute("aria-pressed","true");
  await page.setViewportSize({width:390,height:844});
  await expect(nav).toBeHidden();
  const filter = page.getByRole("combobox", {name:"Trạng thái"});
  await expect(filter).toHaveValue("CONFIRMED");
  await filter.selectOption("CANCELLED");
  await btn(page,"Mở menu").click();
  await expect(nav).toBeVisible();
  await expect(nav.getByRole("link", {name:"Khách hàng"})).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(btn(page,"Mở menu")).toBeFocused();
  await page.setViewportSize({width:1366,height:768});
  await expect(btn(page,"Đã hủy")).toHaveAttribute("aria-pressed","true");
  await btn(page,"Xóa bộ lọc").click();
  await expect(btn(page,"Tất cả")).toHaveAttribute("aria-pressed","true");
});

test("Menu Admin chính có lối vào khách hàng và bàn phím mở đúng đơn", async ({page}) => {
  await setup(page, "ADMIN");
  await page.goto(path);
  await expect(page.getByRole("link", {name:"Khách hàng"})).toHaveAttribute("href","/admin/khach-hang");
  await expect(page.getByRole("link", {name:"Xem website"})).toHaveAttribute("href","/");
  await expect(page.locator("header").getByRole("link", {name:"Tài khoản"})).toHaveAttribute("href","/tai-khoan");
  const row = btn(page,"Chi tiết DH-0012");
  await row.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading",{name:"Đơn DH-0012"})).toBeFocused();
  await btn(page,"Danh sách đơn hàng").click();
  await expect(row).toBeFocused();
});

test("Màn hình hẹp giữ đủ tên dài và số tiền lớn, đổi chiều đóng menu quản trị", async ({page}) => {
  await setup(page, "ADMIN");
  const longName = "Nguyễn".repeat(12);
  await page.route("**/api/admin-orders", route => route.fulfill({json:{
    orders:[{...sample,name:longName,total:212600881053}],total:1,page:1,pageSize:5,cursor:0,
  }}));
  await page.setViewportSize({width:320,height:740});
  await page.goto(path);
  await expect(page.getByText(longName)).toBeVisible();
  await expect(page.getByText("212.600.881.053 ₫")).toBeVisible();
  for (const width of [320,390,768,1366]) {
    await page.setViewportSize({width,height:768});
    await page.evaluate(()=>document.fonts.ready);
    expect(await page.locator("main, table, td").evaluateAll(nodes =>
      nodes.every(el=>el.scrollWidth <= el.clientWidth + 1))).toBe(true);
  }
  await page.setViewportSize({width:390,height:844});
  await btn(page,"Mở menu").click();
  const menu = page.getByRole("dialog",{name:"Menu quản trị"});
  await expect(menu.getByRole("link",{name:"Khách hàng"})).toBeVisible();
  await page.setViewportSize({width:1366,height:768});
  await expect(menu).toBeHidden();
  await expect(page.getByRole("link",{name:"Khách hàng"})).toBeVisible();
});

test("Chi tiết chỉ đặt tùy chọn chuông, thông báo được nhận ở danh sách", async ({page}) => {
  await page.addInitScript(() => Object.defineProperty(window, "Notification", {value:class {
    static permission="default";
    static async requestPermission(){return "granted";}
  }}));
  await setup(page, "ADMIN");
  await page.goto(path);
  await btn(page,"Chi tiết DH-0012").click();
  await btn(page,"Bật thông báo").click();
  await expect(page.getByRole("dialog")).toContainText("danh sách");
  await btn(page,"Để sau").click();
  await expect(btn(page,"Bật thông báo")).toBeFocused();
});

test("Trở về trang thực xem sau khi số trang giảm rồi tăng", async ({page}) => {
  const state = await setup(page, "ADMIN");
  await page.goto(path);
  await btn(page,"Trang sau").click();
  await expect(page.getByText("2 / 3")).toBeVisible();
  state.total = 4;
  await btn(page,"Làm mới").click();
  await expect(btn(page, "Trang sau")).toHaveCount(0);
  await btn(page, "Chi tiết DH-0012").click();
  await expect(page.locator("main")).toContainText(detail.note);
  state.total = 12;
  await btn(page,"Danh sách đơn hàng").click();
  await expect(page.getByText("1 / 3")).toBeVisible({timeout: 2000});
});

test("Mở lại tab phải đọc đúng thay đổi sau lượt lưu của mình, đổi quyền phải xóa đơn", async ({page}) => {
  const state = await setup(page, "ADMIN");
  await page.goto(path);
  await btn(page, "Chi tiết DH-0012").click();
  await btn(page, "Xác nhận đơn").click();
  await page.getByRole("dialog").getByRole("button", {name:"Xác nhận đơn"}).click();
  await expect(btn(page, "Hoàn thành")).toBeVisible();
  const visibility = (hidden: boolean) => page.evaluate(value => {
    Object.defineProperty(document, "hidden", { value, configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
  }, hidden);
  await visibility(true);
  state.current.status = "CANCELLED";
  let resume!: () => void;
  state.read = new Promise<void>(resolve => { resume = resolve; });
  const reload = page.waitForRequest(r => r.url().includes("/api/admin-orders?code="));
  await visibility(false);
  await reload;
  try {
    await expect(btn(page, "Hoàn thành")).toHaveCount(0, {timeout: 1200});
    await expect(page.locator("main")).not.toContainText(detail.address);
  } finally {
    resume();
  }
  await expect(page.locator("main")).toContainText("Đơn đã hủy");
  await expect(btn(page, "Hoàn thành")).toHaveCount(0);
  await visibility(true);
  state.role = "CUSTOMER";
  await visibility(false);
  await expect(page.getByRole("alert")).toContainText("không có quyền");
  await expect(page.locator("body")).not.toContainText(detail.address);
});

test("Admin xử lý danh sách trống, mất mạng, thử lại và thu hồi quyền", async ({page,context}) => {
  const state = await setup(page,"ADMIN");
  state.total = 0;
  await page.goto(path);
  await expect(page.getByText("Chưa có đơn hàng.")).toBeVisible();
  await page.getByRole("searchbox").fill("không khớp");
  await expect(page.getByText("Không tìm thấy đơn hàng.")).toBeVisible();
  state.error = 503;
  await btn(page,"Xóa bộ lọc").click();
  await expect(page.getByRole("alert")).toBeVisible();
  state.error = 0;
  state.total = 1;
  await btn(page,"Thử lại").click();
  await expect(page.locator("main")).toContainText(sample.name);
  await context.setOffline(true);
  await expect(page.locator("main")).toContainText("Mất kết nối");
  await context.setOffline(false);
  await expect(page.locator("main")).toContainText(sample.name);
  await expect(btn(page,"Làm mới")).toBeEnabled();
  state.role = "CUSTOMER";
  state.error = 403;
  await btn(page,"Làm mới").click();
  await expect(page.getByRole("alert")).toContainText("không có quyền");
  await expect(page.locator("body")).not.toContainText(sample.name);
});
