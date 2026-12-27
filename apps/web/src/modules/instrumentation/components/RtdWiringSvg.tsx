import { useI18n } from "@core/i18n/useI18n";
import { renderBidiProse, TechValue } from "@core/ui";
import { useState } from "react";

type WireMode = "2w" | "3w" | "4w";

export interface RtdWiringSvgProps {
  readonly sensorType: string;
  readonly resistanceOhm?: string;
}

export function RtdWiringSvg({ sensorType, resistanceOhm }: RtdWiringSvgProps) {
  const { isRtl } = useI18n();
  const [mode, setMode] = useState<WireMode>("3w");
  const mono = "font-mono tabular-nums";

  const note =
    mode === "2w"
      ? isRtl
        ? "۲ سیمه: مقاومت دو سیم (2×R_L) مستقیم به R_RTD اضافه شده و خطای دائمی ایجاد می‌کند."
        : "2-Wire: Both lead resistances (2×R_L) add directly to R_RTD causing permanent offset error."
      : mode === "3w"
        ? isRtl
          ? "۳ سیمه (متداول صنعتی): پل جبران‌ساز مقاومت سیم‌ها را به شرط همسان بودن R_L حذف می‌کند."
          : "3-Wire (industrial standard): Compensates lead resistance R_L assuming matched lead wires."
        : isRtl
          ? "۴ سیمه (دقت آزمایشگاهی): جریان تحریک و اندازه‌گیری ولتاژ جداگانه؛ اثر R_L کاملاً صفر است."
          : "4-Wire (Kelvin / lab precision): Separate excitation & sense leads eliminate R_L completely.";

  return (
    <div
      className="mt-4 metra-border rounded-[var(--radius-control)] border-border bg-surface-recessed p-3 flex flex-col gap-2.5"
      data-testid="rtd-wiring-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-ink">
          {renderBidiProse(
            isRtl
              ? "شماتیک سیم‌بندی RTD (۲، ۳ و ۴ سیمه — IEC 60751)"
              : "RTD Lead-Wire Compensation (2 / 3 / 4-Wire — IEC 60751)",
            isRtl,
          )}
        </span>
        <div className="flex gap-1.5">
          {(["2w", "3w", "4w"] as const).map((w) => (
            <button
              key={w}
              type="button"
              data-testid={`rtd-wire-${w}`}
              aria-pressed={mode === w}
              onClick={() => setMode(w)}
              className={`metra-transition metra-control-border rounded-[var(--radius-control)] px-2 py-0.5 text-[11px] font-medium cursor-pointer ${
                mode === w
                  ? "border-accent bg-accent text-accent-fg"
                  : "border-border bg-surface text-ink-muted hover:text-ink"
              }`}
            >
              <TechValue>{`${w[0]}-Wire`}</TechValue>
            </button>
          ))}
        </div>
      </div>

      <div className="w-full overflow-x-auto metra-scrollbar">
        <svg
          viewBox="0 0 500 148"
          role="img"
          data-testid="rtd-wiring-svg"
          aria-label={`IEC 60751 ${mode} RTD wiring schematic`}
          className="mx-auto block h-auto w-full max-w-xl"
        >
          <title>{`IEC 60751 ${mode[0]}-Wire ${sensorType} RTD Schematic`}</title>
          <rect x="6" y="6" width="488" height="136" rx="8" className="metra-svg-frame" />

          {/* Left: Transmitter / Bridge */}
          <rect
            x="28"
            y="30"
            width="112"
            height="88"
            rx="6"
            fill="var(--metra-surface)"
            stroke="var(--metra-ink)"
            strokeWidth="var(--metra-border-width, 1.8)"
          />
          <text
            x="84"
            y="68"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill="var(--metra-ink)"
            className={mono}
          >
            {mode === "2w" ? "Ohmmeter" : mode === "3w" ? "Bridge TX" : "Kelvin TX"}
          </text>
          <text
            x="84"
            y="86"
            textAnchor="middle"
            fontSize="9"
            fill="var(--metra-accent)"
            className={mono}
          >
            {resistanceOhm ? `${resistanceOhm} Ω` : sensorType}
          </text>

          {/* Right: RTD Element */}
          <rect x="376" y="42" width="92" height="64" rx="8" className="metra-svg-band" />
          <text
            x="422"
            y="72"
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="var(--metra-accent)"
            className={mono}
          >
            {sensorType}
          </text>
          <text
            x="422"
            y="88"
            textAnchor="middle"
            fontSize="9"
            fill="var(--metra-ink-muted)"
            className={mono}
          >
            R(t)
          </text>

          {/* Lead Wires with R_L boxes */}
          {/* Top lead (L1) */}
          <line x1="140" y1="54" x2="376" y2="54" stroke="var(--metra-accent)" strokeWidth="2.2" />
          <rect
            x="228"
            y="45"
            width="54"
            height="18"
            rx="3"
            fill="var(--metra-surface)"
            stroke="var(--metra-accent)"
            strokeWidth="1.2"
          />
          <text
            x="255"
            y="57"
            textAnchor="middle"
            fontSize="8.5"
            fill="var(--metra-ink)"
            className={mono}
          >
            R_L1
          </text>

          {/* Optional extra top sense lead for 4-wire */}
          {mode === "4w" && (
            <>
              <line
                x1="140"
                y1="40"
                x2="352"
                y2="40"
                stroke="var(--metra-accent-secondary)"
                strokeWidth="1.8"
                strokeDasharray="4 2"
              />
              <line
                x1="352"
                y1="40"
                x2="352"
                y2="54"
                stroke="var(--metra-accent-secondary)"
                strokeWidth="1.8"
              />
              <text
                x="255"
                y="34"
                textAnchor="middle"
                fontSize="8.5"
                fill="var(--metra-accent-secondary)"
                className={mono}
              >
                V+ Sense
              </text>
            </>
          )}

          {/* Bottom lead (L2) */}
          <line x1="140" y1="94" x2="376" y2="94" stroke="var(--metra-ink)" strokeWidth="2.2" />
          <rect
            x="228"
            y="85"
            width="54"
            height="18"
            rx="3"
            fill="var(--metra-surface)"
            stroke="var(--metra-ink-muted)"
            strokeWidth="1.2"
          />
          <text
            x="255"
            y="97"
            textAnchor="middle"
            fontSize="8.5"
            fill="var(--metra-ink)"
            className={mono}
          >
            R_L2
          </text>

          {/* 3rd wire compensation (3w & 4w) */}
          {(mode === "3w" || mode === "4w") && (
            <>
              <line
                x1="140"
                y1="110"
                x2="352"
                y2="110"
                stroke="var(--metra-status-ok)"
                strokeWidth="1.8"
                strokeDasharray={mode === "4w" ? "4 2" : undefined}
              />
              <line
                x1="352"
                y1="94"
                x2="352"
                y2="110"
                stroke="var(--metra-status-ok)"
                strokeWidth="1.8"
              />
              <text
                x="255"
                y="124"
                textAnchor="middle"
                fontSize="8.5"
                fill="var(--metra-status-ok)"
                className={mono}
              >
                {mode === "4w" ? "V− Sense (I ≈ 0)" : "R_L3 Comp."}
              </text>
            </>
          )}

          {/* 2-wire error tag */}
          {mode === "2w" && (
            <text
              x="255"
              y="124"
              textAnchor="middle"
              fontSize="9"
              fontWeight="600"
              fill="var(--metra-status-warn)"
              className={mono}
            >
              R_meas = R_RTD + 2·R_L
            </text>
          )}
        </svg>
      </div>

      <p className="text-[11px] text-ink-muted">{renderBidiProse(note, isRtl)}</p>
    </div>
  );
}
