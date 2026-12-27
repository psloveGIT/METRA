import { renderBidiProse, TechValue } from "@core/ui";
import { hasPersianOrArabic } from "@metra/engineering-core";
import { Fragment, type ReactNode } from "react";

export type AiMessageBlock =
  | { readonly kind: "heading"; readonly level: number; readonly text: string }
  | { readonly kind: "hr" }
  | {
      readonly kind: "table";
      readonly headers: readonly string[];
      readonly rows: readonly (readonly string[])[];
    }
  | { readonly kind: "math"; readonly text: string }
  | { readonly kind: "code"; readonly language: string; readonly text: string }
  | { readonly kind: "ul"; readonly items: readonly string[] }
  | { readonly kind: "ol"; readonly items: readonly string[] }
  | { readonly kind: "paragraph"; readonly text: string };

const HR_LINE_RE = /^(?:---+|\*\*\*+|___+)$/;
const TABLE_SEP_CELL_RE = /^:?-{3,}:?$/;

function splitTableCells(line: string): string[] {
  let trimmed = line.trim();
  if (trimmed.startsWith("|")) trimmed = trimmed.slice(1);
  if (trimmed.endsWith("|") && !trimmed.endsWith("\\|")) trimmed = trimmed.slice(0, -1);

  const cells: string[] = [];
  let current = "";
  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (ch === "\\" && trimmed[i + 1] === "|") {
      current += "|";
      i++;
      continue;
    }
    if (ch === "|") {
      cells.push(current.trim());
      current = "";
      continue;
    }
    current += ch;
  }
  cells.push(current.trim());
  return cells;
}

function isTableSeparatorRow(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes("|") || !trimmed.includes("-")) return false;
  const cells = splitTableCells(trimmed);
  return cells.length > 0 && cells.every((c) => TABLE_SEP_CELL_RE.test(c));
}

function isTableStart(lines: readonly string[], idx: number): boolean {
  const headerLine = (lines[idx] ?? "").trim();
  const sepLine = (lines[idx + 1] ?? "").trim();
  if (!headerLine.includes("|") || !sepLine) return false;
  if (!isTableSeparatorRow(sepLine)) return false;
  const headerCells = splitTableCells(headerLine);
  const sepCells = splitTableCells(sepLine);
  if (headerCells.length === 0 || sepCells.length === 0) return false;
  return (
    headerCells.length >= 2 ||
    (headerLine.startsWith("|") && headerLine.endsWith("|") && headerCells.length >= 1)
  );
}

const SIMPLE_LATEX_MAP: readonly (readonly [RegExp, string])[] = [
  [/\\left\b/g, ""],
  [/\\right\b/g, ""],
  [/\\cdot\b/g, "·"],
  [/\\times\b/g, "×"],
  [/\\div\b/g, "÷"],
  [/\\pm\b/g, "±"],
  [/\\mp\b/g, "∓"],
  [/\\approx\b/g, "≈"],
  [/\\neq\b/g, "≠"],
  [/\\ne\b/g, "≠"],
  [/\\leq?\b/g, "≤"],
  [/\\geq?\b/g, "≥"],
  [/\\infty\b/g, "∞"],
  [/\\cos\s*\\varphi\b/g, "cosφ"],
  [/\\cos\s*\\phi\b/g, "cosφ"],
  [/\\sin\s*\\varphi\b/g, "sinφ"],
  [/\\sin\s*\\phi\b/g, "sinφ"],
  [/\\varphi\b/g, "φ"],
  [/\\phi\b/g, "φ"],
  [/\\eta\b/g, "η"],
  [/\\Delta\b/g, "Δ"],
  [/\\delta\b/g, "δ"],
  [/\\Omega\b/g, "Ω"],
  [/\\omega\b/g, "ω"],
  [/\\mu\b/g, "µ"],
  [/\\rho\b/g, "ρ"],
  [/\\sigma\b/g, "σ"],
  [/\\pi\b/g, "π"],
  [/\\theta\b/g, "θ"],
  [/\\lambda\b/g, "λ"],
  [/\\alpha\b/g, "α"],
  [/\\beta\b/g, "β"],
  [/\\gamma\b/g, "γ"],
  [/\\degree\b/g, "°"],
  [/\^\\circ\b/g, "°"],
  [/\\cos\b/g, "cos"],
  [/\\sin\b/g, "sin"],
  [/\\tan\b/g, "tan"],
  [/\\log\b/g, "log"],
  [/\\ln\b/g, "ln"],
];

