import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    // Mỗi tệp tích hợp khởi động PostgreSQL riêng trong WASM. Tránh khởi động đồng loạt.
    maxWorkers: 3,
    include: ["tests/**/*.test.ts"],
  },
});
