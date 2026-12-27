import { useI18n } from "@core/i18n/useI18n";
import { TechValue } from "@core/ui";

export interface PsvOrificeCutawaySvgProps {
  readonly orificeLetter: string;
  readonly areaMm2?: string;
  readonly setPressureBarg?: string;
  readonly service: "gas" | "liquid";
  readonly flowRegime?: string;
}

export function PsvOrificeCutawaySvg({
  orificeLetter,
  areaMm2,
  setPressureBarg,
  service,
  flowRegime,
}: PsvOrificeCutawaySvgProps) {
  const { isRtl } = useI18n();
  const mono = "font-mono tabular-nums";

  return (
    <div
      className="metra-border rounded-[var(--radius-control)] border-border bg-surface-recessed p-3 flex flex-col gap-2"
      data-testid="psv-orifice-cutaway-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-ink">
          {isRtl
            ? "شماتیک شیر اطمینان فنری (API 520 / API 526)"
            : "Spring-Loaded PSV Cutaway Schematic (API 520 / API 526)"}
        </span>
        <TechValue className="text-[11px] font-bold text-accent">
          {`Orifice ${orificeLetter}${areaMm2 ? ` · ${areaMm2} mm²` : ""}`}
        </TechValue>
      </div>

      <div className="w-full overflow-x-auto metra-scrollbar">
        <svg
          viewBox="0 0 460 198"
          role="img"
          data-testid="psv-orifice-cutaway-svg"
          aria-label={`API 526 orifice ${orificeLetter} PSV cutaway schematic`}
          className="mx-auto block h-auto w-full max-w-md"
        >
          <title>{`API 526 Orifice ${orificeLetter} Pressure Relief Valve (${service})`}</title>
          <rect x="4" y="4" width="452" height="190" rx="8" className="metra-svg-frame" />

          {/* Bonnet / Spring Housing */}
          <path
            d="M 154 20 L 206 20 L 214 96 L 146 96 Z"
            fill="var(--metra-surface)"
            stroke="var(--metra-ink)"
            strokeWidth="var(--metra-border-width, 1.8)"
          />
          {/* Helical Spring */}
          <path
            d="M 164 34 L 196 42 L 164 50 L 196 58 L 164 66 L 196 74 L 164 82 L 196 90"
            fill="none"
            stroke="var(--metra-accent)"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />

          {/* Valve Body & Outlet Discharge */}
          <path
            d="M 140 96 L 220 96 L 220 108 L 310 108 L 310 144 L 214 144 L 214 166 L 146 166 L 146 144 L 140 144 Z"
            fill="var(--metra-surface)"
            stroke="var(--metra-ink)"
            strokeWidth="var(--metra-border-width, 1.8)"
          />

          {/* Inlet & Outlet Flanges */}
          <rect x="128" y="166" width="104" height="12" rx="2" className="metra-svg-band" />
          <rect x="310" y="96" width="12" height="60" rx="2" className="metra-svg-band" />

          {/* Calibrated Orifice Throat */}
          <rect
            x="166"
            y="132"
            width="28"
            height="34"
            fill="var(--metra-accent-soft)"
            stroke="var(--metra-accent)"
            strokeWidth="2"
          />
          {/* Disc / Seat */}
          <rect x="156" y="120" width="48" height="10" rx="2" fill="var(--metra-accent)" />
          <line x1="180" y1="90" x2="180" y2="120" stroke="var(--metra-ink)" strokeWidth="3.5" />

          {/* Flow arrows */}
          <g stroke="var(--metra-accent-secondary)" strokeWidth="2.2" fill="none">
            <line x1="180" y1="190" x2="180" y2="170" />
            <polyline points="174,176 180,170 186,176" />
            <line x1="330" y1="126" x2="378" y2="126" />
            <polyline points="370,120 378,126 370,132" />
          </g>

          {/* Annotations */}
          <g fontSize="10" fill="var(--metra-ink)" className={mono}>
            <text x="230" y="56" fontWeight="600">
              Spring / Bonnet
            </text>
            <text x="230" y="72" fill="var(--metra-ink-muted)">
              {setPressureBarg ? (
                <>
                  P
                  <tspan dy="2" fontSize="7.5">
                    set
                  </tspan>
                  <tspan dy="-2">{` = ${setPressureBarg} bar(g)`}</tspan>
                </>
              ) : (
                "Set Pressure"
              )}
            </text>
            <text x="386" y="122" fill="var(--metra-accent-secondary)" fontWeight="700">
              Discharge
            </text>
            <text x="386" y="136" fill="var(--metra-ink-muted)">
              {flowRegime ? flowRegime.toUpperCase() : service.toUpperCase()}
            </text>
            <text x="16" y="148" fill="var(--metra-accent)" fontWeight="700">
              {`Orifice ${orificeLetter}`}
            </text>
            <text x="16" y="162" fill="var(--metra-ink-muted)">
              {areaMm2 ? `${areaMm2} mm²` : "API 526"}
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}
