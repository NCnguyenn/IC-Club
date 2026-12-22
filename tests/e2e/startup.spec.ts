import { expect, test } from "@playwright/test";
import { resolve } from "node:path";

for (const { path, logout } of [
  { path: "/", logout: false }, { path: "/dang-nhap", logout: false }, { path: "/", logout: true },
  { path: "/tai-khoan", logout: false }, { path: "/ve-clb", logout: true },
  { path: "/admin/khach-hang", logout: false },
]) {
  test("14B.3 · Kiểm tra phiên trước khi tải xong React tại " + path + (logout ? " và bỏ phiên cũ" : ""), async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    const calls: string[] = [];
    await page.route("**/*", async route => {
      const url = new URL(route.request().url());
      if (url.pathname === "/api/me") {
        calls.push("me");
        if (logout && calls.filter(k => k === "me").length === 1) return route.fulfill({ json: {
          user: { id: "stale", fullName: "Phiên cũ", role: "CUSTOMER", emailVerified: true },
          expiresAt: new Date(Date.now() + 60000).toISOString(),
        } });
        return route.fulfill({ status: 401, json: {} });
      }
      if (url.pathname === "/api/club") calls.push("private");
      if (url.pathname === path) return route.fulfill({ path: resolve("dist/index.html") });
      if (!/^\/assets\/[\w.-]+$/.test(url.pathname)) return route.abort();
      if (url.pathname.includes("/index-") && url.pathname.endsWith(".js")) await gate;
      if (url.pathname.includes("/hero-")) calls.push("hero");
      return route.fulfill({ path: resolve("dist", url.pathname.slice(1)) });
    });
    try {
      await page.goto(path, { waitUntil: "commit" });
      await expect.poll(() => calls.includes("me"), { timeout: 3000 }).toBe(true);
      if (path === "/") await expect.poll(() => calls.includes("hero")).toBe(true);
      if (logout) await page.evaluate(() => new Promise<void>(resolve => {
        const sender = new BroadcastChannel("btec-auth");
        const receiver = new BroadcastChannel("btec-auth");
        receiver.onmessage = () => { sender.close(); receiver.close(); resolve(); };
        sender.postMessage("logout");
      }));
    } finally {
      release();
    }
    await expect(page.locator(path === "/" ? ".landing-hero" : "#email")).toBeVisible();
    expect(calls.filter(k => k === "me")).toHaveLength(logout ? 2 : 1);
    expect(calls).not.toContain("private");
    expect(calls.filter(k => k === "hero")).toHaveLength(path === "/" ? 1 : 0);
  });
}
