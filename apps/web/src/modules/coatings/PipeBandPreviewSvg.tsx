export interface PipeBandPreviewSvgProps {
  readonly label: string;
  readonly bgHex: string;
  readonly textHex: string;
  readonly accentHex?: string;
  readonly subtitle: string;
}

export function PipeBandPreviewSvg({
  label,
  bgHex,
  textHex,
  accentHex,
  subtitle,
}: PipeBandPreviewSvgProps) {
  return (
    <div dir="ltr" className="flex flex-col items-center">
      <svg
        viewBox="0 0 420 110"
        className="h-28 w-full max-w-[440px]"
        role="img"
        aria-label={`Pipe identification band preview: ${label} (${subtitle})`}
        data-testid="pipe-band-svg"
      >
        <title>{`Pipe Marking Band — ${label}`}</title>
        {/* Pipe cylinder */}
        <rect
          x="14"
          y="22"
          width="392"
          height="66"
          rx="8"
          className="metra-svg-frame"
          style={{
            stroke: "var(--color-border-strong)",
            strokeWidth: "var(--metra-border-width, 1.5)",
          }}
        />
        {/* Main color identification band */}
        <rect
          x="84"
          y="23"
          width="252"
          height="64"
          fill={bgHex}
          stroke="var(--color-border-strong)"
          style={{ strokeWidth: "var(--metra-border-width, 1)" }}
        />
        {/* Optional DIN 2403 secondary accent stripe */}
        {accentHex ? (
          <rect
            x="298"
            y="23"
            width="28"
            height="64"
            fill={accentHex}
            stroke="var(--color-border-strong)"
            style={{ strokeWidth: "0.75px" }}
          />
        ) : null}
        {/* Flow direction arrow (outward →) */}
        <polygon
          points="390,55 366,41 366,49 348,49 348,61 366,61 366,69"
          fill="var(--color-ink)"
        />
        {/* Text legend */}
        <text
          x={accentHex ? "190" : "210"}
          y="53"
          textAnchor="middle"
          fill={textHex}
          fontFamily="var(--font-mono)"
          fontSize="14"
          fontWeight="700"
        >
          {label.slice(0, 26)}
        </text>
        <text
          x={accentHex ? "190" : "210"}
          y="71"
          textAnchor="middle"
          fill={textHex}
          fontFamily="var(--font-mono)"
          fontSize="10"
          opacity="0.9"
        >
          {subtitle.slice(0, 32)}
        </text>
      </svg>
    </div>
  );
}
