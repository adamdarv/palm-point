import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    name: "@palm-point/core",
    environment: "node",
    include: ["src/**/*.test.ts"],
    passWithNoTests: true,
  },
});
