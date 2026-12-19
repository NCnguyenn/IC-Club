import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { devApi } from "./scripts/dev-api.ts";

export default defineConfig({
  root: fileURLToPath(new URL("./web", import.meta.url)),
  plugins: [react(), tailwindcss(), devApi()],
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
