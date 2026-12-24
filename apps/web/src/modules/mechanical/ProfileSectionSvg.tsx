import type { StructuralProfile } from "@metra/engineering-core/mechanical";

export interface ProfileSectionSvgProps {
  readonly profile: StructuralProfile;
}

/**
 * Pure theme-token-driven mini cross-section schematic for IPE, HEA, HEB, and UNP steel profiles.
 */
export function ProfileSectionSvg({ profile }: ProfileSectionSvgProps) {
  const h = Number(profile.hMm);
  const b = Number(profile.bMm);
  const tw = Number(profile.twMm);
  const tf = Number(profile.tfMm);

  const maxDim = Math.max(h, b, 1);
  const scale = 110 / maxDim;
  const drawH = h * scale;
  const drawB = b * scale;
  const drawTw = Math.max(tw * scale, 4);
  const drawTf = Math.max(tf * scale, 4);

  const cx = 100;
  const cy = 78;
  const x0 = cx - drawB / 2;
  const y0 = cy - drawH / 2;

  const isChannel = profile.family === "UNP";
  const pathData = isChannel
    ? [
        `M ${x0} ${y0}`,
        `L ${x0 + drawB} ${y0}`,
        `L ${x0 + drawB} ${y0 + drawTf}`,
        `L ${x0 + drawTw} ${y0 + drawTf}`,
        `L ${x0 + drawTw} ${y0 + drawH - drawTf}`,
        `L ${x0 + drawB} ${y0 + drawH - drawTf}`,
        `L ${x0 + drawB} ${y0 + drawH}`,
        `L ${x0} ${y0 + drawH}`,
        "Z",
      ].join(" ")
    : [
        `M ${x0} ${y0}`,
        `L ${x0 + drawB} ${y0}`,
        `L ${x0 + drawB} ${y0 + drawTf}`,
        `L ${cx + drawTw / 2} ${y0 + drawTf}`,
        `L ${cx + drawTw / 2} ${y0 + drawH - drawTf}`,
        `L ${x0 + drawB} ${y0 + drawH - drawTf}`,
        `L ${x0 + drawB} ${y0 + drawH}`,
        `L ${x0} ${y0 + drawH}`,
        `L ${x0} ${y0 + drawH - drawTf}`,
        `L ${cx - drawTw / 2} ${y0 + drawH - drawTf}`,
        `L ${cx - drawTw / 2} ${y0 + drawTf}`,
        `L ${x0} ${y0 + drawTf}`,
        "Z",
      ].join(" ");

  return (
    <div
      dir="ltr"
      data-testid="profile-section-svg"
      className="metra-readout p-3 flex items-center justify-center"
    >
      <svg
        viewBox="0 0 200 160"
        role="img"
        aria-label={`${profile.designation} cross section schematic`}
        className="w-44 h-36 block"
      >
        <title>{`${profile.designation} cross-section`}</title>
        <path d={pathData} className="metra-svg-band" strokeLinejoin="round" />
        {/* Width dimension b */}
        <line
          x1={x0}
          y1={y0 + drawH + 14}
          x2={x0 + drawB}
          y2={y0 + drawH + 14}
          className="metra-svg-line"
        />
        <text
          x={cx}
          y={y0 + drawH + 26}
          textAnchor="middle"
          fill="var(--metra-ink)"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
        >
          b = {profile.bMm} mm
        </text>
        {/* Height dimension h */}
        <line x1={x0 - 12} y1={y0} x2={x0 - 12} y2={y0 + drawH} className="metra-svg-line" />
        <text
          x={x0 - 16}
          y={cy + 3}
          textAnchor="end"
          fill="var(--metra-ink)"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
        >
          h={profile.hMm}
        </text>
      </svg>
    </div>
  );
}
