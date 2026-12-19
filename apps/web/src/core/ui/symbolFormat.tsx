import { Fragment, type ReactNode } from "react";

const SUBSCRIPT_TOKEN_RE = /([A-Za-zΔνΩµρσ]+)_([A-Za-z0-9]+)/g;

export function renderScientificSymbol(symbol: string): ReactNode {
  if (!symbol.includes("_")) {
    return symbol;
  }

  const nodes: ReactNode[] = [];
  let lastIndex = 0;

  for (const match of symbol.matchAll(SUBSCRIPT_TOKEN_RE)) {
    const start = match.index ?? 0;
    if (start > lastIndex) {
      nodes.push(symbol.slice(lastIndex, start));
    }
    const base = match[1] ?? "";
    const sub = match[2] ?? "";
    nodes.push(
      <Fragment key={`${start}-${base}_${sub}`}>
        <span>{base}</span>
        <sub className="text-[0.72em] leading-none">{sub}</sub>
      </Fragment>,
    );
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
