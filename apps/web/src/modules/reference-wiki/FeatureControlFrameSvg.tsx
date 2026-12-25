export function FeatureControlFrameSvg() {
  const cells = [
    { x: 30, w: 58, kind: "position", text: "", label: "Symbol" },
    { x: 88, w: 96, kind: "tol-mmc", text: "Ø0.10", label: "Tol + Mod" },
    { x: 184, w: 52, kind: "datum", text: "A", label: "Primary" },
    { x: 236, w: 52, kind: "datum", text: "B", label: "Secondary" },
    { x: 288, w: 52, kind: "datum", text: "C", label: "Tertiary" },
  ] as const;

  return (
    <div dir="ltr" className="flex flex-col items-center">
      <svg
        viewBox="0 0 370 112"
        className="h-28 w-full max-w-[440px]"
        role="img"
        aria-label="ASME Y14.5 Feature Control Frame anatomy diagram"
        data-testid="gdt-fcf-svg"
      >
        <title>ASME Y14.5 Feature Control Frame Anatomy</title>
        <rect
          x="30"
          y="22"
          width="310"
          height="46"
          className="metra-svg-frame"
          style={{
            stroke: "var(--color-border-strong)",
            strokeWidth: "var(--metra-border-width, 2)",
          }}
        />
        {cells.map((c, idx) => (
          <g key={c.label}>
            {idx > 0 ? (
              <line
                x1={c.x}
                y1="22"
                x2={c.x}
                y2="68"
                stroke="var(--color-border-strong)"
                style={{ strokeWidth: "var(--metra-border-width, 1.5)" }}
              />
            ) : null}
            {c.kind === "position" ? (
              <g fill="none" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round">
                <circle cx="59" cy="45" r="7.5" />
                <line x1="48" y1="45" x2="70" y2="45" />
                <line x1="59" y1="34" x2="59" y2="56" />
              </g>
            ) : c.kind === "tol-mmc" ? (
              <g>
                <text
                  x="123"
                  y="50.5"
                  textAnchor="middle"
                  fill="var(--color-accent)"
                  fontFamily="var(--font-mono)"
                  fontSize="15"
                  fontWeight="700"
                >
                  {c.text}
                </text>
                <circle
                  cx="164"
                  cy="45"
                  r="9"
                  fill="none"
                  stroke="var(--color-accent)"
                  strokeWidth="1.8"
                />
                <text
                  x="164"
                  y="49"
                  textAnchor="middle"
                  fill="var(--color-accent)"
                  fontFamily="var(--font-mono)"
                  fontSize="11"
                  fontWeight="700"
                >
                  M
                </text>
              </g>
            ) : (
              <text
                x={c.x + c.w / 2}
                y="51"
                textAnchor="middle"
                fill="var(--color-ink)"
                fontFamily="var(--font-mono)"
                fontSize="15"
                fontWeight="700"
              >
                {c.text}
              </text>
            )}
            <line
              x1={c.x + c.w / 2}
              y1="68"
              x2={c.x + c.w / 2}
              y2="84"
              stroke="var(--color-ink-subtle)"
              strokeWidth="1"
              strokeDasharray="2 2"
            />
            <text
              x={c.x + c.w / 2}
              y="98"
              textAnchor="middle"
              fill="var(--color-ink-muted)"
              fontFamily="var(--font-mono)"
              fontSize="9.5"
              fontWeight="600"
            >
              {c.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