function readBalancedBraces(
  input: string,
  openIdx: number,
): { readonly content: string; readonly endIdx: number } | null {
  if (input[openIdx] !== "{") return null;
  let depth = 0;
  for (let i = openIdx; i < input.length; i++) {
    if (input[i] === "{") depth++;
    else if (input[i] === "}") {
      depth--;
      if (depth === 0) {
        return { content: input.slice(openIdx + 1, i), endIdx: i };
      }
    }
  }
  return null;
}

function replaceCommandWithArg(
  input: string,
  command: string,
  transform: (arg: string) => string,
): string {
  let out = input;
  let guard = 0;
  while (guard < 24) {
    guard++;
    const idx = out.indexOf(command);
    if (idx === -1) break;
    let cursor = idx + command.length;
    while (out[cursor] === " ") cursor++;
    const arg = readBalancedBraces(out, cursor);
    if (!arg) break;
    out = `${out.slice(0, idx)}${transform(arg.content)}${out.slice(arg.endIdx + 1)}`;
  }
  return out;
}

function replaceFrac(input: string): string {
  let out = input;
  let guard = 0;
  while (guard < 24) {
    guard++;
    const idx = out.indexOf("\\frac");
    if (idx === -1) break;
    let cursor = idx + 5;
    while (out[cursor] === " ") cursor++;
    const num = readBalancedBraces(out, cursor);
    if (!num) break;
    cursor = num.endIdx + 1;
    while (out[cursor] === " ") cursor++;
    const den = readBalancedBraces(out, cursor);
    if (!den) break;
    const cleanNum = replaceFrac(num.content).trim();
    const cleanDen = replaceFrac(den.content).trim();
    const numStr = /[+-]/.test(cleanNum) && !/^\(.*\)$/.test(cleanNum) ? `(${cleanNum})` : cleanNum;
    const denNeedsParens =
      /[\s·×÷/+-]/.test(cleanDen) && !/^\(.*\)$/.test(cleanDen) && !/^√\([^()]+\)$/.test(cleanDen);
    const denStr = denNeedsParens ? `(${cleanDen})` : cleanDen;
    out = `${out.slice(0, idx)}${numStr} / ${denStr}${out.slice(den.endIdx + 1)}`;
  }
  return out;
}

