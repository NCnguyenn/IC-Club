import { expect, test, type Page } from "@playwright/test";

const path = "/admin/phieu";
const button = (page: Page, name: string) => page.getByRole("button", {name, exact:true});
const tickets = [
  {code:"HT-0003", subject:"Robot mini vỏ xám", type:"SUPPORT", status:"NEW", updatedAt:"2026-12-20T15:38:00+07:00"},
  {code:"HT-0002", subject:"LED không sáng", type:"SUPPORT", status:"IN_PROGRESS", updatedAt:"2026-12-20T15:35:00+07:00"},
  {code:"YC-0001", subject:"Móc khóa vi mạch", type:"CUSTOM", status:"COMPLETED", updatedAt:"2026-12-20T14:20:00+07:00"},
];
const changes = [
  {id:1,kind:"ticket",code:"HT-0003"}, {id:2,kind:"message",code:"HT-0002"}, {id:3,kind:"message",code:"HT-0003"},
];

type Permission = NotificationPermission | "unsupported" | "broken" | "error" | "allowed";

async function openQueue(page: Page, permission: Permission = "granted") {
  const state = {account:"actor-one", cursor:0, prompts:0, notifications:[] as unknown[], failure:false};
  await page.exposeFunction("recordPrompt", () => state.prompts++);
  await page.exposeFunction("recordNotification", (args:unknown[]) => state.notifications.push(args));
  await page.addInitScript(result => {
    const browser = window as unknown as {recordPrompt:()=>void; recordNotification:(args:unknown[])=>void};
    class TestNotification {
      static permission = result === "allowed" ? "granted" : "default";
      onerror?: () => void;
      static async requestPermission() {
        browser.recordPrompt();
        return this.permission = result === "broken" || result === "error" ? "granted" : result;
      }
      constructor(...args:unknown[]) {
        if (result === "broken") throw new TypeError();
        if (result === "error") queueMicrotask(()=>this.onerror?.());
        else browser.recordNotification(args);
      }
    }
    Object.defineProperty(window, "Notification", {value:result === "unsupported" ? undefined : TestNotification});
  },permission);
  await page.clock.setFixedTime(new Date("2026-12-20T15:40:00+07:00"));
  await page.route("**/api/**",route => {
    const url = new URL(route.request().url());
    if (url.pathname === "/api/me") return route.fulfill({json:{
      user:{id:state.account, role:"SUB_ADMIN", fullName:"Minh An", email:"an@example.test", emailVerified:true},
      expiresAt:"2026-12-20T16:40:00+07:00",
    }});
    if (url.pathname === "/api/admin-requests") return route.fulfill({json:{
      tickets, total:tickets.length, page:1, pageSize:10, cursor:state.cursor,
    }});
    if (url.pathname === "/api/admin-orders") {
      if (state.failure) return route.fulfill({status:503,json:{}});
      const order = {code:"DH-0012", name:"Minh An", method:"delivery", status:"PENDING",
        total:230000, createdAt:tickets[0].updatedAt};
      return route.fulfill({json:{orders:[order], total:12, page:1, pageSize:1, cursor:state.cursor}});
    }
    if (url.pathname === "/api/admin-changes") return route.fulfill({json:{
      cursor:state.cursor, changes:changes.slice(Number(url.searchParams.get("after")),state.cursor), more:false,
    }});
    return route.fulfill({status:404,json:{}});
  });
  await page.goto(path);
  await expect(page.getByText("3 phiếu",{exact:true})).toBeVisible();
  return state;
}

async function capture(page: Page, n: number) {
  const directory = process.env.BTEC_POLL_SHOTS;
  for (const width of [320,390,768,1366]) {
    await page.setViewportSize({width,height:width === 1366 ? 990 : 880});
    await page.evaluate(()=>document.fonts.ready);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
    if (n === 3) {
      const dialog = page.getByRole("dialog");
      expect(await dialog.evaluate(el=>el.scrollWidth <= el.clientWidth)).toBe(true);
      await expect(button(page,"Tiếp tục")).toBeInViewport();
      const box = (await dialog.boundingBox())!;
      if (width <= 390) expect(box.y + box.height).toBeCloseTo(880,0);
      else expect(box.x + box.width/2).toBeCloseTo(width/2,0);
    }
    if (directory) await page.screenshot({path:directory+"/ui-"+n+"-"+width+".png",fullPage:n!==3});
  }
}

