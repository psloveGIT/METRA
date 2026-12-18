#!/usr/bin/env node
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");

const GATES = {
  "guard:sources": { cmd: "cmd", args: ["/c", "pnpm", "run", "guard:sources"] },
  check: { cmd: "cmd", args: ["/c", "pnpm", "check"] },
  typecheck: { cmd: "cmd", args: ["/c", "pnpm", "typecheck"] },
  test: { cmd: "cmd", args: ["/c", "pnpm", "test"] },
  build: { cmd: "cmd", args: ["/c", "pnpm", "build"] },
  "build:pages": { cmd: "cmd", args: ["/c", "pnpm", "run", "build:pages"] },
  "test:e2e": { cmd: "cmd", args: ["/c", "pnpm", "test:e2e"] },
};

const DEFAULT_GATES = ["guard:sources", "check", "typecheck", "test", "build", "test:e2e"];

let framingMode = "ndjson";

function runCommand(cmd, args, cwd) {
  return new Promise((resolve) => {
    const startedAt = Date.now();
    const child = spawn(cmd, args, {
      cwd,
      shell: false,
      windowsHide: true,
      env: process.env,
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (c) => {
      stdout += c.toString();
    });
    child.stderr.on("data", (c) => {
      stderr += c.toString();
    });
    child.on("error", (err) => {
      resolve({
        exitCode: 1,
        durationMs: Date.now() - startedAt,
        stdout,
        stderr: `${stderr}\n${err.message}`,
      });
    });
    child.on("close", (code) => {
      resolve({ exitCode: code ?? 1, durationMs: Date.now() - startedAt, stdout, stderr });
    });
  });
}

function sendMessage(msg) {
  const json = JSON.stringify(msg);
  if (framingMode === "lsp") {
    const header = `Content-Length: ${Buffer.byteLength(json, "utf8")}\r\n\r\n`;
    process.stdout.write(header + json);
  } else {
    process.stdout.write(`${json}\n`);
  }
}

const sendResult = (id, result) => sendMessage({ jsonrpc: "2.0", id, result });
const sendError = (id, code, message) =>
  sendMessage({ jsonrpc: "2.0", id, error: { code, message } });

async function handleToolCall(name, args = {}) {
  if (name !== "run_metra_checks") {
    return { isError: true, content: [{ type: "text", text: `Unknown tool: ${name}` }] };
  }

  const requestedGates =
    Array.isArray(args.gates) && args.gates.length > 0 ? args.gates : DEFAULT_GATES;

  const invalid = requestedGates.filter((g) => !GATES[g]);
  if (invalid.length > 0) {
    return {
      isError: true,
      content: [{ type: "text", text: `Invalid gate(s): ${invalid.join(", ")}` }],
    };
  }

  const results = [];
  let allPassed = true;

  for (const gateName of requestedGates) {
    const gate = GATES[gateName];
    const res = await runCommand(gate.cmd, gate.args, PROJECT_ROOT);
    const passed = res.exitCode === 0;
    if (!passed) allPassed = false;

    const output = [res.stdout.trim(), res.stderr.trim()].filter(Boolean).join("\n").slice(-4000);
    results.push({
      gate: gateName,
      status: passed ? "PASS" : "FAIL",
      exitCode: res.exitCode,
      durationMs: res.durationMs,
      output: output || "(no output)",
    });

    if (!passed && args.stopOnFailure !== false) break;
  }

  const summary = [
    `METRA Verification Report (${allPassed ? "ALL PASSED" : "FAILED"})`,
    `Workspace: ${PROJECT_ROOT}`,
    "",
    ...results.map(
      (r) => `[${r.status}] ${r.gate} (${r.durationMs}ms, exit=${r.exitCode})\n${r.output}\n---`,
    ),
  ].join("\n");

  return { isError: !allPassed, content: [{ type: "text", text: summary }] };
}

async function handleRequest(req) {
  if (!req || typeof req !== "object") return;
  const { id, method, params } = req;

  if (method === "initialize") {
    return sendResult(id, {
      protocolVersion: params?.protocolVersion || "2024-11-05",
      capabilities: { tools: {} },
      serverInfo: { name: "metra-checks", version: "1.0.0" },
    });
  }
  if (method === "notifications/initialized") return;
  if (method === "ping") return sendResult(id, {});
  if (method === "tools/list") {
    return sendResult(id, {
      tools: [
        {
          name: "run_metra_checks",
          description:
            "Run METRA's 6 mandatory automated gates (guard:sources, check, typecheck, test, build, test:e2e) plus optional build:pages via cmd.exe.",
          inputSchema: {
            type: "object",
            properties: {
              gates: {
                type: "array",
                items: {
                  type: "string",
                  enum: [
                    "guard:sources",
                    "check",
                    "typecheck",
                    "test",
                    "build",
                    "build:pages",
                    "test:e2e",
                  ],
                },
              },
              stopOnFailure: { type: "boolean" },
            },
          },
        },
      ],
    });
  }
  if (method === "tools/call") {
    return sendResult(id, await handleToolCall(params?.name, params?.arguments));
  }
  if (id !== undefined) sendError(id, -32601, `Method not found: ${method}`);
}

let buffer = Buffer.alloc(0);
process.stdin.on("data", (chunk) => {
  buffer = Buffer.concat([buffer, chunk]);
  while (true) {
    const str = buffer.toString("utf8");
    const headerMatch = str.match(/^Content-Length:\s*(\d+)\r?\n\r?\n/i);
    if (headerMatch) {
      framingMode = "lsp";
      const len = Number(headerMatch[1]);
      const headerBytes = Buffer.byteLength(headerMatch[0], "utf8");
      if (buffer.length < headerBytes + len) break;
      const body = buffer.subarray(headerBytes, headerBytes + len).toString("utf8");
      buffer = buffer.subarray(headerBytes + len);
      try {
        handleRequest(JSON.parse(body));
      } catch {
        // Ignore malformed JSON-RPC frame
      }
      continue;
    }
    const nl = buffer.indexOf("\n");
    if (nl === -1) break;
    const line = buffer.subarray(0, nl).toString("utf8").trim();
    buffer = buffer.subarray(nl + 1);
    if (!line) continue;
    try {
      handleRequest(JSON.parse(line));
    } catch {
      // Ignore malformed NDJSON line
    }
  }
});
