import { readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { expect, it, vi } from "vitest";
import { createDbClient } from "../server/db/client";
import { users } from "../server/db/schema";

const dist = resolve(import.meta.dirname, "../dist");

it("14B · Gói đầu không tải trình biên tập Admin và nghiệp vụ đặt hàng", () => {
  const html = readFileSync(resolve(dist, "index.html"), "utf8");
  const entries = [...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.js)"/g)];
  expect(entries.length).toBeGreaterThan(0);
  const scripts = entries.map(([, file]) => readFileSync(resolve(dist, file)));
  expect(scripts.reduce((size, file) => size + gzipSync(file).length, 0)).toBeLessThan(105_000);
  expect(scripts.some(file => file.includes("Đặt hàng thử") || file.includes("Lưu thay đổi"))).toBe(false);
});

it("14B · Ảnh bìa công khai có bản nhẹ cho màn hình nhỏ", () => {
  for (const [width, budget] of [[800, 105_000], [1536, 255_000]]) {
    const file = resolve(dist, "assets", `hero-${width}.webp`);
    expect(statSync(file).size).toBeLessThan(budget);
    expect(readFileSync(file).toString("ascii", 8, 12)).toBe("WEBP");
  }
});

it("14B · Truy vấn đọc độc lập dùng HTTP, không chuyển hướng hoặc lưu kết quả phiên", async () => {
  const query = vi.fn<typeof fetch>(async () => Response.json({ fields: [], rows: [], rowCount: 0, command: "SELECT" }));
  vi.stubGlobal("fetch", query);
  vi.stubEnv("DATABASE_URL", "postgresql://test@fixture.example.test/db");
  try {
    const client = createDbClient("read");
    await client.db.select({ id: users.id }).from(users).limit(1);
    await client.close();
    expect(query.mock.calls.length).toBe(1);
    const [, init = {}] = query.mock.calls[0];
    expect(init.redirect).toBe("error");
    expect(init.cache).toBe("no-store");
    expect(init.signal).toBeInstanceOf(AbortSignal);
  } finally {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  }
});
