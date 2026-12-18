#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");

const isWin = process.platform === "win32";
const command = isWin ? "cmd.exe" : "pnpm";
const args = isWin
  ? ["/c", "pnpm", "--filter", "@metra/web", "build"]
  : ["--filter", "@metra/web", "build"];

const result = spawnSync(command, args, {
  cwd: PROJECT_ROOT,
  stdio: "inherit",
  env: {
    ...process.env,
    GITHUB_ACTIONS: "true",
  },
});

if (result.error) {
  console.error(result.error);
  process.exit(1);
}

process.exit(result.status ?? 1);
