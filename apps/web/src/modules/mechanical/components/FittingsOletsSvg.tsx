import { useI18n } from "@core/i18n/useI18n";
import { renderBidiProse } from "@core/ui";

export function FittingsOletsSvg() {
  const { isRtl } = useI18n();
  const mono = "font-mono";

  return (
    <div
      className="mb-4 metra-border rounded-[var(--radius-control)] border-border bg-surface-recessed p-3"
      data-testid="fittings-olets-card"
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-ink">
          {renderBidiProse(
            isRtl
              ? "شماتیک اتصالات جوشی و انشعاب‌ها (ASME B16.9 / MSS SP-97)"
              : "Butt-Weld Fittings & Branch Outlets Schematic (ASME B16.9 / MSS SP-97)",
            isRtl,
          )}
        </span>
      </div>
      <div className="w-full overflow-x-auto metra-scrollbar">
        <svg
          viewBox="0 0 650 132"
          role="img"
          data-testid="fittings-olets-svg"
          aria-label="ASME B16.9 elbow, tee, reducer, cap and MSS SP-97 weldolet schematic"
          className="mx-auto block h-auto w-full min-w-[520px] max-w-4xl"
        >
          <title>
            {isRtl
              ? "زانو ۹۰° LR، سه‌راه مساوی، تبدیل هم‌مرکز، کپ و ولدولت (ASME B16.9 / MSS SP-97)"
              : "90 deg LR Elbow, Equal Tee, Reducer, Pipe Cap and Weldolet/Sockolet"}
          </title>

          {/* 1. 90° LR Elbow */}
          <g transform="translate(8,8)">
            <rect width="118" height="116" rx="6" className="metra-svg-frame" />
            <path
              d="M 28 84 L 28 60 Q 28 30 58 30 L 84 30 L 84 48 L 58 48 Q 46 48 46 60 L 46 84 Z"
              className="metra-svg-band"
            />
            <line
              x1="37"
              y1="92"
              x2="37"
              y2="56"
              stroke="var(--metra-ink-subtle)"
              strokeDasharray="3 2"
              strokeWidth="1"
            />
            <line
              x1="37"
              y1="39"
              x2="92"
              y2="39"
              stroke="var(--metra-ink-subtle)"
              strokeDasharray="3 2"
              strokeWidth="1"
            />
            <text
              x="59"
              y="102"
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="600"
              fill="var(--metra-ink)"
              className={mono}
            >
              90° LR Elbow
            </text>
            <text
              x="59"
              y="112"
              textAnchor="middle"
              fontSize="8.5"
              fill="var(--metra-accent)"
              className={mono}
            >
              A = 1.5D
            </text>
          </g>

          {/* 2. Equal Tee */}
          <g transform="translate(137,8)">
            <rect width="118" height="116" rx="6" className="metra-svg-frame" />
            <path
              d="M 18 52 L 46 52 L 46 24 L 72 24 L 72 52 L 100 52 L 100 76 L 18 76 Z"
              className="metra-svg-band"
            />
            <line
              x1="59"
              y1="16"
              x2="59"
              y2="82"
              stroke="var(--metra-ink-subtle)"
              strokeDasharray="3 2"
              strokeWidth="1"
            />
            <line
              x1="12"
              y1="64"
              x2="106"
              y2="64"
              stroke="var(--metra-ink-subtle)"
              strokeDasharray="3 2"
              strokeWidth="1"
            />
            <text
              x="59"
              y="102"
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="600"
              fill="var(--metra-ink)"
              className={mono}
            >
              Equal Tee
            </text>
            <text
              x="59"
              y="112"
              textAnchor="middle"
              fontSize="8.5"
              fill="var(--metra-accent)"
              className={mono}
            >
              Dim C / M
            </text>
          </g>

          {/* 3. Concentric / Eccentric Reducer */}
          <g transform="translate(266,8)">
            <rect width="118" height="116" rx="6" className="metra-svg-frame" />
            <path
              d="M 20 34 L 40 34 L 76 46 L 96 46 L 96 72 L 76 72 L 40 84 L 20 84 Z"
              className="metra-svg-band"
            />
            <line
              x1="14"
              y1="59"
              x2="102"
              y2="59"
              stroke="var(--metra-ink-subtle)"
              strokeDasharray="3 2"
              strokeWidth="1"
            />
            <text
              x="59"
              y="102"
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="600"
              fill="var(--metra-ink)"
              className={mono}
            >
              Reducer
            </text>
            <text
              x="59"
              y="112"
              textAnchor="middle"
              fontSize="8.5"
              fill="var(--metra-accent)"
              className={mono}
            >
              CON / ECC (H)
            </text>
          </g>

          {/* 4. Pipe Cap */}
          <g transform="translate(395,8)">
            <rect width="118" height="116" rx="6" className="metra-svg-frame" />
            <path
              d="M 30 34 L 58 34 Q 88 34 88 59 Q 88 84 58 84 L 30 84 Z"
              className="metra-svg-band"
            />
            <line x1="30" y1="25" x2="88" y2="25" stroke="var(--metra-accent)" strokeWidth="1.2" />
            <text
              x="59"
              y="22"
              textAnchor="middle"
              fontSize="8.5"
              fill="var(--metra-accent)"
              className={mono}
            >
              E
            </text>
            <text
              x="59"
              y="102"
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="600"
              fill="var(--metra-ink)"
              className={mono}
            >
              Pipe Cap
            </text>
            <text
              x="59"
              y="112"
              textAnchor="middle"
              fontSize="8.5"
              fill="var(--metra-accent)"
              className={mono}
            >
              ASME B16.9
            </text>
          </g>

          {/* 5. Weldolet / Sockolet */}
          <g transform="translate(524,8)">
            <rect width="118" height="116" rx="6" className="metra-svg-frame" />
            {/* Run pipe */}
            <rect
              x="14"
              y="58"
              width="90"
              height="26"
              fill="var(--metra-surface)"
              stroke="var(--metra-ink)"
              strokeWidth="var(--metra-border-width, 1.5)"
            />
            {/* Forged branch outlet */}
            <path d="M 36 58 L 46 30 L 72 30 L 82 58 Q 59 50 36 58 Z" className="metra-svg-band" />
            <text
              x="59"
              y="102"
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="600"
              fill="var(--metra-ink)"
              className={mono}
            >
              Weldolet
            </text>
            <text
              x="59"
              y="112"
              textAnchor="middle"
              fontSize="8.5"
              fill="var(--metra-accent)"
              className={mono}
            >
              MSS SP-97
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}
