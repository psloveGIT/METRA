import type { ResistorBandColor, ResistorColorId } from "@metra/engineering-core/electrical";

export interface ResistorGraphicSvgProps {
  readonly bands: readonly ResistorColorId[];
  readonly colorTable: readonly ResistorBandColor[];
  readonly formattedValue: string;
}

export function ResistorGraphicSvg({ bands, colorTable, formattedValue }: ResistorGraphicSvgProps) {
  const byId = new Map(colorTable.map((c) => [c.id, c]));
  const is5Band = bands.length === 5;
  const bandXs = is5Band ? [104, 130, 156, 182, 232] : [108, 140, 172, 232];

  return (
    <div dir="ltr" className="flex flex-col items-center">
      <svg
        viewBox="0 0 340 100"
        className="h-24 w-full max-w-[360px]"
        role="img"
        aria-label={`Resistor color code diagram showing ${formattedValue}`}
        data-testid="resistor-graphic-svg"
      >
        <title>{`IEC 60062 Resistor — ${formattedValue}`}</title>
        {/* Axial leads */}
        <line
          x1="12"
          y1="50"
          x2="328"
          y2="50"
          stroke="var(--color-border-strong)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        {/* Body */}
        <rect
          x="74"
          y="22"
          width="192"
          height="56"
          rx="18"
          className="metra-svg-frame"
          style={{
            stroke: "var(--color-border-strong)",
            strokeWidth: "var(--metra-border-width, 1.5)",
          }}
        />
        {/* Color bands */}
        {(is5Band
          ? (["d1", "d2", "d3", "mult", "tol"] as const)
          : (["d1", "d2", "mult", "tol"] as const)
        ).map((slot, idx) => {
          const id = bands[idx] ?? "none";
          const color = byId.get(id);
          if (!color || id === "none") return null;
          const x = bandXs[idx] ?? 100;
          const needsStrongOutline =
            id === "white" || id === "yellow" || id === "silver" || id === "gold";
          return (
            <rect
              key={`${slot}-${id}`}
              x={x}
              y="23"
              width="14"
              height="54"
              fill={color.hex}
              stroke={
                needsStrongOutline ? "var(--metra-border-strong)" : "var(--color-border-strong)"
              }
              style={{
                strokeWidth: needsStrongOutline ? "var(--metra-border-width, 1px)" : "0.75px",
              }}
            />
          );
        })}
      </svg>
    </div>
  );
}
