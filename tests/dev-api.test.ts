import { createServer } from "node:http";
import { expect, it, vi } from "vitest";
import type { ViteDevServer } from "vite";
import { devApi } from "../scripts/dev-api";

it("Vite chuyển PATCH, callback, gửi OTP và nhiều cookie như Functions", async () => {
  const server = createServer();
  const mock = {
    middlewares: { use: (_path: string, handle: () => void) => server.on("request", handle) },
    ssrLoadModule: vi.fn(async (file: string) => ({
      default: async (r: Request) => Response.json({
        file: file.split("/").pop(), path: new URL(r.url).pathname, body: await r.text(),
      }, { headers: [["set-cookie", "first=a"], ["set-cookie", "second=b"]] }),
    })),
  };
  const hook = devApi().configureServer;
  if (typeof hook !== "function") throw new Error();
  const noEnv = vi.spyOn(process, "loadEnvFile").mockImplementation(() => {});
  try {
    await hook.call({} as never, mock as unknown as ViteDevServer);
  } finally {
    noEnv.mockRestore();
  }
  await new Promise<void>(done => server.listen(0, "127.0.0.1", done));
  try {
    const addr = server.address();
    if (!addr || typeof addr === "string") throw new Error();
    const url = "http://127.0.0.1:" + addr.port;
    for (const [path, file, method] of [["/me", "me.ts", "PATCH"], ["/auth","auth.ts"], ["/auth-otp-send","auth-otp-send.ts"],
      ["/auth-google","auth.ts"], ["/auth-google/callback","auth.ts"], ["/admin-products","admin-products.ts","PATCH"],
      ["/cart", "cart.ts", "PUT"], ["/favorites", "favorites.ts", "DELETE"],
      ["/orders", "orders.ts", "POST"], ["/admin-orders?code=DH-0001", "admin-orders.ts"],
      ["/messages?code=HT-0001", "messages.ts", "POST"], ["/messages?code=YC-0001&admin=1", "messages.ts"],
      ["/admin-requests?page=1", "admin-requests.ts"], ["/admin-requests", "admin-requests.ts", "DELETE"],
      ["/admin-changes?after=1", "admin-changes.ts"],
      ["/admin-overview", "admin-overview.ts"],
      ["/requests", "requests.ts", "POST"], ["/requests?code=YC-0001", "requests.ts"]]) {
      const r = await fetch(url + path, method ? { method, body:"{}" } : {});
      expect(r.status).toBe(200);
      expect(await r.json()).toEqual({file, path:"/api" + path.split("?")[0], body:method ? "{}" : ""});
      expect(r.headers.getSetCookie()).toEqual(["first=a","second=b"]);
    }
    expect((await fetch(url + "/auth-google/other")).status).toBe(404);
  } finally {
    server.close();
  }
});
