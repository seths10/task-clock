import path from "node:path";
import { defineConfig } from "vitest/config";

// Run the tests in a time zone that isn't UTC (UTC+5:30), so code that uses
// UTC by mistake instead of the viewer's local time fails the tests.
process.env.TZ = "Asia/Kolkata";

export default defineConfig({
  resolve: {
    // Mirror the "@/*" path alias from tsconfig.json so tests can use it too.
    alias: { "@": path.resolve(__dirname) },
  },
  test: {
    environment: "node",
    include: ["**/*.test.ts"],
    exclude: ["node_modules", ".next"],
  },
});
