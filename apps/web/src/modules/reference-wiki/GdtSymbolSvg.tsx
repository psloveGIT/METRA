import type { GdtCharacteristicEntry } from "@metra/engineering-core/reference-wiki";

export interface GdtSymbolSvgProps {
  readonly symbolKey: GdtCharacteristicEntry["symbolKey"];
  readonly label: string;
}

export function GdtSymbolSvg({ symbolKey, label }: GdtSymbolSvgProps) {
  return (
    <svg
      viewBox="0 0 44 44"
      className="h-9 w-9 shrink-0"
      role="img"
      aria-label={`GD&T symbol for ${label}`}
      data-testid={`gdt-symbol-${symbolKey}`}
    >
      <title>{`GD&T — ${label}`}</title>
      <rect
        x="2"
        y="2"
        width="40"
        height="40"
        rx="6"
        className="metra-svg-frame"
        style={{
          stroke: "var(--color-border-strong)",
          strokeWidth: "var(--metra-border-width, 1.5)",
        }}
      />
      <g
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {symbolKey === "straightness" ? <line x1="9" y1="22" x2="35" y2="22" /> : null}
        {symbolKey === "flatness" ? <polygon points="10,29 17,15 34,15 27,29" /> : null}
        {symbolKey === "circularity" ? <circle cx="22" cy="22" r="10" /> : null}
        {symbolKey === "cylindricity" ? (
          <>
            <circle cx="22" cy="22" r="6" />
            <line x1="8.5" y1="27" x2="18.5" y2="8" />
            <line x1="25.5" y1="36" x2="35.5" y2="17" />
          </>
        ) : null}
        {symbolKey === "profile-line" ? <path d="M9 27 A 13 13 0 0 1 35 27" /> : null}
        {symbolKey === "profile-surface" ? <path d="M9 27 A 13 13 0 0 1 35 27 Z" /> : null}
        {symbolKey === "angularity" ? (
          <>
            <line x1="9" y1="30" x2="35" y2="30" />
            <line x1="9" y1="30" x2="30" y2="12" />
          </>
        ) : null}
        {symbolKey === "perpendicularity" ? (
          <>
            <line x1="10" y1="31" x2="34" y2="31" />
            <line x1="22" y1="31" x2="22" y2="11" />
          </>
        ) : null}
        {symbolKey === "parallelism" ? (
          <>
            <line x1="11" y1="30" x2="23" y2="12" />
            <line x1="21" y1="30" x2="33" y2="12" />
          </>
        ) : null}
        {symbolKey === "position" ? (
          <>
            <circle cx="22" cy="22" r="8" />
            <line x1="9" y1="22" x2="35" y2="22" />
            <line x1="22" y1="9" x2="22" y2="35" />
          </>
        ) : null}
        {symbolKey === "concentricity" ? (
          <>
            <circle cx="22" cy="22" r="10.5" />
            <circle cx="22" cy="22" r="5" />
          </>
        ) : null}
        {symbolKey === "symmetry" ? (
          <>
            <line x1="14" y1="13" x2="30" y2="13" />
            <line x1="9" y1="22" x2="35" y2="22" />
            <line x1="14" y1="31" x2="30" y2="31" />
          </>
        ) : null}
        {symbolKey === "circular-runout" ? (
          <>
            <line x1="13" y1="32" x2="29" y2="12" />
            <polyline points="22,13 29,12 29,19" />
          </>
        ) : null}
        {symbolKey === "total-runout" ? (
          <>
            <line x1="10" y1="32" x2="23" y2="12" />
            <polyline points="16,13 23,12 23,19" />
            <line x1="20" y1="32" x2="33" y2="12" />
            <polyline points="26,13 33,12 33,19" />
            <line x1="10" y1="32" x2="20" y2="32" />
          </>
        ) : null}
      </g>
    </svg>
  );
}
