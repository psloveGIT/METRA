import { useI18n } from "@core/i18n/useI18n";
import { renderBidiProse, TechValue } from "@core/ui";
import { useState } from "react";

type ValveFamily = "gate" | "globe" | "ball" | "butterfly" | "check";

const VALVE_META: ReadonlyArray<{
  readonly id: ValveFamily;
  readonly code: string;
  readonly labelFa: string;
  readonly labelEn: string;
  readonly noteFa: string;
  readonly noteEn: string;
}> = [
  {
    id: "gate",
    code: "API 600",
    labelFa: "کشویی (Gate)",
    labelEn: "Gate",
    noteFa: "مناسب ایزولاسیون تمام‌باز/بسته با افت فشار ناچیز (نامناسب برای کنترل دبی)",
    noteEn: "Full-bore isolation service (low ΔP; not for throttling)",
  },
  {
    id: "globe",
    code: "API 602",
    labelFa: "کروی / گلوب (Globe)",
    labelEn: "Globe",
    noteFa: "مسیر S‌شکل با کنترل دقیق دبی و افت فشار بیشتر نسبت به Gate",
    noteEn: "S-path trim ideal for throttling control with higher ΔP",
  },
  {
    id: "ball",
    code: "API 608",
    labelFa: "توپی (Ball)",
    labelEn: "Ball",
    noteFa: "ربع‌گرد سریع (۹۰°) با آب‌بندی محکم سیت نرم یا فلزی",
    noteEn: "Quarter-turn (90°) bubble-tight shutoff",
  },
  {
    id: "butterfly",
    code: "API 609",
    labelFa: "پروانه‌ای (Butterfly)",
    labelEn: "Butterfly",
    noteFa: "فشرده و سبک برای سایزهای بزرگ با دیسک چرخان حول محور",
    noteEn: "Compact, lightweight rotary disc valve for large lines",
  },
  {
    id: "check",
    code: "Check",
    labelFa: "یک‌طرفه (Swing/Lift)",
    labelEn: "Check",
    noteFa: "جلوگیری خودکار از جریان برگشتی — نصب هم‌جهت با فلش بدنه",
    noteEn: "Prevents backflow automatically — align with body flow arrow",
  },
];

