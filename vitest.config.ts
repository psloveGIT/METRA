import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: [
      {
        find: "@metra/engineering-core/converters",
        replacement: path.resolve(
          import.meta.dirname,
          "packages/engineering-core/src/converters/index.ts",
        ),
      },
      {
        find: "@metra/engineering-core/materials",
        replacement: path.resolve(
          import.meta.dirname,
          "packages/engineering-core/src/calculators/materials/index.ts",
        ),
      },
      {
        find: "@metra/engineering-core/mechanical",
        replacement: path.resolve(
          import.meta.dirname,
          "packages/engineering-core/src/calculators/mechanical/index.ts",
        ),
      },
      {
        find: "@metra/engineering-core/instrumentation",
        replacement: path.resolve(
          import.meta.dirname,
          "packages/engineering-core/src/calculators/instrumentation/index.ts",
        ),
      },
      {
        find: "@metra/engineering-core/electrical",
        replacement: path.resolve(
          import.meta.dirname,
          "packages/engineering-core/src/calculators/electrical/index.ts",
        ),
      },
      {
        find: "@metra/engineering-core/coatings",
        replacement: path.resolve(
          import.meta.dirname,
          "packages/engineering-core/src/calculators/coatings/index.ts",
        ),
      },
      {
        find: "@metra/engineering-core/reference-wiki",
        replacement: path.resolve(
          import.meta.dirname,
          "packages/engineering-core/src/calculators/reference-wiki/index.ts",
        ),
      },
      {
        find: "@metra/engineering-core/plant-equipment",
        replacement: path.resolve(
          import.meta.dirname,
          "packages/engineering-core/src/calculators/plant-equipment/index.ts",
        ),
      },
      {
        find: "@metra/engineering-core/process-piping",
        replacement: path.resolve(
          import.meta.dirname,
          "packages/engineering-core/src/calculators/process-piping/index.ts",
        ),
      },
      {
        find: "@metra/engineering-core/ai",
        replacement: path.resolve(import.meta.dirname, "packages/engineering-core/src/ai/index.ts"),
      },
      {
        find: "@metra/engineering-core",
        replacement: path.resolve(import.meta.dirname, "packages/engineering-core/src/index.ts"),
      },
      {
        find: "@metra/standards-data/unit-converter",
        replacement: path.resolve(
          import.meta.dirname,
          "packages/standards-data/src/datasets/unit-converter/index.ts",
        ),
      },
      {
        find: "@metra/standards-data/standards-guide",
        replacement: path.resolve(
          import.meta.dirname,
          "packages/standards-data/src/datasets/standards-guide.ts",
        ),
      },
      {
        find: "@metra/standards-data/materials",
        replacement: path.resolve(
          import.meta.dirname,
          "packages/standards-data/src/datasets/materials/index.ts",
        ),
      },
      {
        find: "@metra/standards-data/mechanical",
        replacement: path.resolve(
          import.meta.dirname,
          "packages/standards-data/src/datasets/mechanical/index.ts",
        ),
      },
      {
        find: "@metra/standards-data/instrumentation",
        replacement: path.resolve(
          import.meta.dirname,
          "packages/standards-data/src/datasets/instrumentation/index.ts",
        ),
      },
      {
        find: "@metra/standards-data/electrical",
        replacement: path.resolve(
          import.meta.dirname,
          "packages/standards-data/src/datasets/electrical/index.ts",
        ),
      },
      {
        find: "@metra/standards-data/coatings",
        replacement: path.resolve(
          import.meta.dirname,
          "packages/standards-data/src/datasets/coatings/index.ts",
        ),
      },
      {
        find: "@metra/standards-data/reference-wiki",
        replacement: path.resolve(
          import.meta.dirname,
          "packages/standards-data/src/datasets/reference-wiki/index.ts",
        ),
      },
      {
        find: "@metra/standards-data/plant-equipment",
        replacement: path.resolve(
          import.meta.dirname,
          "packages/standards-data/src/datasets/plant-equipment/index.ts",
        ),
      },
      {
        find: "@metra/standards-data/process-piping",
        replacement: path.resolve(
          import.meta.dirname,
          "packages/standards-data/src/datasets/process-piping/index.ts",
        ),
      },
      {
        find: "@metra/standards-data",
        replacement: path.resolve(import.meta.dirname, "packages/standards-data/src/index.ts"),
      },
      {
        find: "@core",
        replacement: path.resolve(import.meta.dirname, "apps/web/src/core"),
      },
      {
        find: "@modules",
        replacement: path.resolve(import.meta.dirname, "apps/web/src/modules"),
      },
    ],
  },
  test: {
    environment: "node",
    include: ["packages/**/src/**/*.test.ts", "apps/web/src/**/*.test.ts"],
    exclude: ["**/node_modules/**", "**/dist/**", "e2e/**"],
  },
});