export function convertLatexToUnicode(raw: string): string {
  let out = raw.trim();
  out = replaceCommandWithArg(out, "\\text", (c) => c);
  out = replaceCommandWithArg(out, "\\mathrm", (c) => c);
  out = replaceCommandWithArg(out, "\\mathbf", (c) => c);
  out = replaceCommandWithArg(out, "\\sqrt", (c) => {
    const inner = convertLatexToUnicode(c);
    return /^[A-Za-z0-9]$/.test(inner) ? `√${inner}` : `√(${inner})`;
  });
  out = replaceFrac(out);
  for (const [pattern, replacement] of SIMPLE_LATEX_MAP) {
    out = out.replace(pattern, replacement);
  }
  out = out
    .replace(/\^\{2\}/g, "²")
    .replace(/\^2\b/g, "²")
    .replace(/\^\{3\}/g, "³")
    .replace(/\^3\b/g, "³")
    .replace(/\\[,;!]/g, " ")
    .replace(/\\_/g, "_")
    .replace(/\{([A-Za-z0-9_]+)\}/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
  return out;
}

export function parseAiMessageBlocks(raw: string): AiMessageBlock[] {
  const blocks: AiMessageBlock[] = [];
  const normalized = raw.replace(/\r\n/g, "\n");
  const lines = normalized.split("\n");
  let i = 0;

  while (i < lines.length) {
    const line = lines[i] ?? "";
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const language = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !(lines[i] ?? "").trim().startsWith("```")) {
        codeLines.push(lines[i] ?? "");
        i++;
      }
      if (i < lines.length) i++;
      blocks.push({ kind: "code", language, text: codeLines.join("\n").trimEnd() });
      continue;
    }

    // Display math block: \[ ... \] or $$ ... $$
    if (trimmed.startsWith("\\[") || trimmed.startsWith("$$")) {
      const isBracket = trimmed.startsWith("\\[");
      const closeToken = isBracket ? "\\]" : "$$";
      const startContent = trimmed.slice(2);
      const closeInSame = startContent.indexOf(closeToken);
      if (closeInSame !== -1) {
        const inner = startContent.slice(0, closeInSame).trim();
        blocks.push({ kind: "math", text: convertLatexToUnicode(inner) });
        const after = startContent.slice(closeInSame + 2).trim();
        if (after) blocks.push({ kind: "paragraph", text: after });
        i++;
        continue;
      }
      const mathLines: string[] = [startContent];
      i++;
      while (i < lines.length) {
        const cur = lines[i] ?? "";
        const closeIdx = cur.indexOf(closeToken);
        if (closeIdx !== -1) {
          mathLines.push(cur.slice(0, closeIdx));
          i++;
          break;
        }
        mathLines.push(cur);
        i++;
      }
      blocks.push({ kind: "math", text: convertLatexToUnicode(mathLines.join(" ")) });
      continue;
    }

    // Horizontal rule
    if (HR_LINE_RE.test(trimmed)) {
      blocks.push({ kind: "hr" });
      i++;
      continue;
    }

    // GFM pipe table
    if (isTableStart(lines, i)) {
      const headers = splitTableCells(trimmed);
      i += 2; // Skip header & separator rows
      const rows: string[][] = [];
      while (i < lines.length) {
        const rowLine = (lines[i] ?? "").trim();
        if (
          !rowLine?.includes("|") ||
          rowLine.startsWith("```") ||
          HR_LINE_RE.test(rowLine) ||
          /^(#{1,4})\s+/.test(rowLine)
        ) {
          break;
        }
        const cells = splitTableCells(rowLine);
        const normalizedRow: string[] = [];
        for (let col = 0; col < headers.length; col++) {
          normalizedRow.push(cells[col] ?? "");
        }
        rows.push(normalizedRow);
        i++;
      }
      blocks.push({ kind: "table", headers, rows });
      continue;
    }

    // Heading
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch?.[1] && headingMatch[2]) {
      blocks.push({
        kind: "heading",
        level: headingMatch[1].length,
        text: headingMatch[2].trim(),
      });
      i++;
      continue;
    }

    // Unordered list
    if (/^[-*•]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test((lines[i] ?? "").trim())) {
        items.push((lines[i] ?? "").trim().replace(/^[-*•]\s+/, ""));
        i++;
      }
      blocks.push({ kind: "ul", items });
      continue;
    }

    // Ordered list
    if (/^\d+[.)]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+[.)]\s+/.test((lines[i] ?? "").trim())) {
        items.push((lines[i] ?? "").trim().replace(/^\d+[.)]\s+/, ""));
        i++;
      }
      blocks.push({ kind: "ol", items });
      continue;
    }

    // Paragraph (gather until blank or next block starter)
    const paraLines: string[] = [trimmed];
    i++;
    while (i < lines.length) {
      const next = (lines[i] ?? "").trim();
      if (
        !next ||
        next.startsWith("```") ||
        next.startsWith("\\[") ||
        next.startsWith("$$") ||
        HR_LINE_RE.test(next) ||
        isTableStart(lines, i) ||
        /^(#{1,4})\s+/.test(next) ||
        /^[-*•]\s+/.test(next) ||
        /^\d+[.)]\s+/.test(next)
      ) {
        break;
      }
      paraLines.push(next);
      i++;
    }
    blocks.push({ kind: "paragraph", text: paraLines.join(" ") });
  }

  return blocks;
}

