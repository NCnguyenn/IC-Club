import { expect, test } from "@playwright/test";

const preview = "https://deploy-preview-1--btec-ic-club.netlify.app";
const target = process.env.P0_ONLINE_URL;
if (target !== undefined && target !== preview) throw new Error("P0_ONLINE_URL chỉ cho phép Deploy Preview của PR #1.");
const online = target === preview;
const origin = online ? preview : "http://localhost:5173";
test.use({
  baseURL: origin, storageState: { cookies: [], origins: [] }, serviceWorkers: "block",
  viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, ignoreHTTPSErrors: false,
});

test(`P0 · Guest chỉ đọc trang công khai và bị chặn ở trang quản trị (${online ? "Preview PR #1" : "local"})`, async ({ page, context, request }) => {
  if (online) {
    const redirect = await request.get(preview.replace("https:", "http:"), { maxRedirects: 0 });
    expect([301, 302, 307, 308]).toContain(redirect.status());
    expect(redirect.headers().location === preview + "/").toBe(true);
  }

  let blocked = 0;
  let crossOrigin = false;
  page.on("request", req => {
    if (new URL(req.url()).origin !== origin) crossOrigin = true;
  });
  await context.route("**/*", route => {
    const req = route.request();
    const url = new URL(req.url());
    if (req.method() !== "GET" || url.origin !== origin || url.pathname.startsWith("/.netlify/")
      || (url.pathname.startsWith("/api/") && url.pathname !== "/api/me")) {
      blocked++;
      return route.abort();
    }
    return route.continue();
  });
  const session = page.waitForResponse(origin + "/api/me");
  const landing = await page.goto("/");
  expect(landing?.status()).toBe(200);
  const guest = await session;
  expect(guest.status()).toBe(401);
  expect(guest.headers()["cache-control"]).toContain("no-store");
  expect(guest.headers()["content-type"]).toContain("application/json");
  if (online) {
    const tls = await landing!.securityDetails();
    expect(tls?.protocol).toMatch(/^TLS 1\.[23]$/);
    expect(tls!.validFrom).toBeLessThanOrEqual(Date.now() / 1000);
    expect(tls!.validTo).toBeGreaterThan(Date.now() / 1000);
    const headers = landing!.headers();
    expect(headers["strict-transport-security"]).toMatch(/max-age=[1-9]\d*/i);
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("same-origin");
  }
  await expect(page.getByRole("heading", { level: 1, name: "Câu lạc bộ Vi mạch BTEC" })).toBeVisible();
  await expect(page.getByRole("banner").getByRole("link", { name: "Đăng nhập" })).toBeInViewport();
  await expect.poll(() => page.getByAltText("Vi mạch trên bảng mạch điện tử")
    .evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  const admin = await page.goto("/admin/khach-hang");
  expect(admin?.status()).toBe(200);
  if (online) expect(admin!.headers()["cache-control"]).toContain("no-store");
  await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
  expect(await page.evaluate(() => new URLSearchParams(location.search).get("tiep"))).toBe("/admin/khach-hang");
  await expect(page.getByRole("table")).toHaveCount(0);
  expect(blocked).toBe(0);
  expect(crossOrigin).toBe(false);

  const denied = await request.get("/api/admin-customers?pageSize=1", { maxRedirects: 0 });
  expect(denied.status()).toBe(401);
  expect(denied.headers()["cache-control"]).toContain("no-store");
  expect(Object.keys(await denied.json())).toEqual(["error"]);
});