async function enable(page: Page) {
  await button(page,"Bật thông báo").click();
  await button(page,"Tiếp tục").click();
}

test("Xem trước thông báo, đóng bằng bàn phím hoặc Để sau đều trả tiêu điểm và chưa xin quyền", async ({page})=>{
  const state = await openQueue(page);
  const bell = button(page,"Bật thông báo");
  const dialog = page.getByRole("dialog",{name:"Bật thông báo?"});
  await expect(bell).toBeVisible();
  await bell.click();
  await expect(dialog).toContainText("BTEC IC Club");
  await expect(dialog).toContainText("Có cập nhật mới.");
  await expect(dialog).toContainText("Không hiện thông tin khách hàng.");
  await capture(page,3);
  await page.keyboard.press("Escape");
  await expect(bell).toBeFocused();
  await page.keyboard.press("Enter");
  await button(page,"Để sau").click();
  await expect(bell).toBeFocused();
  await bell.click();
  await dialog.getByRole("button",{name:"Đóng"}).click();
  await expect(bell).toBeFocused();
  expect(state.prompts).toBe(0);
});

test("Chỉ báo thay đổi mới sau khi bật, không lộ dữ liệu và tắt vẫn nhận cập nhật trên trang", async ({page})=>{
  const state = await openQueue(page);
  await expect(button(page,"Bật thông báo")).toBeVisible();
  state.cursor = 1;
  await button(page,"Làm mới").click();
  await expect(page.getByText("1 phiếu mới",{exact:true})).toBeVisible();
  await enable(page);
  await expect(button(page,"Tắt thông báo")).toBeFocused();
  expect(state.notifications).toHaveLength(0);
  state.cursor = 2;
  await button(page,"Làm mới").click();
  await expect.poll(()=>state.notifications.length).toBe(1);
  expect(state.notifications[0]).toEqual(["BTEC IC Club",{body:"Có cập nhật mới.",tag:expect.any(String)}]);
  const privateData = /actor-one|HT-000|YC-000|xám|Minh An|example|admin|khoa=|tin nhắn/i;
  expect(JSON.stringify(state.notifications)).not.toMatch(privateData);
  expect(await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage]))).not.toMatch(privateData);
  await button(page,"Tắt thông báo").click();
  await expect(button(page,"Bật thông báo")).toBeVisible();
  await button(page,"Đóng thông báo").click();
  state.cursor = 3;
  await button(page,"Làm mới").click();
  await expect(page.getByText("1 tin nhắn mới",{exact:true})).toBeVisible();
  expect(state.notifications).toHaveLength(1);
  await enable(page);
  await expect(button(page,"Tắt thông báo")).toBeVisible();
  expect(state.prompts).toBe(1);
  expect(state.notifications).toHaveLength(1);
});

test("Hai tab chỉ phát một thông báo, đồng bộ tùy chọn riêng từng tài khoản", async ({page,context})=>{
  const first = await openQueue(page);
  await expect(button(page,"Bật thông báo")).toBeVisible();
  const other = await context.newPage();
  const second = await openQueue(other,"allowed");
  await enable(page);
  await expect(button(other,"Tắt thông báo")).toBeVisible();
  first.cursor = second.cursor = 2;
  await Promise.all([page,other].map(async tab=>{
    await button(tab,"Làm mới").click();
    await expect(tab.getByText("1 phiếu mới · 1 tin nhắn mới",{exact:true})).toBeVisible();
  }));
  await button(other,"Tắt thông báo").click();
  await expect(button(page,"Bật thông báo")).toBeVisible();
  expect([...first.notifications,...second.notifications]).toHaveLength(1);
  await enable(page);
  await expect(button(other,"Tắt thông báo")).toBeVisible();
  second.account = "actor-two";
  await other.reload();
  await expect(button(other,"Bật thông báo")).toBeVisible();
});

