import { useI18n } from "@core/i18n/useI18n";
import { TechValue } from "@core/ui";

export interface EnclosureIngressSvgProps {
  readonly code: string;
  readonly solidDigit: string;
  readonly liquidDigit: string;
}

export function EnclosureIngressSvg({ code, solidDigit, liquidDigit }: EnclosureIngressSvgProps) {
  const { isRtl } = useI18n();
  const sNum = solidDigit === "X" ? -1 : Number.parseInt(solidDigit, 10);
  const lNum = liquidDigit === "X" ? -1 : Number.parseInt(liquidDigit.replace("K", ""), 10);
  const mono = "font-mono tabular-nums";

  return (
    <div
      className="mt-3 metra-border rounded-[var(--radius-control)] border-border bg-surface-recessed p-2.5 flex flex-col gap-1.5"
      data-testid="enclosure-ingress-card"
    >
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-medium text-ink-muted">
          {isRtl ? "شماتیک حفاظت IP (IEC 60529)" : "IEC 60529 IP Protection Visual"}
        </span>
        <TechValue className="font-bold text-accent">{code}</TechValue>
      </div>

      <svg
        viewBox="0 0 360 120"
        role="img"
        data-testid="enclosure-ingress-svg"
        aria-label={`IEC 60529 ${code} solid ${solidDigit} liquid ${liquidDigit} protection schematic`}
        className="mx-auto block h-auto w-full max-w-sm"
      >
        <title>{`IEC 60529 ${code}: Solids=${solidDigit}, Liquids=${liquidDigit}`}</title>
        <rect x="4" y="4" width="352" height="112" rx="6" className="metra-svg-frame" />

        {/* Enclosure Body */}
        <rect x="138" y="28" width="84" height="68" rx="8" className="metra-svg-band" />
        <text
          x="180"
          y="67"
          textAnchor="middle"
          fontSize="16"
          fontWeight="700"
          fill="var(--metra-ink)"
          className={mono}
        >
          {code}
        </text>

        {/* Left: Solid Particle / Object Shield */}
        <text
          x="68"
          y="22"
          textAnchor="middle"
          fontSize="9"
          fontWeight="700"
          fill="var(--metra-ink-muted)"
          className={mono}
        >
          {`SOLID: ${solidDigit}`}
        </text>
        {/* Solid level barrier */}
        {sNum >= 1 && (
          <line
            x1="126"
            y1="30"
            x2="126"
            y2="94"
            stroke={sNum >= 5 ? "var(--metra-status-ok)" : "var(--metra-accent)"}
            strokeWidth={sNum >= 6 ? "4" : "2.5"}
          />
        )}
        {/* Dust / object dots */}
        {[
          { x: 46, y: 48, r: sNum >= 5 ? 2 : 5 },
          { x: 74, y: 62, r: sNum >= 5 ? 2 : 4 },
          { x: 56, y: 78, r: sNum >= 5 ? 1.8 : 3.5 },
          { x: 96, y: 50, r: 2 },
          { x: 98, y: 74, r: 2 },
        ].map((dot) => (
          <circle
            key={`${dot.x}-${dot.y}`}
            cx={dot.x}
            cy={dot.y}
            r={dot.r}
            fill="var(--metra-ink-muted)"
          />
        ))}
        <text
          x="68"
          y="106"
          textAnchor="middle"
          fontSize="8"
          fill={sNum >= 6 ? "var(--metra-status-ok)" : "var(--metra-ink-subtle)"}
          className={mono}
        >
          {sNum === 6
            ? "Dust-tight"
            : sNum === 5
              ? "Dust-protected"
              : sNum >= 1
                ? "Object shield"
                : sNum === 0
                  ? "No protection"
                  : "Unspecified (X)"}
        </text>

        {/* Right: Liquid Ingress Vectors */}
        <text
          x="292"
          y="22"
          textAnchor="middle"
          fontSize="9"
          fontWeight="700"
          fill="var(--metra-ink-muted)"
          className={mono}
        >
          {`LIQUID: ${liquidDigit}`}
        </text>
        {lNum >= 1 && lNum <= 4 && (
          <g stroke="var(--metra-accent-secondary)" strokeWidth="2" strokeLinecap="round">
            <line x1="258" y1="36" x2="246" y2="50" />
            <line x1="286" y1="36" x2="274" y2="54" />
            <line x1="310" y1="44" x2="294" y2="62" />
            {lNum >= 3 && <line x1="264" y1="74" x2="246" y2="68" />}
          </g>
        )}
        {lNum >= 5 && lNum <= 6 && (
          <g stroke="var(--metra-accent-secondary)" strokeWidth="2.8" fill="none">
            <line x1="318" y1="62" x2="234" y2="62" />
            <polyline points="244,55 234,62 244,69" />
          </g>
        )}
        {lNum >= 7 && lNum <= 8 && (
          <g>
            <path
              d="M 244 48 Q 268 42 292 48 Q 316 54 334 48 L 334 90 L 244 90 Z"
              fill="var(--metra-accent-secondary)"
              fillOpacity="0.28"
              stroke="var(--metra-accent-secondary)"
              strokeWidth="1.5"
            />
          </g>
        )}
        {lNum === 9 && (
          <g stroke="var(--metra-status-ok)" strokeWidth="3" fill="none">
            <line x1="326" y1="42" x2="234" y2="58" />
            <line x1="326" y1="62" x2="234" y2="62" />
            <line x1="326" y1="82" x2="234" y2="66" />
          </g>
        )}
        <text
          x="292"
          y="106"
          textAnchor="middle"
          fontSize="8"
          fill={lNum >= 7 ? "var(--metra-status-ok)" : "var(--metra-ink-subtle)"}
          className={mono}
        >
          {lNum === 9
            ? "HP/Steam jet"
            : lNum === 8
              ? "Cont. immersion"
              : lNum === 7
                ? "Temp. immersion"
                : lNum >= 5
                  ? "Water jets"
                  : lNum >= 1
                    ? "Drips/spray"
                    : lNum === 0
                      ? "No protection"
                      : "Unspecified (X)"}
        </text>
      </svg>
    </div>
  );
}