export function ValveCutawaySvg() {
  const { isRtl } = useI18n();
  const [family, setFamily] = useState<ValveFamily>("gate");
  const active = VALVE_META.find((v) => v.id === family) ?? VALVE_META[0];
  if (!active) return null;

  return (
    <div
      className="metra-border rounded-[var(--radius-control)] border-border bg-surface-recessed p-3 flex flex-col gap-3"
      data-testid="valve-cutaway-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-ink">
          {renderBidiProse(
            isRtl ? "شماتیک مقطعی شیرآلات صنعتی (API)" : "Industrial API Valve Cutaway Schematic",
            isRtl,
          )}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {VALVE_META.map((v) => {
            const isSel = v.id === family;
            return (
              <button
                key={v.id}
                type="button"
                data-testid={`valve-family-${v.id}`}
                aria-pressed={isSel}
                onClick={() => setFamily(v.id)}
                className={`metra-transition metra-control-border rounded-[var(--radius-control)] px-2 py-1 text-[11px] font-medium cursor-pointer ${
                  isSel
                    ? "border-accent bg-accent text-accent-fg"
                    : "border-border bg-surface text-ink-muted hover:text-ink"
                }`}
              >
                {renderBidiProse(
                  isRtl ? `${v.labelFa} · ${v.code}` : `${v.labelEn} (${v.code})`,
                  isRtl,
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="w-full overflow-x-auto metra-scrollbar">
        <svg
          viewBox="0 0 460 190"
          role="img"
          data-testid="valve-cutaway-svg"
          aria-label={`${active.code} ${active.labelEn} valve cutaway`}
          className="mx-auto block h-auto w-full max-w-lg"
        >
          <title>{`${active.code} ${active.labelEn} Valve Cutaway Schematic`}</title>
          <rect x="6" y="6" width="448" height="178" rx="8" className="metra-svg-frame" />

          {/* Left & Right Flanges */}
          <rect x="62" y="76" width="14" height="68" className="metra-svg-band" />
          <rect x="384" y="76" width="14" height="68" className="metra-svg-band" />

          {/* Valve Body Outline */}
          <rect
            x="76"
            y="92"
            width="308"
            height="36"
            fill="var(--metra-surface)"
            stroke="var(--metra-ink)"
            strokeWidth="var(--metra-border-width, 1.8)"
          />
          <rect
            x="170"
            y="66"
            width="120"
            height="86"
            rx="12"
            fill="var(--metra-surface)"
            stroke="var(--metra-ink)"
            strokeWidth="var(--metra-border-width, 1.8)"
          />

          {/* Flow Arrow */}
          <g stroke="var(--metra-accent-secondary)" strokeWidth="2" fill="none">
            <line x1="22" y1="110" x2="54" y2="110" />
            <polyline points="47,104 54,110 47,116" />
            <line x1="406" y1="110" x2="438" y2="110" />
            <polyline points="431,104 438,110 431,116" />
          </g>

          {/* Stem / Bonnet (for non-check valves) */}
          {family !== "check" && (
            <>
              <rect x="212" y="34" width="36" height="34" rx="4" className="metra-svg-band" />
              <line
                x1="230"
                y1="20"
                x2="230"
                y2="108"
                stroke="var(--metra-ink)"
                strokeWidth="3.5"
              />
              <line
                x1="196"
                y1="20"
                x2="264"
                y2="20"
                stroke="var(--metra-accent)"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            </>
          )}

          {/* Family-Specific Internal Trim */}
          {family === "gate" && (
            <g>
              {/* Wedge gate & seats */}
              <polygon
                points="214,68 246,68 240,140 220,140"
                fill="var(--metra-accent-soft)"
                stroke="var(--metra-accent)"
                strokeWidth="2.2"
              />
              <line
                x1="208"
                y1="92"
                x2="208"
                y2="128"
                stroke="var(--metra-ink-muted)"
                strokeWidth="3"
              />
              <line
                x1="252"
                y1="92"
                x2="252"
                y2="128"
                stroke="var(--metra-ink-muted)"
                strokeWidth="3"
              />
            </g>
          )}

          {family === "globe" && (
            <g>
              {/* Internal baffle wall & plug */}
              <path
                d="M 172 114 L 210 114 L 210 124 L 250 124 L 250 100 L 288 100"
                fill="none"
                stroke="var(--metra-ink)"
                strokeWidth="2.4"
              />
              <path
                d="M 214 96 L 246 96 L 238 118 L 222 118 Z"
                fill="var(--metra-accent-soft)"
                stroke="var(--metra-accent)"
                strokeWidth="2.2"
              />
            </g>
          )}

          {family === "ball" && (
            <g>
              {/* Spherical ball with bore */}
              <circle
                cx="230"
                cy="110"
                r="26"
                fill="var(--metra-accent-soft)"
                stroke="var(--metra-accent)"
                strokeWidth="2.2"
              />
              <rect
                x="204"
                y="98"
                width="52"
                height="24"
                fill="var(--metra-surface)"
                stroke="var(--metra-ink-muted)"
                strokeWidth="1.2"
              />
            </g>
          )}

          {family === "butterfly" && (
            <g>
              {/* Angled rotary disc */}
              <ellipse
                cx="230"
                cy="110"
                rx="8"
                ry="30"
                transform="rotate(28 230 110)"
                fill="var(--metra-accent-soft)"
                stroke="var(--metra-accent)"
                strokeWidth="2.4"
              />
              <circle cx="230" cy="110" r="4" fill="var(--metra-ink)" />
            </g>
          )}

          {family === "check" && (
            <g>
              {/* Hinged swing clapper */}
              <rect x="200" y="54" width="60" height="14" rx="3" className="metra-svg-band" />
              <circle cx="212" cy="80" r="5" fill="var(--metra-accent)" />
              <line
                x1="212"
                y1="80"
                x2="242"
                y2="128"
                stroke="var(--metra-accent)"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <line
                x1="204"
                y1="92"
                x2="204"
                y2="128"
                stroke="var(--metra-ink-muted)"
                strokeWidth="2.5"
                strokeDasharray="3 2"
              />
            </g>
          )}

          <text
            x="230"
            y="172"
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="var(--metra-accent)"
            className="font-mono"
          >
            {`${active.code} — ${active.labelEn.toUpperCase()} CUTAWAY`}
          </text>
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
        <span>{renderBidiProse(isRtl ? active.noteFa : active.noteEn, isRtl)}</span>
        <TechValue className="text-accent font-semibold">{active.code}</TechValue>
      </div>
    </div>
  );
}
