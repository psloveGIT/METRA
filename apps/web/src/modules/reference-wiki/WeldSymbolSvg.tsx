import type { WeldSymbolEntry } from "@metra/engineering-core/reference-wiki";

export interface WeldSymbolSvgProps {
  readonly symbolKey: WeldSymbolEntry["symbolKey"];
  readonly label: string;
}

export function WeldSymbolSvg({ symbolKey, label }: WeldSymbolSvgProps) {
  const hasLeaderJunction = symbolKey === "field" || symbolKey === "all-around";
  return (
    <svg
      viewBox="0 0 64 42"
      className="h-9 w-14 shrink-0"
      role="img"
      aria-label={`Weld symbol for ${label}`}
      data-testid={`weld-symbol-${symbolKey}`}
    >
      <title>{`Weld Symbol — ${label}`}</title>
      <rect
        x="2"
        y="2"
        width="60"
        height="38"
        rx="5"
        className="metra-svg-frame"
        style={{
          stroke: "var(--color-border-strong)",
          strokeWidth: "var(--metra-border-width, 1.5)",
        }}
      />
      {/* Reference line */}
      <line
        x1={hasLeaderJunction ? "24" : "9"}
        y1="17"
        x2="55"
        y2="17"
        stroke="var(--color-ink)"
        style={{ strokeWidth: "var(--metra-border-width, 1.5)" }}
      />
      {hasLeaderJunction ? (
        <g
          fill="none"
          stroke="var(--color-ink)"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ strokeWidth: "var(--metra-border-width, 1.5)" }}
        >
          <line x1="24" y1="17" x2="11" y2="31" />
          <polyline points="11,26 11,31 16,31" />
        </g>
      ) : null}
      <g
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {symbolKey === "fillet" ? <polygon points="24,17 24,31 39,17" /> : null}
        {symbolKey === "square" ? (
          <>
            <line x1="27" y1="17" x2="27" y2="32" />
            <line x1="37" y1="17" x2="37" y2="32" />
          </>
        ) : null}
        {symbolKey === "v-groove" ? <polyline points="22,31 32,17 42,31" /> : null}
        {symbolKey === "bevel" ? (
          <>
            <line x1="26" y1="17" x2="26" y2="32" />
            <line x1="26" y1="17" x2="40" y2="31" />
          </>
        ) : null}
        {symbolKey === "u-groove" ? (
          <>
            <line x1="32" y1="17" x2="32" y2="23" />
            <path d="M23 32 A 9 9 0 0 1 41 32" />
          </>
        ) : null}
        {symbolKey === "j-groove" ? (
          <>
            <line x1="26" y1="17" x2="26" y2="32" />
            <path d="M26 22 A 11 11 0 0 1 39 32" />
          </>
        ) : null}
        {symbolKey === "plug" ? <rect x="23" y="17" width="18" height="12" /> : null}
        {symbolKey === "seam" ? (
          <>
            <circle cx="32" cy="17" r="8" />
            <line x1="20" y1="13" x2="44" y2="13" />
            <line x1="20" y1="21" x2="44" y2="21" />
          </>
        ) : null}
        {symbolKey === "spot" ? <circle cx="32" cy="17" r="7" /> : null}
        {symbolKey === "surfacing" ? (
          <>
            <path d="M18 17 A 7 7 0 0 0 32 17" />
            <path d="M32 17 A 7 7 0 0 0 46 17" />
          </>
        ) : null}
        {symbolKey === "backing" ? <path d="M23 17 A 9 9 0 0 0 41 17" /> : null}
        {symbolKey === "field" ? (
          <>
            <line x1="24" y1="17" x2="24" y2="6" />
            <polygon points="24,6 37,10 24,14" fill="var(--color-accent)" />
          </>
        ) : null}
        {symbolKey === "all-around" ? <circle cx="24" cy="17" r="5.5" /> : null}
        {symbolKey === "flush" ? (
          <>
            <polyline points="22,31 32,17 42,31" />
            <line x1="22" y1="35" x2="42" y2="35" />
          </>
        ) : null}
      </g>
    </svg>
  );
}
