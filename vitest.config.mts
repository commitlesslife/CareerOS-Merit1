import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "."),
      "server-only": path.resolve(import.meta.dirname, "tests/mocks/server-only.ts"),
    },
  },
  test: {
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      // The rules, scoring, prompts and services live in lib/; screens are covered by
      // component tests but are not held to a number.
      include: ["lib/**/*.{ts,tsx}"],
      reporter: ["text-summary", "html"],
      thresholds: { statements: 90, lines: 90, functions: 90, branches: 80 },
    },
  },
});
