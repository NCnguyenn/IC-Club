import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { expect, test as base, type Page } from "@playwright/test";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { extractText } from "unpdf";
import { createServer } from "vite";
import * as schema from "../../server/db/schema";

const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name, exact: typeof name === "string" });

// Vite nạp các Function thật. Chỉ thay kết nối Neon và phiên đăng nhập trong bộ nạp riêng của ca thử.
const test = base.extend<{ lab: { admin: Page; deputy: Page; switchCustomer: () => Promise<void> } }>({
  lab: async ({ page, browser }, use) => {
    const local = await createServer({
      configFile: false, envDir: false, server: { middlewareMode: true, ws: false, hmr: false, watch: null },
      optimizeDeps: { noDiscovery: true },
      plugins: [{
        name: "p0-local", enforce: "pre",
        load(id) {
          if (id.endsWith("/server/db/client.ts")) return `
            export const fixture = {};
            export const createDbClient = () => fixture.client;
          `;
          if (id.endsWith("/server/auth/session.ts")) return `
            export { sameOrigin, withSessionCookie } from "./session.ts?original";
            export const sessions = new WeakMap();
            export const currentSession = request => sessions.get(request);
          `;
        },
      }],
    });
    const deputy = await browser.newPage({ viewport: { width: 1366, height: 800 } });
    const admin = await browser.newPage({ viewport: { width: 1366, height: 800 } });
    const client = new PGlite();
    try {
      const db = drizzle(client, { schema });
      const { fixture } = await local.ssrLoadModule("/server/db/client.ts");
      const { sessions } = await local.ssrLoadModule("/server/auth/session.ts");
      fixture.client = { db, close: async () => {} };
      await migrate(db, { migrationsFolder: "drizzle" });
      const people = ["CUSTOMER", "CUSTOMER", "SUB_ADMIN", "ADMIN"].map((role, i) => ({
        role, id: randomUUID(), fullName: "Người thử " + i, email: i + "@example.test", emailVerified: true,
      }));
      await db.insert(schema.roles).values(["CUSTOMER", "SUB_ADMIN", "ADMIN"].map(code => ({ code, name: code })));
      await db.insert(schema.users).values(people.map(({ role, ...user }) => ({
        ...user, roleCode: role, neonAuthId: randomUUID(),
      })));
      await db.insert(schema.categories).values({ id: "boards", name: "Mạch", sortOrder: 0 });
      await db.insert(schema.products).values({
        id: "board", name: "Mạch thử", categoryId: "boards", price: 120000, sortOrder: 0,
        summary: "Mẫu thử", details: "Mẫu thử",
      });
      const [owner, other, sub, primary] = people;
      const actors = new Map([[page, owner], [deputy, sub], [admin, primary]]);
      for (const tab of actors.keys()) {
        await tab.route("**/api/**", async route => {
          const req = route.request();
          const name = new URL(req.url()).pathname.slice("/api/".length);
          if (!["me", "cart", "favorites", "club", "products", "admin-products", "orders", "admin-orders",
            "requests", "messages", "admin-requests", "admin-changes"].includes(name)) return route.abort();
          const body = req.postDataBuffer();
          const request = new Request(req.url(), {
            method: req.method(), headers: req.headers(), body: body && new Uint8Array(body),
          });
          sessions.set(request, {
            user: actors.get(tab),
            authVersion: 0, expiresAt: new Date(Date.now() + 3600000).toISOString(),
          });
          const handler = await local.ssrLoadModule("/netlify/functions/" + name + ".ts");
          const response: Response = await handler.default(request);
          // Mất phản hồi sau khi giao dịch đã chốt. Gửi lại đúng lần phải lấy bản cũ (200).
          if ((name === "orders" || name === "requests") && response.status === 201) return route.abort();
          await route.fulfill({ status: response.status, headers: Object.fromEntries(response.headers), body: await response.text() });
        });
      }
      await use({ admin, deputy, switchCustomer: async () => {
        actors.set(page, other);
        await page.evaluate(() => new BroadcastChannel("btec-auth").postMessage("changed"));
      } });
    } finally {
      await Promise.all([deputy.close(), admin.close()]);
      await local.close();
      await client.close();
    }
  },
});

