import { existsSync } from "node:fs";
import { Readable } from "node:stream";
import { resolve } from "node:path";
import { normalizePath, type Plugin } from "vite";

// Khi chạy Vite cục bộ, chỉ nạp Function có trong danh sách cho phép.
const allowedPaths = new Set(["/auth", "/me", "/health", "/admin-customers", "/admin-roles"]);

export function devApi(): Plugin {
  return {
    name: "btec-dev-api",
    apply: "serve",
    configureServer(server) {
      if (existsSync(".env")) process.loadEnvFile();
      server.middlewares.use("/api", async (req, res) => {
        const host = req.headers.host;
        if (!host || !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) {
          res.writeHead(403).end();
          return;
        }
        const path = req.url?.split("?")[0];
        if (!path || !allowedPaths.has(path)) {
          res.writeHead(404).end();
          return;
        }
        try {
          const request = new Request("http://" + host + req.url, {
            method: req.method,
            headers: req.headers as HeadersInit,
            body: req.method === "POST" ? Readable.toWeb(req) : undefined,
            duplex: "half",
          } as RequestInit);
          const file = normalizePath(resolve("netlify/functions" + path + ".ts"));
          const handler = await server.ssrLoadModule("/@fs/" + file);
          const response: Response = await handler.default(request);
          res.statusCode = response.status;
          response.headers.forEach((value, key) => res.setHeader(key, value));
          res.end(Buffer.from(await response.arrayBuffer()));
        } catch {
          res.writeHead(500).end();
        }
      });
    },
  };
}
