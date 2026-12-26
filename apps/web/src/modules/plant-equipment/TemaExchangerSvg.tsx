import type {
  TemaFrontCode,
  TemaRearCode,
  TemaShellCode,
} from "@metra/engineering-core/plant-equipment";

export interface TemaExchangerSvgProps {
  readonly front: TemaFrontCode;
  readonly shell: TemaShellCode;
  readonly rear: TemaRearCode;
}

export function TemaExchangerSvg({ front, shell, rear }: TemaExchangerSvgProps) {
  const isKettle = shell === "K";
  const isUTube = rear === "U";
  const isFixedRear = rear === "L" || rear === "M" || rear === "N";
  const hasLongBaffle = shell === "F";
  const isBonnetFront = front === "B";
  const isBonnetRear = rear === "M";

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox="0 0 640 220"
        className="mx-auto h-auto w-full max-w-2xl"
        role="img"
        aria-label={`TEMA ${front}${shell}${rear} schematic`}
        data-testid="tema-exchanger-svg"
      >
        <title>{`TEMA ${front}${shell}${rear} Heat Exchanger Schematic`}</title>
        <rect x="8" y="8" width="624" height="204" rx="10" className="metra-svg-frame" />

        {/* Front Stationary Head */}
        {isBonnetFront ? (
          <path
            d="M 130 66 L 78 66 Q 48 66 48 110 Q 48 154 78 154 L 130 154 Z"
            className="metra-svg-band"
          />
        ) : (
          <g>
            <rect x="64" y="66" width="66" height="88" className="metra-svg-band" />
            <line x1="64" y1="60" x2="64" y2="160" className="metra-svg-line" />
            <line x1="56" y1="66" x2="56" y2="154" className="metra-svg-line" />
          </g>
        )}

        {/* Front tubesheet */}
        <rect
          x="130"
          y="56"
          width="12"
          height="108"
          className="metra-svg-line"
          fill="var(--metra-border-strong)"
        />

        {/* Shell geometry */}
        {isKettle ? (
          <g>
            <path
              d="M 142 66 L 200 66 L 230 34 L 465 34 Q 492 34 492 60 L 492 154 L 142 154 Z"
              className="metra-svg-frame"
            />
            {/* Weir */}
            <line
              x1="415"
              y1="106"
              x2="415"
              y2="154"
              className="metra-svg-line"
              strokeWidth="2.5"
            />
            {/* Vapor outlet */}
            <rect x="330" y="18" width="28" height="16" className="metra-svg-band" />
          </g>
        ) : (
          <rect x="142" y="66" width="338" height="88" className="metra-svg-frame" />
        )}

        {/* Shell nozzles */}
        {!isKettle && (
          <>
            <rect x="172" y="42" width="22" height="24" className="metra-svg-band" />
            <rect x="424" y="154" width="22" height="24" className="metra-svg-band" />
          </>
        )}
        {isKettle && (
          <>
            <rect x="172" y="154" width="22" height="24" className="metra-svg-band" />
            <rect x="444" y="154" width="22" height="24" className="metra-svg-band" />
          </>
        )}
        {shell === "J" || shell === "G" || shell === "H" ? (
          <rect x="298" y="42" width="22" height="24" className="metra-svg-band" />
        ) : null}

        {/* Tube nozzles on front head */}
        <rect x="86" y="42" width="20" height="24" className="metra-svg-band" />
        <rect x="86" y="154" width="20" height="24" className="metra-svg-band" />

        {/* Tube bundle lines */}
        {[82, 96, 124, 138].map((y) => (
          <line
            key={y}
            x1="142"
            y1={y}
            x2={isUTube ? 412 : isKettle && !isFixedRear ? 396 : 478}
            y2={y}
            stroke="var(--metra-accent)"
            strokeWidth="2"
          />
        ))}
        {isUTube && (
          <>
            <path
              d="M 412 82 A 28 28 0 0 1 412 138"
              fill="none"
              stroke="var(--metra-accent)"
              strokeWidth="2"
            />
            <path
              d="M 412 96 A 14 14 0 0 1 412 124"
              fill="none"
              stroke="var(--metra-accent)"
              strokeWidth="2"
            />
          </>
        )}

        {/* Longitudinal baffle for F-shell or segmental baffles */}
        {hasLongBaffle ? (
          <line
            x1="142"
            y1="110"
            x2="438"
            y2="110"
            stroke="var(--metra-accent-secondary)"
            strokeWidth="2.5"
            strokeDasharray="6 3"
          />
        ) : (
          [198, 256, 314, 372].map((x, idx) => (
            <line
              key={x}
              x1={x}
              y1={idx % 2 === 0 ? 68 : 88}
              x2={x}
              y2={idx % 2 === 0 ? 132 : 152}
              className="metra-svg-line"
            />
          ))
        )}

        {/* Internal floating head inside kettle shell (e.g. AKT / AKS) */}
        {isKettle && !isUTube && !isFixedRear && (
          <g>
            <rect
              x="396"
              y="72"
              width="10"
              height="76"
              className="metra-svg-line"
              fill="var(--metra-border-strong)"
            />
            <path d="M 406 76 Q 432 76 432 110 Q 432 144 406 144 Z" className="metra-svg-band" />
          </g>
        )}

        {/* Rear Head */}
        {!isKettle && (
          <g>
            {isFixedRear ? (
              <>
                <rect
                  x="480"
                  y="56"
                  width="12"
                  height="108"
                  className="metra-svg-line"
                  fill="var(--metra-border-strong)"
                />
                {isBonnetRear ? (
                  <path
                    d="M 492 66 L 542 66 Q 572 66 572 110 Q 572 154 542 154 L 492 154 Z"
                    className="metra-svg-band"
                  />
                ) : (
                  <rect x="492" y="66" width="66" height="88" className="metra-svg-band" />
                )}
              </>
            ) : isUTube ? (
              <path
                d="M 480 66 L 520 66 Q 556 66 556 110 Q 556 154 520 154 L 480 154 Z"
                className="metra-svg-frame"
              />
            ) : (
              /* Floating head S, T, P, W */
              <g>
                <rect
                  x="448"
                  y="72"
                  width="10"
                  height="76"
                  className="metra-svg-line"
                  fill="var(--metra-border-strong)"
                />
                <path
                  d="M 458 76 Q 486 76 486 110 Q 486 144 458 144 Z"
                  className="metra-svg-band"
                />
                <path
                  d="M 480 66 L 526 66 Q 564 66 564 110 Q 564 154 526 154 L 480 154 Z"
                  className="metra-svg-frame"
                />
              </g>
            )}
          </g>
        )}

        {/* Section labels */}
        <text
          x="97"
          y="196"
          textAnchor="middle"
          fontSize="13"
          fontWeight="700"
          fill="var(--metra-ink)"
          className="font-mono"
        >
          {`FRONT: ${front}`}
        </text>
        <text
          x="312"
          y="196"
          textAnchor="middle"
          fontSize="13"
          fontWeight="700"
          fill="var(--metra-accent)"
          className="font-mono"
        >
          {`SHELL: ${shell}`}
        </text>
        <text
          x="522"
          y="196"
          textAnchor="middle"
          fontSize="13"
          fontWeight="700"
          fill="var(--metra-ink)"
          className="font-mono"
        >
          {`REAR: ${rear}`}
        </text>
      </svg>
    </div>
  );
}
