export interface FlangeBoltCircleSvgProps {
  readonly nps: string;
  readonly pressureClass: number;
  readonly odMm: string;
  readonly bcdMm: string;
  readonly rfDiameterMm: string;
  readonly boltCount: number;
  readonly boltHoleMm: string;
}

/**
 * Theme-token flange bolt-circle diagram (OD, RF, dashed BCD, exact bolt-hole count).
 */
export function FlangeBoltCircleSvg({
  nps,
  pressureClass,
  odMm,
  bcdMm,
  rfDiameterMm,
  boltCount,
  boltHoleMm,
}: FlangeBoltCircleSvgProps) {
  const od = Math.max(Number(odMm), 1);
  const bcd = Number(bcdMm);
  const rf = Number(rfDiameterMm);
  const hole = Number(boltHoleMm);

  const scale = 112 / od;
  const outerR = (od / 2) * scale;
  const bcdR = (bcd / 2) * scale;
  const rfR = (rf / 2) * scale;
  const holeR = Math.max((hole / 2) * scale, 2.5);
  const boreR = Math.max(rfR * 0.62, 10);
  const cx = 110;
  const cy = 78;

  const holes = Array.from({ length: boltCount }, (_, idx) => {
    const angle = (idx * 2 * Math.PI) / boltCount + Math.PI / boltCount;
    return {
      idx,
      x: cx + bcdR * Math.cos(angle),
      y: cy + bcdR * Math.sin(angle),
    };
  });

  return (
    <div
      dir="ltr"
      data-testid="flange-bolt-circle-svg"
      className="metra-readout p-3 flex items-center justify-center"
    >
      <svg
        viewBox="0 0 220 164"
        role="img"
        aria-label={`ASME B16.5 NPS ${nps} Class ${pressureClass} flange bolt circle`}
        className="w-48 h-36 block"
      >
        <title>{`Flange NPS ${nps} Class ${pressureClass}: OD ${odMm}, BCD ${bcdMm}, ${boltCount} holes`}</title>
        <circle cx={cx} cy={cy} r={outerR} className="metra-svg-band" />
        <circle
          cx={cx}
          cy={cy}
          r={bcdR}
          fill="none"
          stroke="var(--metra-ink-muted)"
          strokeWidth="1"
          strokeDasharray="4 3"
        />
        <circle
          cx={cx}
          cy={cy}
          r={rfR}
          fill="var(--metra-surface-recessed)"
          stroke="var(--metra-ink)"
          strokeWidth="1"
        />
        <circle
          cx={cx}
          cy={cy}
          r={boreR}
          fill="var(--metra-surface)"
          stroke="var(--metra-ink)"
          strokeWidth="var(--metra-border-width, 1.5)"
        />
        {holes.map((h) => (
          <circle
            key={`hole-${h.idx}`}
            cx={h.x}
            cy={h.y}
            r={holeR}
            fill="var(--metra-surface)"
            stroke="var(--metra-accent)"
            strokeWidth="1.5"
          />
        ))}
        <text
          x={cx}
          y={152}
          textAnchor="middle"
          fill="var(--metra-ink)"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
        >
          OD {odMm} · BCD {bcdMm} ({boltCount}×)
        </text>
      </svg>
    </div>
  );
}
