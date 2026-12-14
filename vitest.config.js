// Vitest only runs unit tests. The Playwright files in tests/e2e are left for Playwright.
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: { include: ["tests/unit/**/*.test.js"] },
});
