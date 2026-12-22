import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import sharp from "sharp";
import { defineConfig } from "vite";
import { devApi } from "./scripts/dev-api.ts";

export default defineConfig({
  root: fileURLToPath(new URL("./web", import.meta.url)),
  plugins: [react(), tailwindcss(), devApi(), {
    name: "start-session",
    apply: "build",
    transformIndexHtml(_, { bundle }) {
      const entry = Object.values(bundle ?? {}).find(file => file.type === "chunk" && file.name === "start");
      if (!entry) throw Error("Thiếu mô-đun khởi động.");
      return [{ tag: "script", attrs: { type: "module", async: true, src: "/" + entry.fileName }, injectTo: "head-prepend" }];
    },
  }, {
    name: "public-hero",
    apply: "build",
    async buildStart() {
      const original = fileURLToPath(new URL("./web/public/assets/hero.jpg", import.meta.url));
      for (const width of [800, 1536]) {
        const source = await sharp(original).resize(width).webp({ quality: 82 }).toBuffer();
        this.emitFile({ type: "asset", fileName: `assets/hero-${width}.webp`, source });
      }
    },
  }, {
    name: "netlify-versioned-assets",
    apply: "build",
    enforce: "post",
    generateBundle(_, bundle) {
      // Đường dẫn chính xác để tránh áp dụng cho HTML dự phòng, API hoặc ảnh không có mã phiên bản.
      const source = Object.keys(bundle)
        .filter(file => /^assets\/[\w.-]+-[\w-]{8}\.(js|css|jpg|png|svg|webp|woff2?)$/.test(file))
        .sort()
        .map(file => `/${file}\n  Cache-Control: public, max-age=31536000, immutable\n`)
        .join("");
      this.emitFile({ type: "asset", fileName: "_headers", source });
    },
  }],
  server: {
    fs: {
      // Thư mục gốc còn chứa bản demo và ảnh riêng. Không cho Vite phục vụ toàn bộ kho.
      allow: ["./web", "./assets/landing", "./node_modules"].map(path =>
        fileURLToPath(new URL(path, import.meta.url))),
    },
  },
  build: {
    outDir: fileURLToPath(new URL("./dist", import.meta.url)),
    emptyOutDir: true,
    rolldownOptions: {
      output: {
        codeSplitting: { groups: [{ name: "start", test: /[\\/]src[\\/]auth[\\/](start|client)\.ts$/ }] },
      },
    },
  },
});
