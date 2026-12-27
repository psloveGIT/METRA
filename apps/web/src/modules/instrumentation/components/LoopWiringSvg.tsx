import { useI18n } from "@core/i18n/useI18n";
import { TechValue } from "@core/ui";

export interface LoopWiringSvgProps {
  readonly supplyV: string;
  readonly minTxV: string;
  readonly cableOhm: string;
  readonly loadOhm: string;
  readonly vAtTx?: string;
  readonly rMax?: string;
  readonly pass20Ma?: boolean;
}

export function LoopWiringSvg({
  supplyV,
  minTxV,
  cableOhm,
  loadOhm,
  vAtTx,
  rMax,
  pass20Ma,
}: LoopWiringSvgProps) {
  const { isRtl } = useI18n();
  const mono = "font-mono tabular-nums";
  const statusColor =
    pass20Ma === undefined
      ? "var(--metra-accent)"
      : pass20Ma
        ? "var(--metra-status-ok)"
        : "var(--metra-status-danger)";

  return (
    <div
      className="mt-4 metra-border rounded-[var(--radius-control)] border-border bg-surface-recessed p-3 flex flex-col gap-2"
      data-testid="loop-wiring-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-ink">
          {isRtl
            ? "شماتیک حلقه دو سیمه جریان (4–20 mA Series Loop)"
            : "2-Wire 4–20 mA Series Loop Circuit Schematic"}
        </span>
        {rMax ? (
          <TechValue className="text-[11px] font-semibold text-accent">{`R_max = ${rMax} Ω`}</TechValue>
        ) : null}
      </div>

      <div className="w-full overflow-x-auto metra-scrollbar">
        <svg
          viewBox="0 0 600 165"
          role="img"
          data-testid="loop-wiring-svg"
          aria-label="2-wire 4-20 mA loop wiring circuit schematic"
          className="mx-auto block h-auto w-full min-w-[340px] max-w-2xl"
        >
          <title>
            {`2-Wire 4-20 mA Loop: Vsupply=${supplyV || "—"} V, Vmin=${minTxV || "—"} V, Rcable=${cableOhm || "0"} Ω, Rload=${loadOhm || "0"} Ω`}
          </title>

          <rect x="6" y="6" width="588" height="153" rx="8" className="metra-svg-frame" />

          {/* Loop wiring rectangle */}
          <path
            d="M 106 52 L 265 52 M 335 52 L 494 52 L 494 118 L 352 118 M 248 118 L 106 118 L 106 52"
            fill="none"
            stroke="var(--metra-ink)"
            strokeWidth="2"
          />

          {/* Current flow arrows */}
          <g stroke={statusColor} strokeWidth="2" fill="none">
            <line x1="176" y1="42" x2="216" y2="42" />
            <polyline points="210,37 216,42 210,47" />
            <line x1="420" y1="128" x2="380" y2="128" />
            <polyline points="386,123 380,128 386,133" />
          </g>
          <text
            x="196"
            y="34"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="700"
            fill={statusColor}
            className={mono}
          >
            20 mA
          </text>

          {/* Left: DC Power Supply */}
          <circle
            cx="106"
            cy="85"
            r="24"
            fill="var(--metra-surface)"
            stroke="var(--metra-accent)"
            strokeWidth="2.2"
          />
          <text
            x="106"
            y="81"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill="var(--metra-accent)"
            className={mono}
          >
            {`${supplyV || "—"} V`}
          </text>
          <text
            x="106"
            y="94"
            textAnchor="middle"
            fontSize="8.5"
            fill="var(--metra-ink-muted)"
            className={mono}
          >
            DC +/−
          </text>
          <text
            x="106"
            y="142"
            textAnchor="middle"
            fontSize="9.5"
            fill="var(--metra-ink-muted)"
            className={mono}
          >
            V_supply
          </text>

          {/* Top middle: R_cable */}
          <rect x="265" y="40" width="70" height="24" rx="4" className="metra-svg-band" />
          <text
            x="300"
            y="56"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="700"
            fill="var(--metra-ink)"
            className={mono}
          >
            {`${cableOhm || "0"} Ω`}
          </text>
          <text
            x="300"
            y="31"
            textAnchor="middle"
            fontSize="9"
            fill="var(--metra-ink-muted)"
            className={mono}
          >
            R_cable (2×)
          </text>

          {/* Right: Transmitter */}
          <rect
            x="456"
            y="60"
            width="76"
            height="50"
            rx="8"
            fill="var(--metra-surface)"
            stroke={statusColor}
            strokeWidth="2.2"
          />
          <text
            x="494"
            y="81"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill="var(--metra-ink)"
            className={mono}
          >
            TX (2-W)
          </text>
          <text
            x="494"
            y="97"
            textAnchor="middle"
            fontSize="8.8"
            fill={statusColor}
            className={mono}
          >
            {vAtTx ? `${vAtTx} V` : `min ${minTxV || "—"} V`}
          </text>
          <text
            x="494"
            y="142"
            textAnchor="middle"
            fontSize="9"
            fill="var(--metra-ink-muted)"
            className={mono}
          >
            {`V_min = ${minTxV || "—"} V`}
          </text>

          {/* Bottom: PLC/DCS Load Resistor */}
          <rect x="248" y="104" width="104" height="28" rx="4" className="metra-svg-band" />
          <text
            x="300"
            y="122"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="700"
            fill="var(--metra-ink)"
            className={mono}
          >
            {`R_load ${loadOhm || "0"} Ω`}
          </text>
          <text
            x="300"
            y="147"
            textAnchor="middle"
            fontSize="9"
            fill="var(--metra-ink-muted)"
            className={mono}
          >
            PLC / DCS AI
          </text>
        </svg>
      </div>
    </div>
  );
}
