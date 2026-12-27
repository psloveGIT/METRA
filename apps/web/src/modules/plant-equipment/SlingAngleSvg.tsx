import { useI18n } from "@core/i18n/useI18n";

export interface SlingAngleSvgProps {
  readonly angleDeg: number;
  readonly multiplier: string;
  readonly tensionLabel: string;
  readonly isVertical: boolean;
  readonly status: "safe" | "caution" | "prohibited";
}

export function SlingAngleSvg({
  angleDeg,
  multiplier,
  tensionLabel,
  isVertical,
  status,
}: SlingAngleSvgProps) {
  const { isRtl } = useI18n();
  const clampedAngle = isVertical ? 90 : Math.max(12, Math.min(90, angleDeg));
  const rad = (clampedAngle * Math.PI) / 180;
  const cx = 240;
  const loadY = 188;
  const maxRise = loadY - 44;
  // Scale halfSpan dynamically so drawn sling leg and angle arc match exact angle θ across 15°–90°
  const halfSpan = isVertical
    ? 0
    : clampedAngle >= 89
      ? 6
      : Math.min(120, Math.max(6, Math.round(maxRise / Math.tan(rad))));
  const hookY = isVertical ? 44 : Math.max(36, Math.round(loadY - halfSpan * Math.tan(rad)));

  const strokeColor =
    status === "prohibited"
      ? "var(--metra-status-danger)"
      : status === "caution"
        ? "var(--metra-status-warn)"
        : "var(--metra-accent)";

  const leftAnchorX = cx - halfSpan;
  const rightAnchorX = cx + halfSpan;

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox="0 0 480 250"
        className="mx-auto h-auto w-full max-w-xl"
        role="img"
        aria-label={
          isRtl
            ? `دیاگرام زاویه اسلینگ ASME B30.9 در زاویه ${clampedAngle} درجه`
            : `ASME B30.9 sling angle ${clampedAngle} degrees`
        }
        data-testid="sling-angle-svg"
      >
        <title>
          {isRtl
            ? `دیاگرام زاویه اسلینگ ASME B30.9 (${clampedAngle}°)`
            : `ASME B30.9 Sling Angle Diagram (${clampedAngle}°)`}
        </title>
        <rect x="8" y="8" width="464" height="234" rx="10" className="metra-svg-frame" />

        {/* Hook point */}
        <circle cx={cx} cy={hookY} r="7" fill="none" stroke={strokeColor} strokeWidth="2.5" />
        <line x1={cx} y1={14} x2={cx} y2={hookY - 7} className="metra-svg-line" />

        {/* Horizontal reference plane on top of load */}
        {!isVertical && (
          <line
            x1={leftAnchorX - 18}
            y1={loadY}
            x2={rightAnchorX + 18}
            y2={loadY}
            className="metra-svg-line"
            strokeDasharray="5 4"
          />
        )}

        {/* Sling leg(s) */}
        {isVertical ? (
          <line x1={cx} y1={hookY + 7} x2={cx} y2={loadY} stroke={strokeColor} strokeWidth="3.5" />
        ) : (
          <>
            <line
              x1={cx}
              y1={hookY + 7}
              x2={leftAnchorX}
              y2={loadY}
              stroke={strokeColor}
              strokeWidth="3.5"
            />
            <line
              x1={cx}
              y1={hookY + 7}
              x2={rightAnchorX}
              y2={loadY}
              stroke={strokeColor}
              strokeWidth="3.5"
            />
            {/* Angle arc */}
            <path
              d={`M ${leftAnchorX + 34} ${loadY} A 34 34 0 0 0 ${leftAnchorX + 34 * Math.cos(rad)} ${loadY - 34 * Math.sin(rad)}`}
              fill="none"
              stroke={strokeColor}
              strokeWidth="2"
            />
            <text
              x={leftAnchorX + 46}
              y={loadY - 10}
              fontSize="12"
              fontWeight="700"
              fill={strokeColor}
              className="font-mono"
            >
              {`${clampedAngle}°`}
            </text>
          </>
        )}

        {/* Load block */}
        <rect x={cx - 160} y={loadY} width="320" height="36" rx="4" className="metra-svg-band" />
        <text
          x={cx}
          y={loadY + 23}
          textAnchor="middle"
          fontSize="12"
          fontWeight="700"
          fill="var(--metra-ink)"
          className={isRtl ? undefined : "font-mono"}
          style={isRtl ? { fontFamily: "var(--font-sans)" } : undefined}
        >
          {isRtl
            ? `بار · کشش هر رشته: \u2066${tensionLabel} (${multiplier}×)\u2069`
            : `LOAD • T/leg = ${tensionLabel} (${multiplier}×)`}
        </text>
      </svg>
    </div>
  );
}
