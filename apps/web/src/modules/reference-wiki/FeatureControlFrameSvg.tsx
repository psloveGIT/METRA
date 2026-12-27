import { useI18n } from "@core/i18n/useI18n";

export function FeatureControlFrameSvg() {
  const { isRtl } = useI18n();
  const cells = [
    { x: 24, w: 62, kind: "position", text: "", label: isRtl ? "نماد" : "Symbol" },
    { x: 86, w: 106, kind: "tol-mmc", text: "Ø0.10", label: isRtl ? "تلرانس + قید" : "Tol + Mod" },
    { x: 192, w: 68, kind: "datum", text: "A", label: isRtl ? "مبنای ۱" : "Primary" },
    { x: 260, w: 68, kind: "datum", text: "B", label: isRtl ? "مبنای ۲" : "Secondary" },
    { x: 328, w: 68, kind: "datum", text: "C", label: isRtl ? "مبنای ۳" : "Tertiary" },
  ] as const;

  return (
    <div dir="ltr" className="flex flex-col items-center">
      <svg
        viewBox="0 0 420 116"
        className="h-28 w-full max-w-[480px]"
        role="img"
        aria-label={
          isRtl
            ? "دیاگرام آناتومی کادر کنترل مشخصه ASME Y14.5"
            : "ASME Y14.5 Feature Control Frame anatomy diagram"
        }
        data-testid="gdt-fcf-svg"
      >
        <title>
          {isRtl
            ? "آناتومی کادر کنترل مشخصه ASME Y14.5"
            : "ASME Y14.5 Feature Control Frame Anatomy"}
        </title>
        <rect
          x="24"
          y="22"
          width="372"
          height="46"
          className="metra-svg-frame"
          style={{
            stroke: "var(--color-border-strong)",
            strokeWidth: "var(--metra-border-width, 2)",
          }}
        />
        {cells.map((c, idx) => (
          <g key={`${c.kind}-${c.x}`}>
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
                <circle cx="55" cy="45" r="7.5" />
                <line x1="44" y1="45" x2="66" y2="45" />
                <line x1="55" y1="34" x2="55" y2="56" />
              </g>
            ) : c.kind === "tol-mmc" ? (
              <g>
                <text
                  x="124"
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
                  cx="170"
                  cy="45"
                  r="9"
                  fill="none"
                  stroke="var(--color-accent)"
                  strokeWidth="1.8"
                />
                <text
                  x="170"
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
              y="100"
              textAnchor="middle"
              fill="var(--color-ink-muted)"
              fontFamily={isRtl ? "var(--font-sans)" : "var(--font-mono)"}
              fontSize={isRtl ? "10.5" : "9.5"}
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