test("P0 cục bộ · Đổi giá, thử lại đơn, xung đột quản trị và PDF", async ({ page, lab }) => {
  const { admin, deputy } = lab;
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/cua-hang?id=board");
  await expect(button(page, "Mua ngay")).toBeVisible();
  await button(page, "Mua ngay").click();
  await page.getByLabel(/Họ tên người nhận/).fill("Khách thử riêng");
  await page.getByLabel(/Số điện thoại/).fill("0000000000");
  await page.getByLabel(/Địa chỉ giao hàng/).fill("Địa chỉ thử");
  await page.getByRole("checkbox", { name: /xác nhận họ tên/ }).check();

  await deputy.goto("/admin/san-pham");
  await button(deputy, /^Sửa/).click();
  await deputy.getByLabel("Giá bán").fill("160000");
  await button(deputy, "Lưu thay đổi").click();
  await expect(deputy.getByText("Đã lưu thay đổi.")).toBeVisible();
  await button(page, "Đặt hàng thử").click();
  await expect(page.getByRole("dialog")).toContainText("120.000 ₫");
  await expect(page.getByRole("dialog")).toContainText("160.000 ₫");
  await deputy.goto("/admin/don-hang");
  await expect(deputy.getByText("Chưa có đơn hàng.")).toBeVisible();
  await button(page, /Đồng ý giá mới/).click();
  await expect(page.getByRole("dialog")).toContainText("Mất kết nối");
  await button(page, "Kiểm tra lại đơn").click();
  await expect(page.getByRole("main")).toContainText("Đã nhận đơn thử");
  await expect(page.getByRole("main")).toContainText("160.000 ₫");
  await button(deputy, "Làm mới").click();
  await expect(button(deputy, /^Chi tiết DH-/)).toHaveCount(1);
  await button(deputy, /^Chi tiết DH-/).click();
  await expect(deputy.getByRole("main")).toContainText("Khách thử riêng");
  await expect(deputy.getByText("160.000 ₫", { exact: true })).toHaveCount(3);
  await admin.goto("/admin/don-hang");
  await expect(button(admin, /^Chi tiết DH-/)).toBeVisible();
  await button(admin, /^Chi tiết DH-/).click();
  await button(admin, "Hủy đơn").click();
  await button(deputy, "Xác nhận đơn").click();
  await deputy.getByRole("dialog").getByRole("button", { name: "Xác nhận đơn" }).click();
  await expect(button(deputy, "Hoàn thành")).toBeVisible();
  const conflict = admin.waitForResponse("**/api/admin-orders");
  await button(admin, "Xác nhận hủy").click();
  expect((await conflict).status()).toBe(409);
  await button(admin, "Tải lại đơn").click();
  await expect(button(admin, "Hoàn thành")).toBeEnabled();

  const download = page.waitForEvent("download");
  await button(page, "Tải phiếu PDF").click();
  const receipt = await download;
  const { text } = await extractText(new Uint8Array(await readFile(await receipt.path())), { mergePages: true });
  const code = receipt.suggestedFilename().replace(/\.pdf$/, "");
  await expect(deputy.getByRole("heading", { name: "Đơn " + code })).toBeVisible();
  await expect(page.getByRole("main")).toContainText(code);
  expect(text).toContain(code);
  expect(text).toContain("Đã xác nhận");
  expect(text.match(/160\.000\s+₫/g)).toHaveLength(3);
  expect(text).not.toContain("120.000");

  await lab.switchCustomer();
  await expect(button(page, "Mua ngay")).toBeVisible();
  await expect(button(page, "Tải phiếu PDF")).toHaveCount(0);
  await expect(page.locator("body")).not.toContainText(/Khách thử riêng|Địa chỉ thử|0000000000|DH-\d+/);
});

test("P0 cục bộ · Một đơn mới tự báo cho cả hai vai trò, kể cả khi mất phản hồi đặt đơn", async ({page, lab}) => {
  const {admin, deputy} = lab;
  const realTime = process.env.P0_REAL_POLL === "1";
  if (realTime) test.setTimeout(110_000);
  const tabs = [admin, deputy];
  const notices: unknown[] = [];
  for (const tab of tabs) {
    if (!realTime) await tab.clock.install();
    await tab.context().grantPermissions(tab === admin ? ["notifications"] : []);
    await tab.exposeFunction("recordNotice", (args: unknown[]) => notices.push(args));
    await tab.addInitScript(() => {
      const browser = window as unknown as {recordNotice: (args: unknown[]) => void};
      window.Notification = new Proxy(Notification, {
        construct(target, args) {
          const notification = Reflect.construct(target, args);
          browser.recordNotice(args);
          return notification;
        },
      });
    });
    await tab.goto("/admin/don-hang");
    await expect(tab.getByText("Chưa có đơn hàng.")).toBeVisible();
  }
  await button(admin, "Bật thông báo").click();
  await button(admin, "Tiếp tục").click();
  await expect(button(admin, "Tắt thông báo")).toBeVisible();
  await expect(button(deputy, "Thông báo")).toBeVisible();
  await page.goto("/cua-hang?id=board");
  await button(page, "Mua ngay").click();
  await page.getByLabel(/Họ tên người nhận/).fill("Khách thử riêng");
  await page.getByLabel(/Số điện thoại/).fill("0000000000");
  await page.getByLabel(/Địa chỉ giao hàng/).fill("Địa chỉ thử");
  await page.getByRole("checkbox", { name: /xác nhận họ tên/ }).check();
  await button(page, "Đặt hàng thử").click();
  await expect(page.getByRole("dialog")).toContainText("Mất kết nối");
  const committed = Date.now();
  await button(page, "Kiểm tra lại đơn").click();
  await expect(page.getByRole("main")).toContainText("Đã nhận đơn thử");
  expect(notices).toHaveLength(0);
  await Promise.all(tabs.map(async tab => {
    if (!realTime) await tab.clock.fastForward(61_000);
    await expect(tab.getByText("1 đơn hàng mới", {exact: true})).toBeVisible({timeout: realTime ? 75_000 : 5000});
    await expect(button(tab, /^Chi tiết DH-/)).toHaveCount(1);
    if (realTime) console.info("Độ trễ từ lúc mất phản hồi đến khi thấy đơn (ms)", tab === admin ? "A" : "B", Date.now() - committed);
  }));
  await expect.poll(() => notices.length).toBe(1);
  expect(notices[0]).toEqual(["BTEC IC Club", {body: "Có cập nhật mới.", tag: "btec-updates"}]);
  for (const tab of tabs) {
    await button(tab, "Làm mới").click();
    await expect(tab.getByText("1 đơn hàng mới", {exact: true})).toHaveCount(0);
  }
  expect(notices).toHaveLength(1);
});

