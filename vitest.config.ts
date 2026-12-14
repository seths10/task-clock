import path from "node:path";
import { defineConfig } from "vitest/config";

// Not UTC, so code that uses UTC by mistake fails.
process.env.TZ = "Asia/Kolkata";

export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(__dirname) },
  },
  test: {
    environment: "node",
    include: ["**/*.test.ts"],
    exclude: ["node_modules", ".next"],
  },
});