test("Đã đóng thông báo ở tab đầu, tab đồng bộ muộn vẫn không báo trùng", async ({page,context})=>{
  const first = await openQueue(page);
  const other = await context.newPage();
  const second = await openQueue(other,"allowed");
  await enable(page);
  await expect(button(other,"Tắt thông báo")).toBeVisible();
  first.cursor = second.cursor = 1;
  await button(page,"Làm mới").click();
  await expect.poll(()=>first.notifications.length).toBe(1);
  await button(page,"Đóng thông báo").click();
  await button(other,"Làm mới").click();
  await expect(other.getByText("1 phiếu mới",{exact:true})).toBeVisible();
  await button(other,"Đóng thông báo").click();
  expect(second.notifications).toHaveLength(0);
  second.cursor = 2;
  await button(other,"Làm mới").click();
  await expect(other.getByText("1 tin nhắn mới",{exact:true})).toBeVisible();
  await expect.poll(()=>second.notifications.length).toBe(1);
});

async function hideTab(page: Page, hidden: boolean) {
  await page.evaluate(value=>{
    Object.defineProperty(document,"hidden",{configurable:true,value});
    document.dispatchEvent(new Event("visibilitychange"));
  },hidden);
}

test("Hai tab thay phiên ẩn vẫn chỉ báo một lần cho mỗi cập nhật", async ({page,context})=>{
  const first = await openQueue(page);
  const other = await context.newPage();
  const second = await openQueue(other,"allowed");
  await enable(page);
  await expect(button(other,"Tắt thông báo")).toBeVisible();
  await hideTab(other,true);
  first.cursor = second.cursor = 1;
  await button(page,"Làm mới").click();
  await expect.poll(()=>first.notifications.length).toBe(1);
  await hideTab(page,true);
  await hideTab(other,false);
  await expect(other.getByText("1 phiếu mới",{exact:true})).toBeVisible();
  await button(other,"Đóng thông báo").click();
  expect(second.notifications).toHaveLength(0);
  second.cursor = 2;
  await button(other,"Làm mới").click();
  await expect(other.getByText("1 tin nhắn mới",{exact:true})).toBeVisible();
  await expect.poll(()=>second.notifications.length).toBe(1);
});

for (const mode of ["offline","503"]) {
  test("Quay lại khi chưa xác thực được vẫn thấy giờ cuối, không thấy dữ liệu " + mode,async ({page,context})=>{
    await openQueue(page);
    await expect(page.getByText(/Cập nhật 15:40/)).toBeVisible();
    await hideTab(page,true);
    if (mode === "offline") await context.setOffline(true);
    else await page.route("**/api/me", route=>route.fulfill({status:503,json:{}}),{times:1});
    await hideTab(page,false);
    await expect(button(page,"Thử lại")).toBeVisible();
    await expect(page.getByText("Robot mini vỏ xám")).not.toBeVisible();
    await expect(page.getByRole("status").filter({hasText:"Cập nhật lần cuối lúc 15:40"})).toBeVisible();
    if (mode === "offline") await context.setOffline(false);
    else await button(page,"Thử lại").click();
    await expect(page.getByText("Robot mini vỏ xám")).toBeVisible();
  });
}

test("Đổi tài khoản khi trình duyệt đang hỏi quyền sẽ bỏ qua lựa chọn của phiên cũ", async ({page})=>{
  const state = await openQueue(page);
  const before = await page.evaluate(()=>{
    Notification.requestPermission = () => new Promise(resolve=>{
      window.addEventListener("approve", ()=>{
        Object.defineProperty(Notification,"permission",{value:"granted"});
        resolve("granted");
      },{once:true});
    });
    return {...localStorage};
  });
  await enable(page);
  state.account = "actor-two";
  const loaded = page.waitForResponse(r=>r.url().includes("admin-requests") && r.request().headers()["x-account-id"]===state.account);
  await page.evaluate(()=>new BroadcastChannel("btec-auth").postMessage("changed"));
  await loaded;
  await page.evaluate(()=>window.dispatchEvent(new Event("approve")));
  await expect(button(page,"Bật thông báo")).toBeVisible();
  expect(await page.evaluate(()=>({...localStorage}))).toEqual(before);
});