for (const custom of [true, false]) {
  const prefix = custom ? "YC" : "HT";
  test("P0 cục bộ · " + prefix + " mở lại, đổi khách và xóa khi tab cũ đang mở", async ({ page, lab }) => {
    const { admin, deputy } = lab;
    await page.setViewportSize({ width: custom ? 320 : 768, height: 844 });
    await page.goto(custom ? "/dat-lam-rieng" : "/ho-tro-ky-thuat");
    const subject = "Mạch thử riêng " + prefix;
    const title = page.getByLabel(custom ? "Tên sản phẩm" : "Tiêu đề");
    await expect(title).toBeVisible();
    await title.fill(subject);
    await page.getByLabel("Mô tả").fill("Chi tiết riêng của khách");
    await button(page, custom ? "Gửi yêu cầu" : "Gửi phiếu").click();
    await expect(page.getByRole("alert")).toContainText("Chưa rõ kết quả gửi");
    await button(page, "Thử gửi lại").click();
    await page.getByRole("link", { name: /Theo dõi yêu cầu/ }).click();
    await expect(page.getByRole("main")).toContainText(subject);
    await deputy.goto("/admin/phieu");
    await expect(deputy.getByText("1 phiếu", { exact: true })).toBeVisible();
    await deputy.getByRole("link", { name: new RegExp(prefix + "-\\d+.*" + subject) }).click();
    await expect(deputy.getByRole("log")).toContainText("Chi tiết riêng của khách");
    await expect(button(deputy, "Xóa phiếu")).toHaveCount(0);
    await deputy.getByLabel("Tin nhắn").fill("Phản hồi riêng từ CLB");
    await button(deputy, "Gửi phản hồi").click();
    await expect(deputy.getByLabel("Trạng thái")).toHaveValue("IN_PROGRESS");
    await deputy.getByLabel("Trạng thái").selectOption("COMPLETED");
    await button(deputy, "Cập nhật trạng thái").click();
    await expect(deputy.locator(".rq-heading")).toContainText("Hoàn tất");
    await button(page, "Làm mới").click();
    await expect(page.getByRole("log")).toContainText("Phản hồi riêng từ CLB");
    await expect(page.getByRole("main")).toContainText("Gửi tin mới để mở lại");
    await page.getByLabel("Tin nhắn").fill("Câu hỏi riêng bổ sung");
    await button(page, "Gửi tin").click();
    await expect(page.getByRole("main")).toContainText("Đang trao đổi");
    await button(deputy, "Làm mới").click();
    await expect(deputy.getByRole("log")).toContainText("Câu hỏi riêng bổ sung");
    await expect(deputy.getByLabel("Trạng thái")).toHaveValue("IN_PROGRESS");
    await page.getByLabel("Tin nhắn").fill("Bản nháp riêng");
    const denied = page.waitForResponse("**/api/messages?*");
    await lab.switchCustomer();
    expect((await denied).status()).toBe(404);
    await expect(page.getByRole("main")).toContainText("Không thể mở phiếu");
    await expect(page.getByLabel("Tin nhắn")).toHaveCount(0);
    await expect(page.locator("body")).not.toContainText(/Mạch thử riêng|Chi tiết riêng|Phản hồi riêng|Câu hỏi riêng|Bản nháp riêng/);

    await deputy.getByLabel("Tin nhắn").fill("Tin nhắn sau khi xóa");
    await admin.goto("/admin/phieu");
    await expect(admin.getByText(subject, { exact: true })).toBeVisible();
    await admin.getByText(subject, { exact: true }).click();
    await button(admin, "Xóa phiếu").click();
    await admin.getByRole("dialog").getByRole("button", { name: "Xóa phiếu" }).click();
    await expect(admin.getByRole("main")).toContainText("Không thể mở phiếu");
    const removed = deputy.waitForResponse("**/api/messages?*");
    await button(deputy, "Gửi phản hồi").click();
    expect((await removed).status()).toBe(404);
    await expect(deputy.getByRole("main")).toContainText("Không thể mở phiếu");
    await expect(deputy.getByLabel("Tin nhắn")).toHaveCount(0);
    await expect(deputy.locator("body")).not.toContainText(subject);
  });
}