const INLINE_TOKEN_RE = /(\*\*[^*]+\*\*|`[^`]+`|\\\([\s\S]+?\\\))/g;

function renderInline(text: string, isRtl: boolean, keyPrefix: string): ReactNode[] {
  const parts = text.split(INLINE_TOKEN_RE);
  const counts = new Map<string, number>();
  return parts
    .filter((part) => part.length > 0)
    .map((part) => {
      const occ = (counts.get(part) ?? 0) + 1;
      counts.set(part, occ);
      const key = `${keyPrefix}-${occ}-${part.slice(0, 10)}`;
      if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
        const inner = part.slice(2, -2);
        return (
          <strong key={key} className="font-semibold text-ink">
            {renderBidiProse(inner, isRtl)}
          </strong>
        );
      }
      if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
        const inner = part.slice(1, -1);
        return (
          <TechValue
            key={key}
            className="rounded bg-surface-recessed px-1 py-0.5 text-[11px] text-accent metra-border border-border"
          >
            {inner}
          </TechValue>
        );
      }
      if (part.startsWith("\\(") && part.endsWith("\\)") && part.length > 4) {
        const converted = convertLatexToUnicode(part.slice(2, -2));
        return (
          <TechValue
            key={key}
            className="rounded bg-surface-recessed px-1 py-0.5 text-[11px] text-ink"
          >
            {converted}
          </TechValue>
        );
      }
      return <Fragment key={key}>{renderBidiProse(part, isRtl)}</Fragment>;
    });
}

export interface AiMessageContentProps {
  readonly content: string;
  readonly isRtl: boolean;
}

export function AiMessageContent({ content, isRtl }: AiMessageContentProps) {
  const blocks = parseAiMessageBlocks(content);
  const seen = new Map<string, number>();

  return (
    <div className="flex flex-col gap-1.5 text-xs leading-relaxed text-ink">
      {blocks.map((block) => {
        const sig =
          block.kind === "hr"
            ? "hr"
            : block.kind === "table"
              ? `table-${block.headers[0] ?? ""}-${block.rows.length}`
              : `${block.kind}-${block.kind === "ul" || block.kind === "ol" ? block.items[0] : block.text.slice(0, 16)}`;
        const occ = (seen.get(sig) ?? 0) + 1;
        seen.set(sig, occ);
        const key = `${sig}-${occ}`;

        if (block.kind === "hr") {
          return <hr key={key} className="my-2 border-0 border-t border-border" />;
        }
        if (block.kind === "table") {
          const headerCounts = new Map<string, number>();
          const rowCounts = new Map<string, number>();
          return (
            <div
              key={key}
              className="my-2 overflow-x-auto metra-scrollbar rounded-[var(--radius-control)] metra-border border-border bg-surface"
            >
              <table className="w-full border-collapse text-start text-[11px]">
                <thead className="bg-surface-recessed">
                  <tr>
                    {block.headers.map((header) => {
                      const hc = (headerCounts.get(header) ?? 0) + 1;
                      headerCounts.set(header, hc);
                      const hk = `${key}-th-${header.slice(0, 12)}-${hc}`;
                      return (
                        <th
                          key={hk}
                          scope="col"
                          className="border-b border-border px-2.5 py-1.5 text-start font-semibold text-ink whitespace-nowrap"
                        >
                          {renderInline(header, isRtl, hk)}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row) => {
                    const rowSig = row.join("\u001f");
                    const rc = (rowCounts.get(rowSig) ?? 0) + 1;
                    rowCounts.set(rowSig, rc);
                    const rk = `${key}-tr-${rowSig.slice(0, 24)}-${rc}`;
                    const cellCounts = new Map<string, number>();
                    return (
                      <tr key={rk} className="border-b border-border/60 last:border-b-0">
                        {row.map((cell) => {
                          const cc = (cellCounts.get(cell) ?? 0) + 1;
                          cellCounts.set(cell, cc);
                          const ck = `${rk}-td-${cell.slice(0, 10)}-${cc}`;
                          return (
                            <td key={ck} className="px-2.5 py-1.5 align-top text-ink leading-snug">
                              {renderInline(cell, isRtl, ck)}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          );
        }
        if (block.kind === "heading") {
          return (
            <h4 key={key} className="mt-1 text-xs font-bold text-ink">
              {renderInline(block.text, isRtl, key)}
            </h4>
          );
        }
        if (block.kind === "math") {
          const isPersian = hasPersianOrArabic(block.text);
          return (
            <div
              key={key}
              dir="ltr"
              className={`my-1 overflow-x-auto metra-scrollbar rounded-[var(--radius-control)] metra-border border-accent/40 bg-surface-recessed px-3 py-2 text-left text-[11px] font-semibold text-ink ${
                isPersian ? "" : "font-mono"
              }`.trim()}
            >
              {block.text}
            </div>
          );
        }
        if (block.kind === "code") {
          const isPersian = hasPersianOrArabic(block.text);
          return (
            <pre
              key={key}
              dir="ltr"
              className={`my-1 overflow-x-auto metra-scrollbar rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-3 py-2 text-left text-[11px] text-ink ${
                isPersian ? "" : "font-mono"
              }`.trim()}
            >
              {block.text}
            </pre>
          );
        }
        if (block.kind === "ul") {
          const itemCounts = new Map<string, number>();
          return (
            <ul key={key} className="list-disc ps-4 flex flex-col gap-1">
              {block.items.map((item) => {
                const ic = (itemCounts.get(item) ?? 0) + 1;
                itemCounts.set(item, ic);
                const ik = `${key}-u-${item.slice(0, 16)}-${ic}`;
                return <li key={ik}>{renderInline(item, isRtl, ik)}</li>;
              })}
            </ul>
          );
        }
        if (block.kind === "ol") {
          const itemCounts = new Map<string, number>();
          return (
            <ol key={key} className="list-decimal ps-4 flex flex-col gap-1">
              {block.items.map((item) => {
                const ic = (itemCounts.get(item) ?? 0) + 1;
                itemCounts.set(item, ic);
                const ik = `${key}-o-${item.slice(0, 16)}-${ic}`;
                return <li key={ik}>{renderInline(item, isRtl, ik)}</li>;
              })}
            </ol>
          );
        }
        return <p key={key}>{renderInline(block.text, isRtl, key)}</p>;
      })}
    </div>
  );
}
