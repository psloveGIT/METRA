import { useI18n } from "@core/i18n/useI18n";
import { renderBidiProse, TechValue } from "@core/ui";
import {
  EngineeringDecimal,
  formatEngineering,
  normalizeNumericInput,
  tryDec,
} from "@metra/engineering-core";
import { calculateDarcyWeisbach } from "@metra/engineering-core/mechanical";
import { useMemo, useState } from "react";

export interface HydraulicsCurveSvgProps {
  readonly flowM3PerH: string;
  readonly idMm: string;
  readonly lengthM: string;
  readonly roughnessMm: string;
  readonly densityKgM3: string;
  readonly viscosityCp: string;
  readonly minorLossK: string;
}

const MULTIPLIERS = ["0.25", "0.45", "0.65", "0.85", "1", "1.25", "1.5", "1.75", "2"] as const;

const W = 640;
const H = 290;
const PAD_L = 70;
const PAD_R = 58;
const PAD_T = 34;
const PAD_B = 46;
const PLOT_W = W - PAD_L - PAD_R;
const PLOT_H = H - PAD_T - PAD_B;

export function HydraulicsCurveSvg({
  flowM3PerH,
  idMm,
  lengthM,
  roughnessMm,
  densityKgM3,
  viscosityCp,
  minorLossK,
}: HydraulicsCurveSvgProps) {
  const { isRtl } = useI18n();
  const [activeIdx, setActiveIdx] = useState<number>(4);

  const data = useMemo(() => {
    const baseQ = tryDec(normalizeNumericInput(flowM3PerH));
    if (!baseQ || baseQ.lte(0)) return null;

    const pts: Array<{
      readonly mult: string;
      readonly q: number;
      readonly qFmt: string;
      readonly dp: number;
      readonly dpFmt: string;
      readonly v: number;
      readonly vFmt: string;
      readonly reFmt: string;
      readonly isActiveOp: boolean;
    }> = [];

    for (const mult of MULTIPLIERS) {
      const qDec = baseQ.times(mult);
      const qStr = formatEngineering(qDec, { sigFigs: 6, trimTrailingZeros: true });
      const res = calculateDarcyWeisbach({
        flowM3PerH: qStr,
        idMm,
        lengthM,
        roughnessMm,
        densityKgM3,
        dynamicViscosityCp: viscosityCp,
        minorLossK: minorLossK.trim() === "" ? "0" : minorLossK,
      });
      if (!res.ok) return null;
      pts.push({
        mult,
        q: qDec.toNumber(),
        qFmt: formatEngineering(qDec, { decimalPlaces: 1, trimTrailingZeros: true }),
        dp: res.pressureDropBar.toNumber(),
        dpFmt: res.pressureDropBarFormatted,
        v: res.velocityMs.toNumber(),
        vFmt: res.velocityFormatted,
        reFmt: res.reynoldsFormatted,
        isActiveOp: mult === "1",
      });
    }

    const maxQ = pts.at(-1)?.q ?? 1;
    const maxDp = Math.max(...pts.map((p) => p.dp), 0.01) * 1.15;
    const maxV = Math.max(...pts.map((p) => p.v), 3.4) * 1.12;
    return { pts, maxQ, maxDp, maxV };
  }, [flowM3PerH, idMm, lengthM, roughnessMm, densityKgM3, viscosityCp, minorLossK]);

  if (!data || data.pts.length === 0) return null;

  const mapX = (q: number) => PAD_L + (q / data.maxQ) * PLOT_W;
  const mapDpY = (dp: number) => PAD_T + PLOT_H - (dp / data.maxDp) * PLOT_H;
  const mapVY = (v: number) => PAD_T + PLOT_H - (v / data.maxV) * PLOT_H;

  const dpPath = data.pts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${mapX(p.q).toFixed(1)} ${mapDpY(p.dp).toFixed(1)}`)
    .join(" ");
  const vPath = data.pts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${mapX(p.q).toFixed(1)} ${mapVY(p.v).toFixed(1)}`)
    .join(" ");

  const safeIdx = Math.max(0, Math.min(data.pts.length - 1, activeIdx));
  const selected = data.pts[safeIdx] ?? data.pts[4] ?? data.pts[0];
  if (!selected) return null;

  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const v3Y = mapVY(3);
  const labelStyle = isRtl ? { fontFamily: "var(--font-sans)" } : undefined;
  const monoClass = "font-mono tabular-nums";

  return (
    <div
      className="mt-4 metra-border rounded-[var(--radius-control)] border-border bg-surface-recessed p-3 flex flex-col gap-2.5"
      data-testid="hydraulics-curve-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-ink">
          {renderBidiProse(
            isRtl
              ? "منحنی افت فشار (ΔP) و سرعت سیال (v) نسبت به دبی"
              : "Pressure Drop (ΔP) & Velocity (v) vs. Flow Rate",
            isRtl,
          )}
        </span>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-ink-muted">
          <span className="inline-flex items-center gap-1">
            <span
              className="h-2 w-4 rounded-sm"
              style={{ backgroundColor: "var(--metra-accent)" }}
            />
            <TechValue>ΔP (bar)</TechValue>
          </span>
          <span className="inline-flex items-center gap-1">
            <span
              className="h-2 w-4 rounded-sm"
              style={{ backgroundColor: "var(--metra-accent-secondary)" }}
            />
            <TechValue>v (m/s)</TechValue>
          </span>
        </div>
      </div>

      <div className="w-full overflow-x-auto metra-scrollbar">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          data-testid="hydraulics-curve-svg"
          aria-label={
            isRtl
              ? "نمودار افت فشار و سرعت سیال در بازه ۰.۲۵ تا ۲ برابر دبی"
              : "Darcy-Weisbach pressure drop and fluid velocity curve from 0.25x to 2.0x flow"
          }
          className="mx-auto block h-auto w-full min-w-[320px] max-w-3xl"
        >
          <title>
            {isRtl
              ? `نمودار ΔP و سرعت برای دبی مبنا ${flowM3PerH} m³/h`
              : `Pressure drop and velocity curve for nominal flow ${flowM3PerH} m³/h`}
          </title>

          <rect x="4" y="4" width={W - 8} height={H - 8} rx="8" className="metra-svg-frame" />

          {/* Grid & Left/Right Axes Ticks */}
          {ticks.map((f) => {
            const y = PAD_T + PLOT_H - f * PLOT_H;
            const dpVal = data.maxDp * f;
            const vVal = data.maxV * f;
            return (
              <g key={`t-${f}`}>
                <line
                  x1={PAD_L}
                  y1={y}
                  x2={W - PAD_R}
                  y2={y}
                  stroke="var(--metra-border)"
                  strokeWidth="1"
                  strokeDasharray={f === 0 ? undefined : "3 4"}
                />
                <text
                  x={PAD_L - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="var(--metra-accent)"
                  className={monoClass}
                >
                  {dpVal >= 10 ? dpVal.toFixed(1) : dpVal.toFixed(2)}
                </text>
                <text
                  x={W - PAD_R + 8}
                  y={y + 4}
                  textAnchor="start"
                  fontSize="11"
                  fill="var(--metra-accent-secondary)"
                  className={monoClass}
                >
                  {vVal.toFixed(1)}
                </text>
              </g>
            );
          })}

          {ticks.map((f) => {
            const qVal = data.maxQ * f;
            const x = mapX(qVal);
            return (
              <text
                key={`xq-${f}`}
                x={x}
                y={PAD_T + PLOT_H + 15}
                textAnchor="middle"
                fontSize="10"
                fill="var(--metra-ink-muted)"
                className={monoClass}
              >
                {qVal >= 100 ? qVal.toFixed(0) : qVal.toFixed(1)}
              </text>
            );
          })}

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
            x1={W - PAD_R}
            y1={PAD_T}
            x2={W - PAD_R}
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

          {/* v = 3.0 m/s erosion/noise advisory line */}
          {v3Y >= PAD_T &&
            v3Y <= PAD_T + PLOT_H &&
            (() => {
              const badgeY = Math.max(PAD_T + 18, v3Y - 6);
              return (
                <>
                  <line
                    x1={PAD_L}
                    y1={v3Y}
                    x2={W - PAD_R}
                    y2={v3Y}
                    stroke="var(--metra-status-warn)"
                    strokeWidth="1.6"
                    strokeDasharray="6 4"
                  />
                  <rect
                    x={W - PAD_R - 110}
                    y={badgeY - 12}
                    width="104"
                    height="16"
                    rx="3"
                    fill="var(--metra-surface-solid)"
                    stroke="var(--metra-status-warn)"
                    strokeWidth="1"
                  />
                  <text
                    x={W - PAD_R - 58}
                    y={badgeY - 1}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="600"
                    fill="var(--metra-status-warn)"
                    className={monoClass}
                  >
                    v = 3.0 m/s max
                  </text>
                </>
              );
            })()}

          {/* Active point vertical guide */}
          <line
            x1={mapX(selected.q)}
            y1={PAD_T}
            x2={mapX(selected.q)}
            y2={PAD_T + PLOT_H}
            stroke="var(--metra-ink-subtle)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />

          {/* Dual Curves */}
          <path d={dpPath} fill="none" stroke="var(--metra-accent)" strokeWidth="2.5" />
          <path d={vPath} fill="none" stroke="var(--metra-accent-secondary)" strokeWidth="2.2" />

          {/* Sampled Points */}
          {data.pts.map((pt, idx) => {
            const cx = mapX(pt.q);
            const isSel = idx === safeIdx;
            const r = isSel ? 6.5 : pt.isActiveOp ? 5.2 : 3.6;
            return (
              <g key={pt.mult}>
                <circle
                  cx={cx}
                  cy={mapDpY(pt.dp)}
                  r={r}
                  fill="var(--metra-accent)"
                  stroke="var(--metra-surface)"
                  strokeWidth="1.5"
                />
                <circle
                  cx={cx}
                  cy={mapVY(pt.v)}
                  r={Math.max(3, r - 0.8)}
                  fill="var(--metra-accent-secondary)"
                  stroke="var(--metra-surface)"
                  strokeWidth="1.5"
                />
              </g>
            );
          })}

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
            {isRtl ? "دبی حجمی Q (m³/h)" : "Flow Rate Q (m³/h)"}
          </text>
          <text
            x={PAD_L}
            y={20}
            textAnchor="start"
            fontSize="11"
            fontWeight="600"
            fill="var(--metra-accent)"
            className={monoClass}
          >
            ΔP (bar)
          </text>
          <text
            x={W - PAD_R}
            y={20}
            textAnchor="end"
            fontSize="11"
            fontWeight="600"
            fill="var(--metra-accent-secondary)"
            className={monoClass}
          >
            v (m/s)
          </text>
        </svg>
      </div>

      {/* Selected Sample Readout */}
      <div className="flex flex-col gap-2 text-[11px]">
        <div
          data-testid="hydraulics-mult-grid"
          className="grid w-full grid-cols-3 gap-1.5 sm:grid-cols-9"
        >
          {data.pts.map((pt, idx) => (
            <button
              key={pt.mult}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`metra-transition metra-control-border rounded px-1.5 py-1 text-[11px] text-center cursor-pointer ${
                idx === safeIdx
                  ? "border-accent bg-accent text-accent-fg font-semibold"
                  : "border-border bg-surface text-ink-muted hover:text-ink"
              }`}
            >
              <TechValue>{`${new EngineeringDecimal(pt.mult).toString()}×`}</TechValue>
            </button>
          ))}
        </div>
        <div className="grid w-full grid-cols-2 gap-x-3 gap-y-1 rounded bg-surface px-2.5 py-2 sm:grid-cols-4 metra-border border-border">
          <TechValue className="font-semibold text-ink">{`Q = ${selected.qFmt} m³/h`}</TechValue>
          <TechValue className="font-semibold text-accent">{`ΔP = ${selected.dpFmt} bar`}</TechValue>
          <TechValue className="font-semibold text-ink">{`v = ${selected.vFmt} m/s`}</TechValue>
          <TechValue className="text-ink-muted">{`Re = ${selected.reFmt}`}</TechValue>
        </div>
      </div>
    </div>
  );
}
