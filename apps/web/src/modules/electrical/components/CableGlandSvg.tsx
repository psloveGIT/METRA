import { useI18n } from "@core/i18n/useI18n";
import { TechValue } from "@core/ui";
import { useState } from "react";

const GLAND_PRESETS = [
  { thread: "M16×1.5", holeMm: "16.5", afMm: "19", odRange: "4–10 mm" },
  { thread: "M20×1.5", holeMm: "20.5", afMm: "24", odRange: "6–12 mm" },
  { thread: "M25×1.5", holeMm: "25.5", afMm: "29", odRange: "11–17 mm" },
  { thread: "M32×1.5", holeMm: "32.5", afMm: "36", odRange: "15–21 mm" },
  { thread: "PG16", holeMm: "22.8", afMm: "27", odRange: "10–14 mm" },
] as const;

export function CableGlandSvg() {
  const { isRtl } = useI18n();
  const [idx, setIdx] = useState(1); // M20 default
  const g = GLAND_PRESETS[idx] ?? GLAND_PRESETS[0];
  const mono = "font-mono tabular-nums";

  return (
    <div
      className="mb-4 metra-border rounded-[var(--radius-control)] border-border bg-surface-recessed p-3 flex flex-col gap-2.5"
      data-testid="cable-gland-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-ink">
          {isRtl
            ? "شماتیک مقطعی گلند کابل صنعتی (EN 62444 / DIN 40430)"
            : "Industrial Cable Gland Cutaway Schematic (EN 62444 / PG)"}
        </span>
        <div className="flex flex-wrap gap-1">
          {GLAND_PRESETS.map((p, i) => (
            <button
              key={p.thread}
              type="button"
              onClick={() => setIdx(i)}
              aria-pressed={i === idx}
              className={`metra-transition metra-control-border rounded px-2 py-0.5 text-[10px] font-medium cursor-pointer ${
                i === idx
                  ? "border-accent bg-accent text-accent-fg"
                  : "border-border bg-surface text-ink-muted hover:text-ink"
              }`}
            >
              <TechValue>{p.thread}</TechValue>
            </button>
          ))}
        </div>
      </div>

      <div className="w-full overflow-x-auto metra-scrollbar">
        <svg
          viewBox="0 0 560 156"
          role="img"
          data-testid="cable-gland-svg"
          aria-label={`EN 62444 cable gland ${g.thread} cutaway schematic`}
          className="mx-auto block h-auto w-full min-w-[360px] max-w-2xl"
        >
          <title>{`Cable Gland ${g.thread}: Hole ${g.holeMm} mm, AF ${g.afMm} mm, Cable OD ${g.odRange}`}</title>
          <rect x="4" y="4" width="552" height="148" rx="8" className="metra-svg-frame" />

          {/* Panel wall */}
          <rect x="148" y="18" width="16" height="118" fill="var(--metra-border-strong)" />
          <rect x="148" y="54" width="16" height="48" fill="var(--metra-surface-recessed)" />

          {/* Cable passing straight through */}
          <rect
            x="40"
            y="64"
            width="476"
            height="28"
            fill="var(--metra-surface)"
            stroke="var(--metra-ink-muted)"
            strokeWidth="1.5"
          />

          {/* Locknut inside panel */}
          <rect x="122" y="44" width="22" height="68" rx="2" className="metra-svg-band" />

          {/* O-Ring */}
          <circle cx="167" cy="52" r="4" fill="var(--metra-accent)" />
          <circle cx="167" cy="104" r="4" fill="var(--metra-accent)" />

          {/* Entry thread */}
          <rect
            x="144"
            y="54"
            width="56"
            height="48"
            fill="none"
            stroke="var(--metra-accent)"
            strokeWidth="2.2"
          />

          {/* Main Hex Body */}
          <rect x="200" y="38" width="76" height="80" rx="4" className="metra-svg-band" />
          <line x1="200" y1="58" x2="276" y2="58" className="metra-svg-line" />
          <line x1="200" y1="98" x2="276" y2="98" className="metra-svg-line" />

          {/* Elastomeric Seal */}
          <rect
            x="276"
            y="48"
            width="44"
            height="60"
            rx="3"
            fill="var(--metra-accent-secondary)"
            fillOpacity="0.28"
            stroke="var(--metra-accent-secondary)"
            strokeWidth="2"
          />

          {/* Compression Nut */}
          <path
            d="M 320 42 L 368 42 L 382 54 L 382 102 L 368 114 L 320 114 Z"
            fill="var(--metra-surface)"
            stroke="var(--metra-ink)"
            strokeWidth="var(--metra-border-width, 1.8)"
          />

          {/* Top labels */}
          <g fontSize="8.8" fill="var(--metra-ink)" textAnchor="middle" className={mono}>
            <text x="133" y="34">
              Locknut
            </text>
            <text x="156" y="146" fill="var(--metra-ink-muted)">{`Hole ${g.holeMm} mm`}</text>
            <text
              x="238"
              y="30"
              fill="var(--metra-accent)"
              fontWeight="700"
            >{`Body · AF ${g.afMm} mm`}</text>
            <text x="298" y="40" fill="var(--metra-accent-secondary)">
              Seal
            </text>
            <text x="352" y="34">
              Cap Nut
            </text>
          </g>

          {/* Bottom thread & OD callouts */}
          <text
            x="240"
            y="138"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="700"
            fill="var(--metra-accent)"
            className={mono}
          >
            {g.thread}
          </text>
          <text
            x="456"
            y="54"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="700"
            fill="var(--metra-ink)"
            className={mono}
          >
            {`OD: ${g.odRange}`}
          </text>
          <line x1="422" y1="64" x2="422" y2="92" stroke="var(--metra-accent)" strokeWidth="1.4" />
        </svg>
      </div>
    </div>
  );
}
