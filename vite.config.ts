import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import sharp from "sharp";
import { defineConfig } from "vite";
import { devApi } from "./scripts/dev-api.ts";

export default defineConfig({
  root: fileURLToPath(new URL("./web", import.meta.url)),
  plugins: [react(), tailwindcss(), devApi(), {
    name: "public-hero",
    apply: "build",
    async buildStart() {
      const original = fileURLToPath(new URL("./web/public/assets/hero.jpg", import.meta.url));
      for (const width of [800, 1536]) {
        const source = await sharp(original).resize(width).webp({ quality: 82 }).toBuffer();
        this.emitFile({ type: "asset", fileName: `assets/hero-${width}.webp`, source });
      }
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
  },
});
