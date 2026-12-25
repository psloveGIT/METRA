import { useI18n } from "@core/i18n/useI18n";

export interface TransformerVectorClockSvgProps {
  readonly code: string;
  readonly clockNumber: number;
  readonly phaseShiftDeg: number;
}

export function TransformerVectorClockSvg({
  code,
  clockNumber,
  phaseShiftDeg,
}: TransformerVectorClockSvgProps) {
  const { isRtl } = useI18n();
  const cx = 120;
  const cy = 120;
  const rDial = 88;
  const hvLen = 68;
  const lvLen = 50;

  // Clock angle: 12 o'clock = -90 deg in SVG coords, clockwise 30 deg per hour
  const lvAngleRad = ((clockNumber * 30 - 90) * Math.PI) / 180;
  const lvX = cx + lvLen * Math.cos(lvAngleRad);
  const lvY = cy + lvLen * Math.sin(lvAngleRad);

  const ticks = Array.from({ length: 12 }, (_, idx) => {
    const angle = ((idx * 30 - 90) * Math.PI) / 180;
    const x1 = cx + (rDial - 6) * Math.cos(angle);
    const y1 = cy + (rDial - 6) * Math.sin(angle);
    const x2 = cx + rDial * Math.cos(angle);
    const y2 = cy + rDial * Math.sin(angle);
    const lx = cx + (rDial + 14) * Math.cos(angle);
    const ly = cy + (rDial + 14) * Math.sin(angle);
    return { num: idx === 0 ? 12 : idx, x1, y1, x2, y2, lx, ly };
  });

  // Arc from HV (12 o'clock = -90 deg) clockwise to LV
  const showArc = clockNumber > 0;
  const arcR = 32;
  const arcEndX = cx + arcR * Math.cos(lvAngleRad);
  const arcEndY = cy + arcR * Math.sin(lvAngleRad);
  const largeArcFlag = clockNumber > 6 ? 1 : 0;

  return (
    <div dir="ltr" className="flex flex-col items-center gap-2">
      <svg
        viewBox="0 0 240 240"
        className="h-56 w-56 max-w-full"
        role="img"
        aria-label={`Transformer vector clock diagram ${code}, clock ${clockNumber}, ${phaseShiftDeg} degrees`}
        data-testid="transformer-vector-clock-svg"
      >
        <title>{`IEC 60076-1 ${code} — Clock ${clockNumber} (${phaseShiftDeg}°)`}</title>
        <circle
          cx={cx}
          cy={cy}
          r={rDial}
          className="metra-svg-frame"
          style={{
            stroke: "var(--color-border-strong)",
            strokeWidth: "var(--metra-border-width, 1.5)",
          }}
        />
        {ticks.map((tk) => (
          <g key={tk.num}>
            <line
              x1={tk.x1}
              y1={tk.y1}
              x2={tk.x2}
              y2={tk.y2}
              stroke="var(--color-ink-subtle)"
              style={{ strokeWidth: "var(--metra-border-width, 1.5)" }}
            />
            <text
              x={tk.lx}
              y={tk.ly + 4}
              textAnchor="middle"
              fill={
                tk.num === (clockNumber === 0 ? 12 : clockNumber)
                  ? "var(--color-accent)"
                  : "var(--color-ink-muted)"
              }
              fontFamily="var(--font-mono)"
              fontSize="11"
              fontWeight={tk.num === (clockNumber === 0 ? 12 : clockNumber) ? "700" : "500"}
            >
              {tk.num}
            </text>
          </g>
        ))}

        {showArc ? (
          <path
            d={`M ${cx} ${cy - arcR} A ${arcR} ${arcR} 0 ${largeArcFlag} 1 ${arcEndX} ${arcEndY}`}
            fill="none"
            stroke="var(--color-status-warn)"
            strokeWidth="2"
            strokeDasharray="3 2"
          />
        ) : null}

        {/* HV Phasor fixed at 12 o'clock */}
        <line
          x1={cx}
          y1={cy}
          x2={cx}
          y2={cy - hvLen}
          stroke="var(--color-ink)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <polygon
          points={`${cx},${cy - hvLen - 6} ${cx - 5},${cy - hvLen + 4} ${cx + 5},${cy - hvLen + 4}`}
          fill="var(--color-ink)"
        />

        {/* LV Phasor rotated to clock number */}
        <line
          x1={cx}
          y1={cy}
          x2={lvX}
          y2={lvY}
          stroke="var(--color-accent)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx={lvX} cy={lvY} r="4.5" fill="var(--color-accent)" />
        <circle cx={cx} cy={cy} r="4" fill="var(--color-ink)" />

        {/* Legend inside bottom corners */}
        <text
          x="12"
          y="232"
          fill="var(--color-ink)"
          fontFamily="var(--font-mono)"
          fontSize="10"
          fontWeight="600"
        >
          {`HV: 12h (0°)`}
        </text>
        <text
          x="228"
          y="232"
          textAnchor="end"
          fill="var(--color-accent)"
          fontFamily="var(--font-mono)"
          fontSize="10"
          fontWeight="600"
        >
          {`LV: ${clockNumber}h (${phaseShiftDeg}°)`}
        </text>
      </svg>
      <div className="text-xs font-medium text-ink-muted">
        {isRtl ? (
          <span>
            اختلاف فاز ثانویه نسبت به اولیه:{" "}
            <bdi dir="ltr" className="font-mono font-semibold text-accent">
              {clockNumber === 11
                ? "330° (+30° lead)"
                : clockNumber === 0
                  ? "0°"
                  : `${phaseShiftDeg}° lag`}
            </bdi>
            {clockNumber === 11 ? " (330° تأخر / +30° تقدم)" : ""}
          </span>
        ) : (
          <bdi dir="ltr" className="font-mono text-accent">
            {clockNumber === 11
              ? `${code} · 330° lag (+30° lead)`
              : clockNumber === 0
                ? `${code} · 0°`
                : `${code} · ${phaseShiftDeg}° lag`}
          </bdi>
        )}
      </div>
    </div>
  );
}
