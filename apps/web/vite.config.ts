import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const base = process.env.GITHUB_ACTIONS === "true" ? "/METRA/" : "/";

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "prompt",
      injectRegister: "auto",
      base,
      scope: base,
      includeManifestIcons: false,
      manifest: {
        id: base,
        name: "METRA v2.0 — Engineering Reference & Workbench",
        short_name: "METRA",
        description:
          "100% offline-first bilingual engineering reference, 10 discipline modules, AI copilot, and ISO 7200 calculation workbench.",
        start_url: base,
        scope: base,
        display: "standalone",
        orientation: "any",
        background_color: "#111214",
        theme_color: "#111214",
        lang: "fa",
        dir: "rtl",
        categories: ["productivity", "utilities", "education"],
        icons: [
          {
            src: "icons/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "icons/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "icons/maskable-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "maskable",
          },
          {
            src: "icons/maskable-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
          {
            src: "icons/icon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2,json}"],
        cleanupOutdatedCaches: true,
        navigateFallback: "index.html",
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  resolve: {
    alias: {
      "@core": path.resolve(__dirname, "src/core"),
      "@modules": path.resolve(__dirname, "src/modules"),
    },
  },
  build: {
    target: "es2023",
    sourcemap: false,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "vendor-react",
              test: /node_modules[\\/](?:react|react-dom|scheduler)[\\/]/,
              priority: 40,
            },
            {
              name: "vendor-dexie",
              test: /node_modules[\\/]dexie[\\/]/,
              priority: 30,
            },
            {
              name: "vendor-zod",
              test: /node_modules[\\/]zod[\\/]/,
              priority: 30,
            },
            {
              name: "vendor-decimal",
              test: /node_modules[\\/]decimal\.js[\\/]/,
              priority: 30,
            },
            {
              name: "vendor-icons",
              test: /node_modules[\\/]lucide-react[\\/]/,
              priority: 20,
            },
          ],
        },
      },
    },
  },
});
