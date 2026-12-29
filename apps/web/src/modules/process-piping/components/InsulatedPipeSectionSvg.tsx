import { useI18n } from "@core/i18n/useI18n";
import { renderBidiProse } from "@core/ui";

export interface InsulatedPipeSectionSvgProps {
  readonly pipeOdMm: string;
  readonly insulationThicknessMm: string;
  readonly outerDiameterMm: string;
  readonly processTempC: string;
  readonly surfaceTempC: string;
  readonly serviceDirection: "hot" | "cold" | "neutral";
  readonly hasBurnHazard: boolean;
  readonly hasCondensationRisk: boolean;
}

export function InsulatedPipeSectionSvg({
  pipeOdMm,
  insulationThicknessMm,
  outerDiameterMm,
  processTempC,
  surfaceTempC,
  serviceDirection,
  hasBurnHazard,
  hasCondensationRisk,
}: InsulatedPipeSectionSvgProps) {
  const { isRtl } = useI18n();
  const monoClass = "font-mono tabular-nums";

  const odNum = Number.parseFloat(pipeOdMm) || 168.3;
  const tNum = Number.parseFloat(insulationThicknessMm) || 50;
  const ratio = Math.min(2.4, Math.max(1.22, (odNum + 2 * tNum) / odNum));

  const cx = 190;
  const cy = 122;
  const rOuter = 82;
  const rPipe = Math.max(26, Math.min(60, Math.round(rOuter / ratio)));
  const rInner = Math.max(18, rPipe - 10);

  const fluidColor =
    serviceDirection === "hot"
      ? "var(--metra-status-danger)"
      : serviceDirection === "cold"
        ? "var(--metra-accent)"
        : "var(--metra-ink-muted)";

  const jacketRingColor = hasBurnHazard
    ? "var(--metra-status-danger)"
    : hasCondensationRisk
      ? "var(--metra-status-warn)"
      : "var(--metra-status-ok)";

  const labelStyle = isRtl ? { fontFamily: "var(--font-sans)" } : undefined;

  return (
    <div dir="ltr" className="w-full overflow-x-auto metra-scrollbar">
      <svg
        viewBox="0 0 420 245"
        role="img"
        data-testid="insulated-pipe-section-svg"
        aria-label={
          isRtl
            ? "مقطع مهندسی لوله عایق‌کاری‌شده با لایه فولاد، عایق و جکت"
            : "Cross-section schematic of insulated process pipe showing steel wall, insulation layer, and jacketing"
        }
        style={{ direction: "ltr" }}
        className="mx-auto block h-auto w-full max-w-[440px]"
      >
        <title>
          {isRtl
            ? `مقطع لوله عایق‌کاری‌شده D₁=${pipeOdMm} mm و tᵢₙₛ=${insulationThicknessMm} mm`
            : `Insulated pipe cross-section D1=${pipeOdMm} mm, tᵢₙₛ=${insulationThicknessMm} mm`}
        </title>

        <defs>
          <pattern
            id="metra-ins-hatch"
            width="8"
            height="8"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="8"
              stroke="var(--metra-ink-subtle)"
              strokeWidth="1.2"
              strokeOpacity="0.35"
            />
          </pattern>
        </defs>

        <rect x="4" y="4" width="412" height="237" rx="8" className="metra-svg-frame" />

        {/* Centerlines */}
        <line
          x1={cx - rOuter - 20}
          y1={cy}
          x2={cx + rOuter + 20}
          y2={cy}
          stroke="var(--metra-border-strong)"
          strokeWidth="0.9"
          strokeDasharray="6 4"
        />
        <line
          x1={cx}
          y1={cy - rOuter - 16}
          x2={cx}
          y2={cy + rOuter + 16}
          stroke="var(--metra-border-strong)"
          strokeWidth="0.9"
          strokeDasharray="6 4"
        />

        {/* Thermal safety aura ring */}
        <circle
          cx={cx}
          cy={cy}
          r={rOuter + 5}
          fill="none"
          stroke={jacketRingColor}
          strokeWidth="2.5"
          strokeDasharray={hasBurnHazard || hasCondensationRisk ? "5 3" : undefined}
        />

        {/* Outer jacketing shell */}
        <circle
          cx={cx}
          cy={cy}
          r={rOuter}
          fill="var(--metra-surface-recessed)"
          stroke="var(--metra-ink)"
          strokeWidth="var(--metra-border-width, 1.5)"
        />

        {/* Insulation annular ring */}
        <circle
          cx={cx}
          cy={cy}
          r={rOuter - 3}
          fill="url(#metra-ins-hatch)"
          stroke="var(--metra-border-strong)"
          strokeWidth="1"
        />

        {/* Pipe steel wall */}
        <circle
          cx={cx}
          cy={cy}
          r={rPipe}
          fill="var(--metra-surface)"
          stroke="var(--metra-ink)"
          strokeWidth="var(--metra-border-width, 1.5)"
        />

        {/* Inner fluid core */}
        <circle
          cx={cx}
          cy={cy}
          r={rInner}
          fill={fluidColor}
          fillOpacity="0.24"
          stroke={fluidColor}
          strokeWidth="1.8"
        />

        {/* Process temperature center readout */}
        <text
          x={cx}
          y={cy - 2}
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="600"
          fill="var(--metra-ink)"
          className={monoClass}
        >
          T
          <tspan dy="2" fontSize="7">
            p
          </tspan>
        </text>
        <text
          x={cx}
          y={cy + 11}
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill={fluidColor}
          className={monoClass}
        >
          {`${processTempC}°C`}
        </text>

        {/* Outer diameter dimension line (top) */}
        <line
          x1={cx - rOuter}
          y1={cy - rOuter - 22}
          x2={cx + rOuter}
          y2={cy - rOuter - 22}
          stroke="var(--metra-accent)"
          strokeWidth="1.2"
        />
        <line
          x1={cx - rOuter}
          y1={cy - rOuter - 28}
          x2={cx - rOuter}
          y2={cy - 10}
          stroke="var(--metra-border-strong)"
          strokeWidth="0.8"
        />
        <line
          x1={cx + rOuter}
          y1={cy - rOuter - 28}
          x2={cx + rOuter}
          y2={cy - 10}
          stroke="var(--metra-border-strong)"
          strokeWidth="0.8"
        />
        <rect
          x={cx - 46}
          y={cy - rOuter - 31}
          width="92"
          height="16"
          rx="3"
          fill="var(--metra-surface-solid)"
          stroke="var(--metra-border)"
          strokeWidth="0.8"
        />
        <text
          x={cx}
          y={cy - rOuter - 20}
          textAnchor="middle"
          fontSize="10"
          fontWeight="600"
          fill="var(--metra-accent)"
          className={monoClass}
        >
          {`D₂ ${outerDiameterMm} mm`}
        </text>

        {/* Insulation thickness callout */}
        <line
          x1={cx + rPipe}
          y1={cy}
          x2={cx + rOuter}
          y2={cy}
          stroke="var(--metra-accent-secondary)"
          strokeWidth="2.2"
        />

        {/* Right-side legend & callouts */}
        <g transform="translate(292, 54)" data-testid="insulated-pipe-legend">
          <rect
            x="0"
            y="0"
            width="116"
            height="136"
            rx="6"
            data-testid="insulated-pipe-legend-box"
            fill="var(--metra-surface-solid)"
            stroke="var(--metra-border)"
            strokeWidth="1"
          />
          <text
            x="58"
            y="20"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill="var(--metra-ink)"
            style={labelStyle}
          >
            {isRtl ? "مشخصات مقطع" : "Section Data"}
          </text>
          <text
            x="10"
            y="42"
            textAnchor="start"
            direction="ltr"
            fontSize="9.5"
            fill="var(--metra-ink-muted)"
            className={monoClass}
          >
            {`D₁: ${pipeOdMm} mm`}
          </text>
          <text
            x="10"
            y="62"
            textAnchor="start"
            direction="ltr"
            fontSize="9.5"
            fontWeight="600"
            fill="var(--metra-accent-secondary)"
            className={monoClass}
          >
            {`tᵢ: ${insulationThicknessMm} mm`}
          </text>
          <text
            x="10"
            y="82"
            textAnchor="start"
            direction="ltr"
            fontSize="9.5"
            fill="var(--metra-ink-muted)"
            className={monoClass}
          >
            {`D₂: ${outerDiameterMm} mm`}
          </text>
          <line x1="10" y1="94" x2="106" y2="94" stroke="var(--metra-border)" strokeWidth="0.9" />
          <text
            x="10"
            y="112"
            textAnchor="start"
            direction="ltr"
            fontSize="9.5"
            fontWeight="700"
            fill={jacketRingColor}
            className={monoClass}
          >
            {`Tₛ: ${surfaceTempC} °C`}
          </text>
          <text
            x="58"
            y="128"
            textAnchor="middle"
            fontSize="9"
            fontWeight="600"
            fill={jacketRingColor}
            style={labelStyle}
          >
            {hasBurnHazard
              ? isRtl
                ? "خطر سوختگی"
                : "Burn Hazard"
              : hasCondensationRisk
                ? isRtl
                  ? "خطر میعان"
                  : "Condensation"
                : isRtl
                  ? "ایمن"
                  : "Safe"}
          </text>
        </g>

        <text
          x={cx}
          y={230}
          textAnchor="middle"
          fontSize="9.5"
          fill="var(--metra-ink-subtle)"
          style={labelStyle}
        >
          {isRtl
            ? "فولاد + لایه عایق + جکت محافظ (ASTM C680)"
            : "Steel Pipe + Insulation + Protective Jacketing (ASTM C680)"}
        </text>
      </svg>
      <p className="mt-1 text-center text-[10px] text-ink-subtle">
        {renderBidiProse(
          isRtl
            ? `ضخامت عایق: ${insulationThicknessMm} mm · قطر نهایی: ${outerDiameterMm} mm`
            : `Insulation: ${insulationThicknessMm} mm · Final Jacket OD: ${outerDiameterMm} mm`,
          isRtl,
        )}
      </p>
    </div>
  );
}
