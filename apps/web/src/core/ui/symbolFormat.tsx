import { Fragment, type ReactNode } from "react";

const UNICODE_SUBSCRIPT_MAP: Readonly<Record<string, string>> = {
  "₀": "0",
  "₁": "1",
  "₂": "2",
  "₃": "3",
  "₄": "4",
  "₅": "5",
  "₆": "6",
  "₇": "7",
  "₈": "8",
  "₉": "9",
  ₙ: "n",
};

const SUBSCRIPT_TEST_RE =
  /(?<![A-Za-z0-9_])[A-Za-zΔνΩµρσαφ]{1,4}_[A-Za-z0-9]{1,7}(?![A-Za-z0-9_])|H2O|[A-Za-zΔνΩµρσαφ][₀-₉ₙ]+/;

const SUBSCRIPT_TOKEN_RE =
  /(?<![A-Za-z0-9_])([A-Za-zΔνΩµρσαφ]{1,4})_([A-Za-z0-9]{1,7})(?![A-Za-z0-9_])|(H2O)|([A-Za-zΔνΩµρσαφ])([₀-₉ₙ]+)/g;

function normalizeUnicodeSubscript(raw: string): string {
  let out = "";
  for (const ch of raw) {
    out += UNICODE_SUBSCRIPT_MAP[ch] ?? ch;
  }
  return out;
}

export function renderScientificSymbol(symbol: string): ReactNode {
  if (!SUBSCRIPT_TEST_RE.test(symbol)) {
    return symbol;
  }

  const nodes: ReactNode[] = [];
  let lastIndex = 0;

  for (const match of symbol.matchAll(SUBSCRIPT_TOKEN_RE)) {
    const start = match.index ?? 0;
    if (start > lastIndex) {
      nodes.push(symbol.slice(lastIndex, start));
    }

    if (match[1] !== undefined && match[2] !== undefined) {
      const base = match[1];
      const sub = match[2];
      nodes.push(
        <Fragment key={`${start}-${base}_${sub}`}>
          <span>{base}</span>
          <sub className="text-[0.72em] leading-none">{sub}</sub>
        </Fragment>,
      );
    } else if (match[3] !== undefined) {
      nodes.push(
        <Fragment key={`${start}-H2O`}>
          <span>H</span>
          <sub className="text-[0.72em] leading-none">2</sub>
          <span>O</span>
        </Fragment>,
      );
    } else if (match[4] !== undefined && match[5] !== undefined) {
      const base = match[4];
      const sub = normalizeUnicodeSubscript(match[5]);
      nodes.push(
        <Fragment key={`${start}-${base}${sub}`}>
          <span>{base}</span>
          <sub className="text-[0.72em] leading-none">{sub}</sub>
        </Fragment>,
      );
    }

    lastIndex = start + match[0].length;
  }

  if (lastIndex === 0) {
    return symbol;
  }
  if (lastIndex < symbol.length) {
    nodes.push(symbol.slice(lastIndex));
  }
  return nodes;
}
