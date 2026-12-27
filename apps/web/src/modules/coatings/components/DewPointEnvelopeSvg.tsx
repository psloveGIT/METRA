import { useI18n } from "@core/i18n/useI18n";
import { renderBidiProse, TechValue } from "@core/ui";
import { normalizeNumericInput, tryDec } from "@metra/engineering-core";
import { calculateDewPoint } from "@metra/engineering-core/coatings";
import { useMemo, useState } from "react";

export interface DewPointEnvelopeSvgProps {
  readonly airTempC: string;
  readonly rhPct: string;
  readonly steelTempC: string;
}

const RH_SAMPLES = [10, 20, 30, 40, 50, 60, 70, 80, 85, 90, 95, 100] as const;

const W = 640;
const H = 275;
const PAD_L = 54;
const PAD_R = 24;
const PAD_T = 26;
const PAD_B = 46;
const PLOT_W = W - PAD_L - PAD_R;
const PLOT_H = H - PAD_T - PAD_B;

export function DewPointEnvelopeSvg({ airTempC, rhPct, steelTempC }: DewPointEnvelopeSvgProps) {
  const { isRtl } = useI18n();
  const [inspectIdx, setInspectIdx] = useState<number | null>(null);

  const model = useMemo(() => {
    const tAirD = tryDec(normalizeNumericInput(airTempC));
    const rhD = tryDec(normalizeNumericInput(rhPct));
    const tSteelD = tryDec(normalizeNumericInput(steelTempC));
    if (!tAirD || !rhD || !tSteelD) return null;

    const live = calculateDewPoint({
      airTempC,
      relativeHumidityPct: rhPct,
      steelTempC,
    });
    if (!live.ok) return null;

    const pts: Array<{
      readonly rh: number;
      readonly dp: number;
      readonly dpFmt: string;
      readonly caution: number;
      readonly safe: number;
      readonly safeFmt: string;
    }> = [];

    for (const rh of RH_SAMPLES) {
      const r = calculateDewPoint({
        airTempC,
        relativeHumidityPct: String(rh),
        steelTempC,
      });
      if (!r.ok) return null;
      const dp = r.dewPointC.toNumber();
      pts.push({
        rh,
        dp,
        dpFmt: r.dewPointFormatted,
        caution: dp + 2,
        safe: dp + 3,
        safeFmt: r.dewPointC.plus(3).toDecimalPlaces(1).toString(),
      });
    }

    const liveRh = rhD.toNumber();
    const liveSteel = tSteelD.toNumber();
    const allTemps = [
      ...pts.map((p) => p.dp),
      ...pts.map((p) => p.safe),
      liveSteel,
      tAirD.toNumber(),
    ];
    const rawMin = Math.floor((Math.min(...allTemps) - 4) / 5) * 5;
    const rawMax = Math.ceil((Math.max(...allTemps) + 4) / 5) * 5;
    const minT = rawMin;
    const maxT = Math.max(rawMax, rawMin + 10);

    return {
      pts,
      minT,
      maxT,
      liveRh,
      liveSteel,
      liveDpFmt: live.dewPointFormatted,
      liveMarginFmt: live.marginFormatted,
      tone: live.tone,
    };
  }, [airTempC, rhPct, steelTempC]);

  if (!model) return null;
  const m = model;

  const mapX = (rh: number) => PAD_L + ((rh - 10) / 90) * PLOT_W;
  const mapY = (temp: number) => PAD_T + PLOT_H - ((temp - m.minT) / (m.maxT - m.minT)) * PLOT_H;

  const linePath = (getter: (p: (typeof m.pts)[number]) => number) =>
    m.pts
      .map(
        (p, i) => `${i === 0 ? "M" : "L"} ${mapX(p.rh).toFixed(1)} ${mapY(getter(p)).toFixed(1)}`,
      )
      .join(" ");

  const safePolygon = [
    ...model.pts
      .filter((p) => p.rh <= 85)
      .map((p) => `${mapX(p.rh).toFixed(1)},${mapY(p.safe).toFixed(1)}`),
    `${mapX(85).toFixed(1)},${PAD_T}`,
    `${mapX(10).toFixed(1)},${PAD_T}`,
  ].join(" ");

  const cautionPolygon = [
    ...model.pts
      .filter((p) => p.rh <= 85)
      .map((p) => `${mapX(p.rh).toFixed(1)},${mapY(p.caution).toFixed(1)}`),
    ...[...model.pts]
      .filter((p) => p.rh <= 85)
      .reverse()
      .map((p) => `${mapX(p.rh).toFixed(1)},${mapY(p.safe).toFixed(1)}`),
  ].join(" ");

  const dangerPolygon = [
    ...model.pts.map((p) => `${mapX(p.rh).toFixed(1)},${mapY(p.caution).toFixed(1)}`),
    `${mapX(100).toFixed(1)},${PAD_T + PLOT_H}`,
    `${mapX(10).toFixed(1)},${PAD_T + PLOT_H}`,
  ].join(" ");

  const yStep = (model.maxT - model.minT) / 4;
  const yTicks = [0, 1, 2, 3, 4].map((i) => model.minT + i * yStep);
  const rh85X = mapX(85);
  const labelStyle = isRtl ? { fontFamily: "var(--font-sans)" } : undefined;
  const monoClass = "font-mono tabular-nums";

  const markerFill =
    model.tone === "nominal"
      ? "var(--metra-status-ok)"
      : model.tone === "warning"
        ? "var(--metra-status-warn)"
        : "var(--metra-status-danger)";

  const clampedLiveRh = Math.max(10, Math.min(100, model.liveRh));
  const liveX = mapX(clampedLiveRh);
  const liveY = mapY(model.liveSteel);
  const inspected = inspectIdx !== null ? model.pts[inspectIdx] : null;

  return (
    <div
      className="mt-4 metra-border rounded-[var(--radius-control)] border-border bg-surface-recessed p-3 flex flex-col gap-2.5"
      data-testid="dewpoint-envelope-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-ink">
          {renderBidiProse(
            isRtl
              ? "نمودار محدوده ایمنی نقطه شبنم (ISO 8502-4)"
              : "ISO 8502-4 Dew Point Safety Envelope",
            isRtl,
          )}
        </span>
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-ink-muted">
          <TechValue>{`T_air = ${airTempC} °C`}</TechValue>
          <span>·</span>
          <TechValue>{`ΔT = ${model.liveMarginFmt} °C`}</TechValue>
        </div>
      </div>

      <div className="w-full overflow-x-auto metra-scrollbar">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          data-testid="dewpoint-envelope-svg"
          aria-label={
            isRtl
              ? "نمودار محدوده ایمنی نقطه شبنم بر حسب رطوبت نسبی"
              : "ISO 8502-4 dew point safety envelope across relative humidity 10% to 100%"
          }
          className="mx-auto block h-auto w-full min-w-[320px] max-w-3xl"
        >
          <title>
            {isRtl
              ? `نمودار نقطه شبنم در دمای هوای ${airTempC} °C و حاشیه ΔT=${model.liveMarginFmt} °C`
              : `Dew point safety envelope at air temperature ${airTempC} °C (margin ΔT=${model.liveMarginFmt} °C)`}
          </title>

          <defs>
            <pattern
              id="metra-dp-hatch-danger"
              width="8"
              height="8"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="8"
                stroke="var(--metra-status-danger)"
                strokeWidth="1.2"
                strokeOpacity="0.28"
              />
            </pattern>
            <pattern
              id="metra-dp-hatch-rh"
              width="6"
              height="6"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(-45)"
            >
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="6"
                stroke="var(--metra-status-danger)"
                strokeWidth="1.2"
                strokeOpacity="0.32"
              />
            </pattern>
          </defs>

          <rect x="4" y="4" width={W - 8} height={H - 8} rx="8" className="metra-svg-frame" />

          {/* Safety Zones */}
          <polygon points={safePolygon} fill="var(--metra-status-ok)" fillOpacity="0.1" />
          <polygon points={cautionPolygon} fill="var(--metra-status-warn)" fillOpacity="0.18" />
          <polygon points={dangerPolygon} fill="url(#metra-dp-hatch-danger)" />
          <rect
            x={rh85X}
            y={PAD_T}
            width={PAD_L + PLOT_W - rh85X}
            height={PLOT_H}
            fill="url(#metra-dp-hatch-rh)"
          />

          {/* Grid lines */}
          {yTicks.map((val) => {
            const y = mapY(val);
            return (
              <g key={`ty-${val.toFixed(1)}`}>
                <line
                  x1={PAD_L}
                  y1={y}
                  x2={W - PAD_R}
                  y2={y}
                  stroke="var(--metra-border)"
                  strokeWidth="1"
                  strokeDasharray="3 4"
                />
                <text
                  x={PAD_L - 8}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="10"
                  fill="var(--metra-ink-muted)"
                  className={monoClass}
                >
                  {val.toFixed(0)}
                </text>
              </g>
            );
          })}

          {[10, 25, 40, 55, 70, 85, 100].map((rh) => (
            <text
              key={`trh-${rh}`}
              x={mapX(rh)}
              y={PAD_T + PLOT_H + 15}
              textAnchor="middle"
              fontSize="10"
              fill={rh === 85 ? "var(--metra-status-danger)" : "var(--metra-ink-muted)"}
              fontWeight={rh === 85 ? "700" : "400"}
              className={monoClass}
            >
              {`${rh}%`}
            </text>
          ))}

          {/* Axes */}
          <line
            x1={PAD_L}
            y1={PAD_T}
            x2={PAD_L}
            y2={PAD_T + PLOT_H}
            stroke="var(--metra-ink)"
            strokeWidth="var(--metra-border-width, 1.5)"
          />
          <line
            x1={PAD_L}
            y1={PAD_T + PLOT_H}
            x2={W - PAD_R}
            y2={PAD_T + PLOT_H}
            stroke="var(--metra-ink)"
            strokeWidth="var(--metra-border-width, 1.5)"
          />

          {/* RH = 85% vertical ceiling */}
          <line
            x1={rh85X}
            y1={PAD_T}
            x2={rh85X}
            y2={PAD_T + PLOT_H}
            stroke="var(--metra-status-danger)"
            strokeWidth="1.8"
            strokeDasharray="6 4"
          />

          {/* Curves */}
          <path
            d={linePath((p) => p.safe)}
            fill="none"
            stroke="var(--metra-status-ok)"
            strokeWidth="2.4"
          />
          <path
            d={linePath((p) => p.caution)}
            fill="none"
            stroke="var(--metra-status-warn)"
            strokeWidth="1.6"
            strokeDasharray="5 3"
          />
          <path
            d={linePath((p) => p.dp)}
            fill="none"
            stroke="var(--metra-status-danger)"
            strokeWidth="2"
          />

          {/* Sampled nodes along T_dew + 3 °C */}
          {model.pts.map((pt, idx) => (
            <circle
              key={`rh-${pt.rh}`}
              cx={mapX(pt.rh)}
              cy={mapY(pt.safe)}
              r={inspectIdx === idx ? 5.5 : 3}
              fill="var(--metra-status-ok)"
              stroke="var(--metra-surface)"
              strokeWidth="1.2"
            />
          ))}

          {/* Live operating marker */}
          <line
            x1={liveX}
            y1={liveY}
            x2={liveX}
            y2={PAD_T + PLOT_H}
            stroke={markerFill}
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />
          <line
            x1={PAD_L}
            y1={liveY}
            x2={liveX}
            y2={liveY}
            stroke={markerFill}
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />
          <circle
            cx={liveX}
            cy={liveY}
            r="7"
            fill={markerFill}
            stroke="var(--metra-surface)"
            strokeWidth="2.2"
            data-testid="dewpoint-live-marker"
          />

          {/* Zone Labels */}
          <text
            x={PAD_L + 12}
            y={PAD_T + 16}
            fontSize="10"
            fontWeight="700"
            fill="var(--metra-status-ok)"
            style={labelStyle}
          >
            {isRtl ? "محدوده ایمن (ΔT ≥ 3 °C)" : "SAFE (ΔT ≥ 3 °C, RH ≤ 85%)"}
          </text>
          <text
            x={W - PAD_R - 6}
            y={PAD_T + 16}
            textAnchor="end"
            fontSize="9.5"
            fontWeight="700"
            fill="var(--metra-status-danger)"
            className={monoClass}
          >
            RH &gt; 85%
          </text>

          {/* Axis Labels */}
          <text
            x={PAD_L + PLOT_W / 2}
            y={H - 12}
            textAnchor="middle"
            fontSize="11"
            fontWeight="600"
            fill="var(--metra-ink)"
            style={labelStyle}
          >
            {isRtl ? "رطوبت نسبی RH (%)" : "Relative Humidity RH (%)"}
          </text>
          <text
            x={16}
            y={PAD_T + PLOT_H / 2}
            textAnchor="middle"
            fontSize="11"
            fontWeight="600"
            fill="var(--metra-ink)"
            transform={`rotate(-90 16 ${PAD_T + PLOT_H / 2})`}
            style={labelStyle}
          >
            {isRtl ? "دما (°C)" : "Temperature (°C)"}
          </text>
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex flex-wrap items-center gap-3 text-ink-muted">
          <span className="inline-flex items-center gap-1">
            <span
              className="h-2 w-3.5 rounded-sm"
              style={{ backgroundColor: "var(--metra-status-ok)" }}
            />
            <span>{isRtl ? "حد ایمن (T_dew + 3 °C)" : "Safe (T_dew + 3 °C)"}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <span
              className="h-2 w-3.5 rounded-sm"
              style={{ backgroundColor: "var(--metra-status-warn)" }}
            />
            <span>{isRtl ? "احتیاط (2–3 °C)" : "Caution (2–3 °C)"}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <span
              className="h-2 w-3.5 rounded-sm"
              style={{ backgroundColor: "var(--metra-status-danger)" }}
            />
            <span>{isRtl ? "نقطه شبنم (T_dew)" : "Dew Point (T_dew)"}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {[20, 40, 60, 70, 80, 85, 90].map((rhVal) => {
            const idx = model.pts.findIndex((p) => p.rh === rhVal);
            if (idx < 0) return null;
            const active = inspectIdx === idx;
            return (
              <button
                key={`rh-btn-${rhVal}`}
                type="button"
                aria-pressed={active}
                onClick={() => setInspectIdx(active ? null : idx)}
                className={`metra-transition metra-control-border rounded px-1.5 py-0.5 text-[10px] cursor-pointer ${
                  active
                    ? "border-accent bg-accent text-accent-fg font-semibold"
                    : "border-border bg-surface text-ink-muted hover:text-ink"
                }`}
              >
                <TechValue>{`${rhVal}%`}</TechValue>
              </button>
            );
          })}
        </div>

        <div className="rounded bg-surface px-2.5 py-1 metra-border border-border">
          {inspected ? (
            <TechValue className="font-semibold text-ink">
              {`RH ${inspected.rh}% · T_dew ${inspected.dpFmt} °C · Min Steel ${inspected.safeFmt} °C`}
            </TechValue>
          ) : (
            <TechValue className="font-semibold text-ink">
              {`RH ${rhPct}% · T_steel ${steelTempC} °C · T_dew ${model.liveDpFmt} °C`}
            </TechValue>
          )}
        </div>
      </div>
    </div>
  );
}
