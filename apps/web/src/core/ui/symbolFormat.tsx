import { Fragment, type ReactNode } from "react";

function renderSingleSymbol(token: string, keyPrefix: string): ReactNode {
  const underscoreIdx = token.indexOf("_");
  if (underscoreIdx <= 0 || underscoreIdx === token.length - 1) {
    return token;
  }
  const base = token.slice(0, underscoreIdx);
  const sub = token.slice(underscoreIdx + 1);
  return (
    <Fragment key={keyPrefix}>
      <span>{base}</span>
      <sub className="text-[0.72em] leading-none">{sub}</sub>
    </Fragment>
  );
}

export function renderScientificSymbol(symbol: string): ReactNode {
  if (!symbol.includes("_")) {
    return symbol;
  }
  const parts = symbol.split(", ");
  if (parts.length === 1) {
    return renderSingleSymbol(symbol, symbol);
  }
  return parts.map((part, idx) => (
    <Fragment key={part}>
      {idx > 0 ? ", " : null}
      {renderSingleSymbol(part, part)}
    </Fragment>
  ));
}
