import { useI18n } from "@core/i18n/useI18n";
import { TechValue } from "@core/ui";
import type { Iso286FitResult } from "@metra/engineering-core/mechanical";
import { MECHANICAL_COPY } from "./copy";

export interface Iso286DiagramSvgProps {
  readonly fit: Iso286FitResult;
}

/**
 * Ensures upper and lower deviation labels stay separated by at least `minGap` px
 * even for narrow IT5/IT6 tolerance bands, clamped inside plot bounds.
 */
function spreadLabelPair(
  rawTopY: number,
  rawBotY: number,
  minGap: number,
  minBound: number,
  maxBound: number,
): { readonly upperY: number; readonly lowerY: number } {
  let upperY = rawTopY;
  let lowerY = rawBotY;
  if (lowerY - upperY < minGap) {
    const mid = (upperY + lowerY) / 2;
    upperY = mid - minGap / 2;
    lowerY = mid + minGap / 2;
  }
  if (upperY < minBound) {
    const shift = minBound - upperY;
    upperY = minBound;
    lowerY = Math.min(maxBound, lowerY + shift);
  }
  if (lowerY > maxBound) {
    const shift = lowerY - maxBound;
    lowerY = maxBound;
    upperY = Math.max(minBound, upperY - shift);
  }
  return { upperY, lowerY };
}

/**
 * Pure theme-token-driven SVG diagram illustrating ISO 286 Hole & Shaft tolerance zones
 * relative to the Zero Line. Scales dynamically, prevents label overlap on tight IT grades,
 * and adapts cleanly to all 4 Visual Styles + Outdoor High-Contrast (2px WCAG AAA strokes).
 */
