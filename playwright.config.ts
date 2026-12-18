import fs from "node:fs";
import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

function resolveWindowsChannel(): "msedge" | "chrome" | undefined {
  if (process.env.PLAYWRIGHT_CHANNEL === "msedge" || process.env.PLAYWRIGHT_CHANNEL === "chrome") {
    return process.env.PLAYWRIGHT_CHANNEL;
  }
  if (process.env.CI) {
    return undefined;
  }
  if (process.platform !== "win32") {
    return undefined;
  }

  const edgeCandidates = [
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  ];
  for (const candidate of edgeCandidates) {
    if (fs.existsSync(candidate)) {
      return "msedge";
    }
  }

  const localAppData = process.env.LOCALAPPDATA ?? "";
  const chromeCandidates = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    ...(localAppData ? [path.join(localAppData, "Google\\Chrome\\Application\\chrome.exe")] : []),
  ];
  for (const candidate of chromeCandidates) {
    if (fs.existsSync(candidate)) {
      return "chrome";
    }
  }

  return "msedge";
}

const channel = resolveWindowsChannel();
const basePath =
  process.env.PLAYWRIGHT_BASE_PATH || (process.env.GITHUB_ACTIONS === "true" ? "/METRA/" : "/");
const normalizedBasePath = basePath.endsWith("/") ? basePath : `${basePath}/`;
const previewOrigin = "http://127.0.0.1:4173";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  timeout: 30_000,
  use: {
    baseURL: `${previewOrigin}${normalizedBasePath}`,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "desktop-chromium",
      use: {
        ...devices["Desktop Chrome"],
        ...(channel ? { channel } : {}),
      },
    },
  ],
  webServer: {
    command: "pnpm --filter @metra/web preview --host 127.0.0.1 --port 4173 --strictPort",
    url: `${previewOrigin}${normalizedBasePath}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
