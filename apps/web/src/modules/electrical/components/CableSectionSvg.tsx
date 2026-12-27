import { useI18n } from "@core/i18n/useI18n";
import { TechValue } from "@core/ui";

export interface CableSectionSvgProps {
  readonly system: "3ph" | "1ph" | "dc";
  readonly material: "cu" | "al";
  readonly insulation: "PVC" | "XLPE";
  readonly recommendedMm2?: string;
  readonly deratedIzA?: string;
}

export function CableSectionSvg({
  system,
  material,
  insulation,
  recommendedMm2,
  deratedIzA,
}: CableSectionSvgProps) {
  const { isRtl } = useI18n();
  const mono = "font-mono tabular-nums";
  const coreCount = system === "3ph" ? 3 : 2;
  const conductorFill = material === "cu" ? "#c87533" : "#94a3b8";
  const insulStroke =
    insulation === "XLPE" ? "var(--metra-accent-secondary)" : "var(--metra-accent)";

  const corePositions =
    coreCount === 3
      ? [
          { cx: 112, cy: 66, label: "L1" },
          { cx: 148, cy: 66, label: "L2" },
          { cx: 130, cy: 96, label: "L3" },
        ]
      : [
          { cx: 110, cy: 78, label: system === "dc" ? "+" : "L" },
          { cx: 150, cy: 78, label: system === "dc" ? "−" : "N" },
        ];

  return (
    <div
      className="mt-4 metra-border rounded-[var(--radius-control)] border-border bg-surface-recessed p-3 flex flex-col gap-2"
      data-testid="cable-section-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-ink">
          {isRtl
            ? "مقطع عرضی کابل قدرت چندرشته (IEC 60364-5-52)"
            : "Multi-Core Power Cable Cross-Section (IEC 60364-5-52)"}
        </span>
        <TechValue className="text-[11px] font-semibold text-accent">
          {`${material.toUpperCase()} / ${insulation}${recommendedMm2 ? ` · ${recommendedMm2} mm²` : ""}`}
        </TechValue>
      </div>

      <div className="w-full overflow-x-auto metra-scrollbar">
        <svg
          viewBox="0 0 480 156"
          role="img"
          data-testid="cable-section-svg"
          aria-label={`${coreCount}-core ${material.toUpperCase()} ${insulation} cable cross section`}
          className="mx-auto block h-auto w-full max-w-xl"
        >
          <title>
            {`${coreCount}-Core ${material.toUpperCase()} ${insulation} Cable${recommendedMm2 ? ` — ${recommendedMm2} mm²` : ""}`}
          </title>

          <rect x="4" y="4" width="472" height="148" rx="8" className="metra-svg-frame" />

          {/* Outer Sheath */}
          <circle
            cx="130"
            cy="78"
            r="60"
            fill="var(--metra-surface)"
            stroke="var(--metra-ink)"
            strokeWidth="3.5"
          />
          {/* Steel Wire Armor ring */}
          <circle
            cx="130"
            cy="78"
            r="51"
            fill="none"
            stroke="var(--metra-ink-muted)"
            strokeWidth="3.2"
            strokeDasharray="4 3"
          />
          {/* Inner Bedding */}
          <circle
            cx="130"
            cy="78"
            r="44"
            fill="var(--metra-surface-recessed)"
            stroke="var(--metra-border-strong)"
            strokeWidth="1.2"
          />

          {/* Conductors & Insulation */}
          {corePositions.map((c) => (
            <g key={c.label}>
              <circle
                cx={c.cx}
                cy={c.cy}
                r={coreCount === 3 ? 17 : 18}
                fill="var(--metra-surface)"
                stroke={insulStroke}
                strokeWidth="3"
              />
              <circle cx={c.cx} cy={c.cy} r={coreCount === 3 ? 11.5 : 12} fill={conductorFill} />
              <text
                x={c.cx}
                y={c.cy + 3.5}
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="700"
                fill="#ffffff"
                className={mono}
              >
                {c.label}
              </text>
            </g>
          ))}

          {/* Leader callouts */}
          <g stroke="var(--metra-ink-subtle)" strokeWidth="1" fill="none">
            <line x1="190" y1="78" x2="238" y2="34" />
            <line x1="181" y1="78" x2="238" y2="58" />
            <line x1="174" y1="78" x2="238" y2="82" />
            <line x1="164" y1="68" x2="238" y2="106" />
            <line x1="158" y1="68" x2="238" y2="130" />
          </g>

          <g fontSize="10" fill="var(--metra-ink)" className={mono}>
            <text x="244" y="38">
              Outer Sheath (PVC / LSZH)
            </text>
            <text x="244" y="62">
              Armor (SWA / STA Ring)
            </text>
            <text x="244" y="86">
              Inner Bedding Layer
            </text>
            <text x="244" y="110" fill={insulStroke} fontWeight="600">
              {`Insulation: ${insulation} (${insulation === "XLPE" ? "90 °C" : "70 °C"})`}
            </text>
            <text x="244" y="134" fill="var(--metra-accent)" fontWeight="700">
              {`Conductor: ${material === "cu" ? "Cu" : "Al"}${recommendedMm2 ? ` · ${recommendedMm2} mm²` : ""}${deratedIzA ? ` (${deratedIzA} A)` : ""}`}
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}
