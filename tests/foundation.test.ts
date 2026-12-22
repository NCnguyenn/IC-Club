import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import healthHandler from "../netlify/functions/health";
import { EntryPage } from "../web/src/main";

const rootDir = resolve(import.meta.dirname, "..");
const distDir = join(rootDir, "dist");

const forbiddenDemoMarkers = [
  "Lương Minh Khang",
  "Trần Văn Nhuộm",
  "Nguyễn Phước Nghĩa",
  "0704795475",
  "0911958469",
  "setupCode",
  "btec_session",
  "btec-ic-shop-cart-v1",
  "btec-ic-shop-buyer-v1",
  "shop.sqlite",
  "/api/login",
  "/api/admin/setup",
];

function collectFiles(dir: string): string[] {
  const entries = readdirSync(dir, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const fullPath = join(dir, entry.name);
    return entry.isDirectory() ? collectFiles(fullPath) : [fullPath];
  });
}

describe("Phase 1 — API /api/health", () => {
  it("trả về HTTP 200 chỉ gồm trạng thái dịch vụ và không lộ biến môi trường", async () => {
    const sentinel = "SECRET_SENTINEL_9f3a8c2e";
    process.env.FOUNDATION_TEST_SECRET = sentinel;
    try {
      const response = await healthHandler(new Request("https://example.test/api/health", { method: "GET" }));
      const rawBody = await response.text();
      const serializedHeaders = JSON.stringify([...response.headers.entries()]);

      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toContain("application/json");
      expect(response.headers.get("cache-control")).toContain("no-store");
      expect(JSON.parse(rawBody)).toEqual({ status: "ok", service: "btec-ic-club" });
      expect(rawBody).not.toContain(sentinel);
      expect(rawBody).not.toContain("FOUNDATION_TEST_SECRET");
      expect(serializedHeaders).not.toContain(sentinel);
    } finally {
      delete process.env.FOUNDATION_TEST_SECRET;
    }
  });

  it("từ chối phương thức không phải GET/HEAD bằng HTTP 405", async () => {
    const response = await healthHandler(new Request("https://example.test/api/health", { method: "POST" }));
    expect(response.status).toBe(405);
    expect(response.headers.get("allow")).toBe("GET, HEAD");
  });

  it.each(["GET", "HEAD", "POST"])("trả đủ header bảo vệ cho %s", async (method) => {
    const response = await healthHandler(new Request("https://example.test/api/health", { method }));
    if (method === "HEAD") {
      expect(response.status).toBe(200);
      expect(response.body).toBeNull();
    }

    expect(Object.fromEntries(response.headers)).toMatchObject({
      "cache-control": "no-store",
      "referrer-policy": "same-origin",
      "x-content-type-options": "nosniff",
    });
  });
});

describe("Phase 1 — Giao diện vào dành cho Guest", () => {
  it("hiển thị chỉ dẫn đăng nhập tiếng Việt, không lộ dữ liệu riêng và không có luồng đăng nhập giả", () => {
    const html = renderToStaticMarkup(createElement(EntryPage));

    expect(html).toContain("Đăng nhập");
    expect(html).toContain("BTEC IC Club");
    expect(html).not.toContain("<form");
    expect(html).not.toContain('type="password"');
    for (const marker of forbiddenDemoMarkers) {
      expect(html).not.toContain(marker);
    }
  });
});

describe("Phase 1 — Cấu hình triển khai và bản dựng dist/", () => {
  it("Netlify Free chỉ có hai quy tắc theo IP và tên miền", async () => {
    const functions = import.meta.glob<{ config?: { rateLimit?: unknown } }>("../netlify/functions/*.ts");
    const limited = [];
    for (const [file, load] of Object.entries(functions)) {
      if ((await load()).config?.rateLimit) limited.push(file.split("/").pop());
    }
    expect(limited.sort()).toEqual(["auth-otp-send.ts", "auth.ts"]);
    expect(readFileSync(join(rootDir, "netlify.toml"), "utf8")).not.toMatch(/rate_limit/i);
  });

  it("cấu hình netlify.toml xuất bản dist và định tuyến /api/* trước fallback SPA", () => {
    const toml = readFileSync(join(rootDir, "netlify.toml"), "utf8");
    const apiIndex = toml.indexOf('from = "/api/*"');
    const spaIndex = toml.indexOf('from = "/*"');

    expect(toml).toMatch(/publish\s*=\s*"dist"/);
    expect(toml).toMatch(/functions\s*=\s*"netlify\/functions"/);
    expect(toml).toContain('to = "/.netlify/functions/:splat"');
    expect(apiIndex).toBeGreaterThan(-1);
    expect(spaIndex).toBeGreaterThan(apiIndex);
  });

  it("loại trừ tệp bí mật, SQLite và bản dựng khỏi .gitignore", () => {
    const ignore = readFileSync(join(rootDir, ".gitignore"), "utf8");
    for (const pattern of ["/data/", "node_modules/", "dist/", ".env", ".env.*", "*.sqlite"]) {
      expect(ignore).toContain(pattern);
    }
  });

  it("gói dist/ không chứa mã nguồn demo cũ, SQLite, .env hay dữ liệu riêng", () => {
    expect(existsSync(join(distDir, "index.html"))).toBe(true);

    const files = collectFiles(distDir);
    const relPaths = files.map((file) => relative(distDir, file).replaceAll("\\", "/"));

    for (const relPath of relPaths) {
      expect(relPath).not.toMatch(/(^|\/)(server|database|catalog)\.js$/);
      expect(relPath).not.toMatch(/(^|\/)Chay-website\.cmd$/i);
      expect(relPath).not.toMatch(/\.sqlite/i);
      expect(relPath).not.toMatch(/(^|\/)\.env/);
      expect(relPath).not.toMatch(/(^|\/)data\//);
      expect(relPath).not.toMatch(/profile-|robot-|den-|moc-khoa-/i);
    }

    for (const file of files) {
      if (!/\.(html|js|css|json)$/.test(file)) continue;
      const content = readFileSync(file, "utf8");
      expect(/quang khắc|Robot xe xúc mini|BTEC & Koala|s3_secret_access_key|X-Amz-Signature/i.test(content)).toBe(false);
      expect(/ESP32 DevKit|Robot mini vỏ xám|Arduino Uno R3|products\/esp32|img-robot-|catalog\.jpg/i.test(content)).toBe(false);
      for (const marker of forbiddenDemoMarkers) {
        expect(content, `${relative(distDir, file)} chứa "${marker}"`).not.toContain(marker);
      }
    }
  });
});
