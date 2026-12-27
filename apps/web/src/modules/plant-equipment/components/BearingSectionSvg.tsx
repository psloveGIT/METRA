import { useI18n } from "@core/i18n/useI18n";
import { TechValue } from "@core/ui";

export interface BearingSectionSvgProps {
  readonly code: string;
  readonly familyKey: string;
  readonly boreMm?: string;
  readonly suffixTokens?: readonly string[];
}

export function BearingSectionSvg({
  code,
  familyKey,
  boreMm,
  suffixTokens = [],
}: BearingSectionSvgProps) {
  const { isRtl } = useI18n();
  const mono = "font-mono tabular-nums";
  const upperSuffix = suffixTokens.map((s) => s.toUpperCase());
  const hasRubberSeal = upperSuffix.some(
    (s) => s.includes("2RS") || s.includes("RSH") || s === "RS",
  );
  const hasMetalShield =
    !hasRubberSeal && upperSuffix.some((s) => s.includes("ZZ") || s.includes("2Z") || s === "Z");
  const isRoller =
    familyKey === "cylindrical-roller" ||
    familyKey === "spherical-roller" ||
    familyKey === "tapered-roller" ||
    familyKey === "needle-roller";

  return (
    <div
      className="metra-border rounded-[var(--radius-control)] border-border bg-surface-recessed p-3 flex flex-col gap-2"
      data-testid="bearing-section-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-ink">
          {isRtl
            ? "شماتیک مقطعی بیرینگ غلتشی (ISO 15)"
            : "ISO 15 Rolling Bearing Cross-Section Schematic"}
        </span>
        <TechValue className="text-[11px] font-bold text-accent">
          {`${code || "ISO 15"}${boreMm ? ` · d = ${boreMm} mm` : ""}`}
        </TechValue>
      </div>

      <svg
        viewBox="0 0 420 148"
        role="img"
        data-testid="bearing-section-svg"
        aria-label={`ISO 15 ${familyKey} bearing cross section`}
        className="mx-auto block h-auto w-full max-w-md"
      >
        <title>{`ISO 15 ${code} (${familyKey}) Bearing Cross-Section`}</title>
        <rect x="4" y="4" width="412" height="140" rx="8" className="metra-svg-frame" />

        {/* Shaft centerline */}
        <line
          x1="40"
          y1="74"
          x2="380"
          y2="74"
          stroke="var(--metra-ink-subtle)"
          strokeWidth="1"
          strokeDasharray="8 4 2 4"
        />

        {/* Outer Ring */}
        <rect x="148" y="20" width="124" height="18" rx="2" className="metra-svg-band" />
        <rect x="148" y="110" width="124" height="18" rx="2" className="metra-svg-band" />

        {/* Inner Ring */}
        <rect
          x="148"
          y="54"
          width="124"
          height="14"
          rx="2"
          fill="var(--metra-surface)"
          stroke="var(--metra-ink)"
          strokeWidth="var(--metra-border-width, 1.8)"
        />
        <rect
          x="148"
          y="80"
          width="124"
          height="14"
          rx="2"
          fill="var(--metra-surface)"
          stroke="var(--metra-ink)"
          strokeWidth="var(--metra-border-width, 1.8)"
        />

        {/* Rolling Elements */}
        {isRoller ? (
          familyKey === "spherical-roller" ? (
            <>
              <ellipse
                cx="188"
                cy="46"
                rx="14"
                ry="8"
                transform="rotate(-12 188 46)"
                fill="var(--metra-accent)"
              />
              <ellipse
                cx="232"
                cy="46"
                rx="14"
                ry="8"
                transform="rotate(12 232 46)"
                fill="var(--metra-accent)"
              />
              <ellipse
                cx="188"
                cy="102"
                rx="14"
                ry="8"
                transform="rotate(12 188 102)"
                fill="var(--metra-accent)"
              />
              <ellipse
                cx="232"
                cy="102"
                rx="14"
                ry="8"
                transform="rotate(-12 232 102)"
                fill="var(--metra-accent)"
              />
            </>
          ) : familyKey === "tapered-roller" ? (
            <>
              <polygon points="184,38 234,42 234,54 184,56" fill="var(--metra-accent)" />
              <polygon points="184,92 234,94 234,106 184,110" fill="var(--metra-accent)" />
            </>
          ) : (
            <>
              <rect x="188" y="38" width="44" height="16" rx="3" fill="var(--metra-accent)" />
              <rect x="188" y="94" width="44" height="16" rx="3" fill="var(--metra-accent)" />
            </>
          )
        ) : (
          <>
            <circle cx="210" cy="46" r="10.5" fill="var(--metra-accent)" />
            <circle cx="210" cy="102" r="10.5" fill="var(--metra-accent)" />
          </>
        )}

        {/* Seals / Shields */}
        {(hasRubberSeal || hasMetalShield) && (
          <g
            stroke={hasRubberSeal ? "var(--metra-status-ok)" : "var(--metra-ink-muted)"}
            strokeWidth="3.5"
          >
            <line x1="158" y1="36" x2="158" y2="54" />
            <line x1="262" y1="36" x2="262" y2="54" />
            <line x1="158" y1="94" x2="158" y2="112" />
            <line x1="262" y1="94" x2="262" y2="112" />
          </g>
        )}

        {/* Bore d dimension */}
        <line
          x1="132"
          y1="68"
          x2="132"
          y2="80"
          stroke="var(--metra-accent-secondary)"
          strokeWidth="1.8"
        />
        <text
          x="122"
          y="77"
          textAnchor="end"
          fontSize="9.5"
          fontWeight="700"
          fill="var(--metra-accent-secondary)"
          className={mono}
        >
          {boreMm ? `d=${boreMm}` : "d"}
        </text>

        <g fontSize="9" fill="var(--metra-ink-muted)" className={mono}>
          <text x="284" y="32">
            Outer Ring
          </text>
          <text x="284" y="50" fill="var(--metra-accent)">
            {familyKey === "spherical-roller"
              ? "Spherical Rollers"
              : familyKey === "tapered-roller"
                ? "Tapered Rollers"
                : isRoller
                  ? "Cyl. Rollers"
                  : "Steel Balls"}
          </text>
          <text x="284" y="92">
            Inner Ring
          </text>
          {(hasRubberSeal || hasMetalShield) && (
            <text
              x="284"
              y="116"
              fill={hasRubberSeal ? "var(--metra-status-ok)" : "var(--metra-ink)"}
            >
              {hasRubberSeal ? "2RS Rubber Seal" : "ZZ Metal Shield"}
            </text>
          )}
        </g>
      </svg>
    </div>
  );
}