export function Iso286DiagramSvg({ fit }: Iso286DiagramSvgProps) {
  const { t, isRtl } = useI18n();
  const hUp = Number(fit.hole.upperUm.toString());
  const hLo = Number(fit.hole.lowerUm.toString());
  const sUp = Number(fit.shaft.upperUm.toString());
  const sLo = Number(fit.shaft.lowerUm.toString());

  const maxAbs = Math.max(Math.abs(hUp), Math.abs(hLo), Math.abs(sUp), Math.abs(sLo), 20);
  const padMin = Math.min(hLo, sLo, 0) - maxAbs * 0.25;
  const padMax = Math.max(hUp, sUp, 0) + maxAbs * 0.25;
  const span = Math.max(padMax - padMin, 20);

  const svgWidth = 520;
  const svgHeight = 236;
  const plotTop = 32;
  const plotBottom = 194;
  const plotHeight = plotBottom - plotTop;

  const yOf = (um: number) => plotTop + ((padMax - um) / span) * plotHeight;
  const zeroY = yOf(0);

  const holeTopY = yOf(hUp);
  const holeBotY = yOf(hLo);
  const holeH = Math.max(holeBotY - holeTopY, 3);

  const shaftTopY = yOf(sUp);
  const shaftBotY = yOf(sLo);
  const shaftH = Math.max(shaftBotY - shaftTopY, 3);

  // Separate narrow-zone labels (>= 16 px apart) and nudge labels resting on the Zero Line
  let holeLabelTop = holeTopY + 3;
  let holeLabelBot = holeBotY + 3;
  if (hLo === 0 && Math.abs(holeBotY - zeroY) < 2) holeLabelBot = zeroY + 12;
  const holeLabels = spreadLabelPair(holeLabelTop, holeLabelBot, 16, plotTop + 8, plotBottom - 4);
  holeLabelTop = holeLabels.upperY;
  holeLabelBot = holeLabels.lowerY;

  let shaftLabelTop = shaftTopY + 3;
  let shaftLabelBot = shaftBotY + 3;
  if (sUp === 0 && Math.abs(shaftTopY - zeroY) < 2) shaftLabelTop = zeroY - 7;
  const shaftLabels = spreadLabelPair(
    shaftLabelTop,
    shaftLabelBot,
    16,
    plotTop + 8,
    plotBottom - 4,
  );
  shaftLabelTop = shaftLabels.upperY;
  shaftLabelBot = shaftLabels.lowerY;

  const accentStroke = "var(--metra-accent)";
  const holeStroke = "var(--metra-accent-secondary)";
  const statusStroke =
    fit.classification === "clearance"
      ? "var(--metra-status-ok)"
      : fit.classification === "interference"
        ? "var(--metra-status-danger)"
        : "var(--metra-status-warn)";
  const statusBadgeClass =
    fit.classification === "clearance"
      ? "border-status-ok text-status-ok"
      : fit.classification === "interference"
        ? "border-status-danger text-status-danger"
        : "border-status-warn text-status-warn";

  return (
    <div
      data-testid="iso286-svg-diagram"
      className="metra-readout overflow-x-auto metra-scrollbar p-3 flex flex-col gap-2"
    >
      {/* Localized HTML classification header (keeps Persian out of JetBrains Mono SVG) */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span
          className={`inline-flex items-center rounded-[var(--radius-control)] border px-2 py-0.5 font-semibold ${statusBadgeClass}`}
        >
          {t(MECHANICAL_COPY.classification[fit.classification])}
        </span>
        <TechValue className="text-[11px] text-readout-muted">
          Ø{fit.nominalFormatted} mm · {fit.hole.zone}/{fit.shaft.zone} · {fit.stepLabel}
        </TechValue>
      </div>

      <div dir="ltr" className="w-full overflow-x-auto metra-scrollbar">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          role="img"
          aria-label={`ISO 286 tolerance zone diagram for Ø${fit.nominalFormatted} mm ${fit.hole.zone}/${fit.shaft.zone}`}
          className="w-full h-auto max-w-[560px] mx-auto block"
        >
          <title>
            {`ISO 286 Ø${fit.nominalFormatted} mm ${fit.hole.zone}/${fit.shaft.zone} (${fit.classification})`}
          </title>
          <defs>
            <pattern
              id="metra-hatch-hole"
              width="8"
              height="8"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <line x1="0" y1="0" x2="0" y2="8" className="metra-svg-hatch-hole" />
            </pattern>
            <pattern
              id="metra-hatch-shaft"
              width="8"
              height="8"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(-45)"
            >
              <line x1="0" y1="0" x2="0" y2="8" className="metra-svg-hatch-shaft" />
            </pattern>
          </defs>

          {/* Reference Frame */}
          <rect
            x="16"
            y={plotTop - 10}
            width={svgWidth - 32}
            height={plotHeight + 20}
            rx="4"
            className="metra-svg-frame"
          />

          {/* Zero Line */}
          <line
            x1="28"
            y1={zeroY}
            x2={svgWidth - 28}
            y2={zeroY}
            stroke="var(--metra-ink)"
            strokeWidth="var(--metra-border-width, 1.5)"
            strokeDasharray="6 4"
          />
          <text
            x="32"
            y={zeroY - 6}
            fill="var(--metra-ink)"
            fontSize="10.5"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="600"
          >
            0 µm (Ø{fit.nominalFormatted})
          </text>

          {/* Hole Zone Bar */}
          <rect
            x="170"
            y={holeTopY}
            width="92"
            height={holeH}
            rx="2"
            fill="url(#metra-hatch-hole)"
            stroke={holeStroke}
            strokeWidth="2"
          />
          <text
            x="216"
            y={Math.max(plotTop + 10, holeTopY - 7)}
            textAnchor="middle"
            fill={holeStroke}
            fontSize="12"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="700"
          >
            {fit.hole.zone}
          </text>
          <text
            x="160"
            y={holeLabelTop}
            textAnchor="end"
            data-testid="svg-hole-es"
            fill="var(--metra-readout-ink)"
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
          >
            ES {fit.hole.upperUmFormatted}
          </text>
          <text
            x="160"
            y={holeLabelBot}
            textAnchor="end"
            data-testid="svg-hole-ei"
            fill="var(--metra-readout-ink)"
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
          >
            EI {fit.hole.lowerUmFormatted}
          </text>

          {/* Shaft Zone Bar */}
          <rect
            x="294"
            y={shaftTopY}
            width="92"
            height={shaftH}
            rx="2"
            fill="url(#metra-hatch-shaft)"
            stroke={accentStroke}
            strokeWidth="2"
          />
          <text
            x="340"
            y={Math.max(plotTop + 10, shaftTopY - 7)}
            textAnchor="middle"
            fill={accentStroke}
            fontSize="12"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="700"
          >
            {fit.shaft.zone}
          </text>
          <text
            x="396"
            y={shaftLabelTop}
            textAnchor="start"
            data-testid="svg-shaft-es"
            fill="var(--metra-readout-ink)"
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
          >
            es {fit.shaft.upperUmFormatted}
          </text>
          <text
            x="396"
            y={shaftLabelBot}
            textAnchor="start"
            data-testid="svg-shaft-ei"
            fill="var(--metra-readout-ink)"
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
          >
            ei {fit.shaft.lowerUmFormatted}
          </text>

          {/* Footer Technical Readout Strip (LTR) */}
          <rect
            x="28"
            y={svgHeight - 29}
            width={svgWidth - 56}
            height="21"
            rx="3"
            fill="var(--metra-surface)"
            stroke={statusStroke}
            strokeWidth="var(--metra-border-width, 1.5)"
          />
          <text
            x={svgWidth / 2}
            y={svgHeight - 14.5}
            textAnchor="middle"
            fill="var(--metra-ink)"
            fontSize="10.5"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="600"
          >
            {isRtl
              ? `${fit.hole.zone}/${fit.shaft.zone}  |  Min: ${fit.minClearanceFormatted} µm  |  Max: ${fit.maxClearanceFormatted} µm`
              : `${fit.hole.zone}/${fit.shaft.zone}  |  ${fit.classification.toUpperCase()}  |  Min: ${fit.minClearanceFormatted} µm  |  Max: ${fit.maxClearanceFormatted} µm`}
          </text>
        </svg>
      </div>
    </div>
  );
}
