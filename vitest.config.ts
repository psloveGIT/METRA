import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@metra/engineering-core": path.resolve(
        import.meta.dirname,
        "packages/engineering-core/src/index.ts",
      ),
      "@metra/standards-data": path.resolve(
        import.meta.dirname,
        "packages/standards-data/src/index.ts",
      ),
      "@core": path.resolve(import.meta.dirname, "apps/web/src/core"),
      "@modules": path.resolve(import.meta.dirname, "apps/web/src/modules"),
    },
  },
  test: {
    environment: "node",
    include: ["packages/**/src/**/*.test.ts", "apps/web/src/**/*.test.ts"],
    exclude: ["**/node_modules/**", "**/dist/**", "e2e/**"],
  },
});