for (const result of ["denied","unsupported","broken","error"] as const) {
  test("Giữ thông báo trong trang khi trình duyệt " + result, async ({page})=>{
    const state = await openQueue(page,result);
    if (result === "unsupported") {
      await expect(button(page,"Thông báo")).toBeVisible();
      await button(page,"Thông báo").click();
    } else {
      await expect(button(page,"Bật thông báo")).toBeVisible();
      await enable(page);
    }
    const reason = result === "denied" ? "Trình duyệt đã chặn thông báo"
      : result === "unsupported" ? "Trình duyệt chưa hỗ trợ thông báo" : "Không thể hiển thị thông báo trình duyệt";
    if (result === "broken" || result === "error") {
      state.cursor = 1;
      await button(page,"Làm mới").click();
    }
    await expect(page.getByText(reason)).toBeVisible();
    await expect(page.getByText("Bạn vẫn nhận cập nhật tại đây.")).toBeVisible();
    if (result === "denied") await capture(page,4);
    await button(page,"Đóng hướng dẫn").click();
    await expect(page.getByText(reason)).toHaveCount(0);
    await button(page,"Thông báo").click();
    await expect(page.getByText(reason)).toBeVisible();
    state.cursor = 2;
    await button(page,"Làm mới").click();
    await expect(page.getByText(/1 tin nhắn mới/)).toBeVisible();
    expect(state.prompts).toBe(result === "unsupported" ? 0 : 1);
    expect(state.notifications).toHaveLength(0);
  });
}

test("Bộ nhớ bị chặn vẫn bật, tắt được trên tab hiện tại",async ({page})=>{
  await page.addInitScript(()=>Object.defineProperty(window,"localStorage",{get(){ throw new DOMException(); }}));
  const state = await openQueue(page);
  await expect(button(page,"Bật thông báo")).toBeVisible();
  await enable(page);
  await expect(button(page,"Tắt thông báo")).toBeVisible();
  state.cursor = 1;
  await button(page,"Làm mới").click();
  await expect.poll(()=>state.notifications.length).toBe(1);
  await button(page,"Tắt thông báo").click();
  await expect(button(page,"Bật thông báo")).toBeVisible();
});

test("Tổng đơn cạnh bộ lọc trên điện thoại, trạng thái mạng ở đầu trang và thử lại giữ bộ lọc",async ({page})=>{
  const state = await openQueue(page);
  await page.goto("/admin/don-hang");
  const total = page.getByText("12 đơn hàng",{exact:true});
  await expect(total).toBeVisible();
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>document.fonts.ready);
  const count = (await total.boundingBox())!;
  const online = (await page.getByText("Trực tuyến").boundingBox())!;
  const filter = (await page.getByRole("combobox").boundingBox())!;
  expect(online.y + online.height).toBeLessThan(filter.y);
  expect(filter.x + filter.width).toBeLessThan(count.x);
  expect(count.y).toBeGreaterThanOrEqual(filter.y);
  expect(count.y + count.height).toBeLessThanOrEqual(filter.y + filter.height);
  await page.getByRole("combobox").selectOption("PENDING");
  await expect(total).toBeVisible();
  for (const width of [320,390,768,1366]) {
    await page.setViewportSize({width,height:844});
    await expect(button(page,"Xóa bộ lọc")).toBeInViewport();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  }
  state.failure = true;
  await button(page,"Làm mới").click();
  const retry = button(page,"Thử lại");
  await expect(retry).toBeVisible();
  expect((await retry.boundingBox())!.width).toBeLessThan(400);
  state.failure = false;
  await retry.click();
  await expect(button(page,"Chờ xác nhận")).toHaveAttribute("aria-pressed","true");
  await expect(total).toBeVisible();
});
