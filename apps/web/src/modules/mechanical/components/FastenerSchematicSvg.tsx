import { useI18n } from "@core/i18n/useI18n";
import { TechValue } from "@core/ui";

export interface FastenerSchematicSvgProps {
  readonly system: "metric" | "stud";
  readonly sizeLabel: string;
  readonly diameterMm: string;
  readonly pitchOrTpi: string;
  readonly stressAreaMm2: string;
  readonly acrossFlatsMm?: string;
  readonly preloadKn?: string;
  readonly torqueNm?: string;
}

export function FastenerSchematicSvg({
  system,
  sizeLabel,
  diameterMm,
  pitchOrTpi,
  stressAreaMm2,
  acrossFlatsMm,
  preloadKn,
  torqueNm,
}: FastenerSchematicSvgProps) {
  const { isRtl } = useI18n();
  const mono = "font-mono tabular-nums";

  return (
    <div
      className="mt-4 metra-border rounded-[var(--radius-control)] border-border bg-surface-recessed p-3 flex flex-col gap-2"
      data-testid="fastener-schematic-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-ink">
          {system === "metric"
            ? isRtl
              ? "شماتیک پیچ شش‌گوش متریک (ISO 898-1)"
              : "Metric Hex Bolt Schematic (ISO 898-1)"
            : isRtl
              ? "شماتیک استادبولت و دو مهره سنگین (ASTM A193 / A194)"
              : "Stud Bolt & Heavy Hex Nuts Schematic (ASTM A193 / A194)"}
        </span>
        <TechValue className="text-[11px] font-semibold text-accent">{sizeLabel}</TechValue>
      </div>

      <div className="w-full overflow-x-auto metra-scrollbar">
        <svg
          viewBox="0 0 540 165"
          role="img"
          data-testid="fastener-schematic-svg"
          aria-label={
            system === "metric"
              ? `Metric hex bolt ${sizeLabel} schematic`
              : `Stud bolt ${sizeLabel} schematic`
          }
          className="mx-auto block h-auto w-full max-w-xl"
        >
          <title>
            {system === "metric"
              ? `Metric Hex Bolt ${sizeLabel}: d=${diameterMm} mm, P=${pitchOrTpi}, As=${stressAreaMm2} mm²`
              : `Stud Bolt ${sizeLabel}: d=${diameterMm} mm, ${pitchOrTpi}, As=${stressAreaMm2} mm²`}
          </title>

          <rect x="6" y="6" width="528" height="153" rx="8" className="metra-svg-frame" />

          {/* Centerline */}
          <line
            x1="46"
            y1="82"
            x2="494"
            y2="82"
            stroke="var(--metra-ink-subtle)"
            strokeWidth="1"
            strokeDasharray="8 4 2 4"
          />

          {system === "metric" ? (
            <g>
              {/* Hex head */}
              <rect x="86" y="42" width="38" height="80" rx="3" className="metra-svg-band" />
              <line x1="86" y1="62" x2="124" y2="62" className="metra-svg-line" />
              <line x1="86" y1="102" x2="124" y2="102" className="metra-svg-line" />
              {/* Shank */}
              <rect
                x="124"
                y="60"
                width="176"
                height="44"
                fill="var(--metra-surface)"
                stroke="var(--metra-ink)"
                strokeWidth="var(--metra-border-width, 1.8)"
              />
              {/* Threaded zone */}
              <rect x="300" y="60" width="136" height="44" className="metra-svg-band" />
              {[312, 324, 336, 348, 360, 372, 384, 396, 408, 420].map((tx) => (
                <line
                  key={tx}
                  x1={tx}
                  y1="60"
                  x2={tx + 4}
                  y2="104"
                  stroke="var(--metra-accent)"
                  strokeWidth="1.1"
                />
              ))}
              {/* AF dimension */}
              <line
                x1="70"
                y1="42"
                x2="70"
                y2="122"
                stroke="var(--metra-accent)"
                strokeWidth="1.4"
              />
              <line x1="65" y1="42" x2="82" y2="42" stroke="var(--metra-accent)" strokeWidth="1" />
              <line
                x1="65"
                y1="122"
                x2="82"
                y2="122"
                stroke="var(--metra-accent)"
                strokeWidth="1"
              />
              <text
                x="62"
                y="86"
                textAnchor="end"
                fontSize="10"
                fontWeight="700"
                fill="var(--metra-accent)"
                className={mono}
              >
                {acrossFlatsMm ? `AF ${acrossFlatsMm}` : "AF s"}
              </text>
            </g>
          ) : (
            <g>
              {/* Full-threaded stud bar */}
              <rect x="92" y="60" width="356" height="44" className="metra-svg-band" />
              {Array.from({ length: 24 }, (_, i) => 104 + i * 14).map((tx) => (
                <line
                  key={tx}
                  x1={tx}
                  y1="60"
                  x2={tx + 4}
                  y2="104"
                  stroke="var(--metra-accent)"
                  strokeWidth="1.1"
                />
              ))}
              {/* Left & Right Heavy Hex Nuts (A194 2H) */}
              <rect
                x="130"
                y="40"
                width="36"
                height="84"
                rx="3"
                fill="var(--metra-surface)"
                stroke="var(--metra-ink)"
                strokeWidth="var(--metra-border-width, 1.8)"
              />
              <line x1="130" y1="60" x2="166" y2="60" className="metra-svg-line" />
              <line x1="130" y1="104" x2="166" y2="104" className="metra-svg-line" />
              <rect
                x="374"
                y="40"
                width="36"
                height="84"
                rx="3"
                fill="var(--metra-surface)"
                stroke="var(--metra-ink)"
                strokeWidth="var(--metra-border-width, 1.8)"
              />
              <line x1="374" y1="60" x2="410" y2="60" className="metra-svg-line" />
              <line x1="374" y1="104" x2="410" y2="104" className="metra-svg-line" />
            </g>
          )}

          {/* Diameter d dimension */}
          <line x1="464" y1="60" x2="464" y2="104" stroke="var(--metra-ink)" strokeWidth="1.4" />
          <line
            x1="440"
            y1="60"
            x2="470"
            y2="60"
            stroke="var(--metra-ink-subtle)"
            strokeWidth="1"
          />
          <line
            x1="440"
            y1="104"
            x2="470"
            y2="104"
            stroke="var(--metra-ink-subtle)"
            strokeWidth="1"
          />
          <text
            x="474"
            y="85"
            textAnchor="start"
            fontSize="10"
            fontWeight="700"
            fill="var(--metra-ink)"
            className={mono}
          >
            {`d=${diameterMm}`}
          </text>

          {/* Preload F_p tension arrows */}
          <g stroke="var(--metra-accent-secondary)" strokeWidth="2.2" fill="none">
            <line x1="454" y1="30" x2="496" y2="30" />
            <polyline points="489,25 496,30 489,35" />
            <line x1="86" y1="30" x2="44" y2="30" />
            <polyline points="51,25 44,30 51,35" />
          </g>
          <text
            x="270"
            y="34"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill="var(--metra-accent-secondary)"
            className={mono}
          >
            {preloadKn ? `F_p = ${preloadKn} kN` : "Preload F_p"}
          </text>

          {/* Bottom Specs */}
          <text
            x="270"
            y="142"
            textAnchor="middle"
            fontSize="10"
            fill="var(--metra-ink-muted)"
            className={mono}
          >
            {`${pitchOrTpi} · As = ${stressAreaMm2} mm²${torqueNm ? ` · T = ${torqueNm} N·m` : ""}`}
          </text>
        </svg>
      </div>
    </div>
  );
}
