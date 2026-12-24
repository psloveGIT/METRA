export interface PipeSectionSvgProps {
  readonly nps: string;
  readonly schedule: string;
  readonly odMm: string;
  readonly wallMm: string;
  readonly idMm: string;
}

/**
 * Theme-token OD/ID wall-thickness cross-section schematic for ASME pipes.
 */
export function PipeSectionSvg({ nps, schedule, odMm, wallMm, idMm }: PipeSectionSvgProps) {
  const od = Number(odMm);
  const wt = Number(wallMm);
  const outerR = 54;
  const innerRatio = od > 0 ? Math.max(0.18, Math.min(0.92, (od - 2 * wt) / od)) : 0.7;
  const innerR = outerR * innerRatio;
  const cx = 110;
  const cy = 78;

  return (
    <div
      dir="ltr"
      data-testid="pipe-section-svg"
      className="metra-readout p-3 flex items-center justify-center"
    >
      <svg
        viewBox="0 0 220 160"
        role="img"
        aria-label={`Pipe NPS ${nps} Sch ${schedule} cross section`}
        className="w-48 h-36 block"
      >
        <title>{`Pipe NPS ${nps} Sch ${schedule}: OD ${odMm} mm, ID ${idMm} mm, WT ${wallMm} mm`}</title>
        <circle cx={cx} cy={cy} r={outerR} className="metra-svg-band" />
        <circle
          cx={cx}
          cy={cy}
          r={innerR}
          fill="var(--metra-surface)"
          stroke="var(--metra-ink)"
          strokeWidth="var(--metra-border-width, 1.5)"
        />
        <line
          x1={cx - outerR}
          y1={cy + outerR + 14}
          x2={cx + outerR}
          y2={cy + outerR + 14}
          className="metra-svg-line"
        />
        <text
          x={cx}
          y={cy + outerR + 26}
          textAnchor="middle"
          fill="var(--metra-ink)"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
        >
          OD {odMm} mm
        </text>
        <text
          x={cx}
          y={cy + 3}
          textAnchor="middle"
          fill="var(--metra-ink)"
          fontSize="9.5"
          fontFamily="JetBrains Mono, monospace"
        >
          ID {idMm}
        </text>
        <text
          x={cx}
          y={14}
          textAnchor="middle"
          fill="var(--metra-accent)"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
          fontWeight="600"
        >
          WT = {wallMm} mm
        </text>
      </svg>
    </div>
  );
}
