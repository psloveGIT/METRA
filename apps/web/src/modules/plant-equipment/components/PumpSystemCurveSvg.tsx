import { useI18n } from "@core/i18n/useI18n";
import { renderBidiProse, TechValue } from "@core/ui";
import {
  EngineeringDecimal,
  formatEngineering,
  normalizeNumericInput,
  tryDec,
} from "@metra/engineering-core";
import { useMemo, useState } from "react";

export interface PumpSystemCurveSvgProps {
  readonly q1: string;
  readonly h1: string;
  readonly n1: string;
  readonly n2: string;
  readonly d1?: string;
  readonly d2?: string;
  readonly systemStaticHeadM?: string;
}

type InspectId = "base" | "affinity" | "op";

interface CurvePoint {
  readonly q: number;
  readonly h: number;
}

const W = 640;
const H = 280;
const PAD_L = 58;
const PAD_R = 26;
const PAD_T = 26;
const PAD_B = 46;
const PLOT_W = W - PAD_L - PAD_R;
const PLOT_H = H - PAD_T - PAD_B;

export function PumpSystemCurveSvg({
  q1,
  h1,
  n1,
  n2,
  d1,
  d2,
  systemStaticHeadM,
}: PumpSystemCurveSvgProps) {
  const { isRtl } = useI18n();
  const [selectedId, setSelectedId] = useState<InspectId>("op");

  const model = useMemo(() => {
    const q1d = tryDec(normalizeNumericInput(q1));
    const h1d = tryDec(normalizeNumericInput(h1));
    const n1d = tryDec(normalizeNumericInput(n1));
    const n2d = tryDec(normalizeNumericInput(n2));
    if (!q1d || !h1d || !n1d || !n2d || q1d.lte(0) || h1d.lte(0) || n1d.lte(0) || n2d.lte(0)) {
      return null;
    }

    const rawHst = normalizeNumericInput(systemStaticHeadM ?? "");
    let hSt = h1d.times("0.4");
    let usedDefaultHst = true;
    if (rawHst !== "") {
      const parsed = tryDec(rawHst);
      if (!parsed || parsed.lt(0) || parsed.gte(h1d)) {
        return null;
      }
      hSt = parsed;
      usedDefaultHst = false;
    }

    const d1d = d1 ? tryDec(normalizeNumericInput(d1)) : null;
    const d2d = d2 ? tryDec(normalizeNumericInput(d2)) : null;
    const diamRatio =
      d1d && d2d && d1d.gt(0) && d2d.gt(0) ? d2d.div(d1d) : new EngineeringDecimal(1);
    const ratio = n2d.div(n1d).times(diamRatio);
    const ratioSq = ratio.pow(2);

    const hShutoff1 = h1d.times("1.25");
    const a = hShutoff1.minus(h1d).div(q1d.pow(2));
    const k = h1d.minus(hSt).div(q1d.pow(2));
    const hShutoff2 = hShutoff1.times(ratioSq);

    const q2Aff = q1d.times(ratio);
    const h2Aff = h1d.times(ratioSq);

    const qMax1 = hShutoff1.div(a).sqrt();
    const qMax2 = hShutoff2.div(a).sqrt();

    const isDeadhead = hShutoff2.lte(hSt);
    const qOp = isDeadhead ? new EngineeringDecimal(0) : hShutoff2.minus(hSt).div(a.plus(k)).sqrt();
    const hOp = isDeadhead ? hSt : hSt.plus(k.times(qOp.pow(2)));

    const maxQ = EngineeringDecimal.max(q1d, q2Aff, qOp, qMax1, qMax2).times("1.08");
    const maxH = EngineeringDecimal.max(hShutoff1, hShutoff2, h1d, h2Aff, hOp).times("1.12");

    const samples = 24;
    const basePts: CurvePoint[] = [];
    const shiftPts: CurvePoint[] = [];
    const sysPts: CurvePoint[] = [];

    for (let i = 0; i <= samples; i++) {
      const frac = new EngineeringDecimal(i).div(samples);
      const qVal = maxQ.times(frac);
      const hBase = hShutoff1.minus(a.times(qVal.pow(2)));
      if (hBase.gte(0)) {
        basePts.push({ q: qVal.toNumber(), h: hBase.toNumber() });
      }
      const hShift = hShutoff2.minus(a.times(qVal.pow(2)));
      if (hShift.gte(0)) {
        shiftPts.push({ q: qVal.toNumber(), h: hShift.toNumber() });
      }
      const hSys = hSt.plus(k.times(qVal.pow(2)));
      if (hSys.lte(maxH.times("1.02"))) {
        sysPts.push({ q: qVal.toNumber(), h: hSys.toNumber() });
      }
    }

    return {
      maxQ: maxQ.toNumber(),
      maxH: maxH.toNumber(),
      hSt: hSt.toNumber(),
      hStFormatted: formatEngineering(hSt, { decimalPlaces: 1, trimTrailingZeros: true }),
      usedDefaultHst,
      isDeadhead,
      ratioFormatted: formatEngineering(ratio, { decimalPlaces: 3, trimTrailingZeros: true }),
      basePts,
      shiftPts,
      sysPts,
      base: {
        q: q1d.toNumber(),
        h: h1d.toNumber(),
        qFmt: formatEngineering(q1d, { decimalPlaces: 1, trimTrailingZeros: true }),
        hFmt: formatEngineering(h1d, { decimalPlaces: 1, trimTrailingZeros: true }),
      },
      aff: {
        q: q2Aff.toNumber(),
        h: h2Aff.toNumber(),
        qFmt: formatEngineering(q2Aff, { decimalPlaces: 1, trimTrailingZeros: true }),
        hFmt: formatEngineering(h2Aff, { decimalPlaces: 1, trimTrailingZeros: true }),
      },
      op: {
        q: qOp.toNumber(),
        h: hOp.toNumber(),
        qFmt: formatEngineering(qOp, { decimalPlaces: 1, trimTrailingZeros: true }),
        hFmt: formatEngineering(hOp, { decimalPlaces: 1, trimTrailingZeros: true }),
      },
      hShutoff1Fmt: formatEngineering(hShutoff1, { decimalPlaces: 1, trimTrailingZeros: true }),
      hShutoff2Fmt: formatEngineering(hShutoff2, { decimalPlaces: 1, trimTrailingZeros: true }),
    };
  }, [q1, h1, n1, n2, d1, d2, systemStaticHeadM]);

  if (!model) return null;

  const mapX = (q: number) => PAD_L + (q / model.maxQ) * PLOT_W;
  const mapY = (h: number) => PAD_T + PLOT_H - (h / model.maxH) * PLOT_H;
  const toPath = (pts: readonly CurvePoint[]) =>
    pts
      .map((p, i) => `${i === 0 ? "M" : "L"} ${mapX(p.q).toFixed(1)} ${mapY(p.h).toFixed(1)}`)
      .join(" ");

  const xTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => model.maxQ * f);
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => model.maxH * f);

  const labelStyle = isRtl ? { fontFamily: "var(--font-sans)" } : undefined;
  const monoClass = "font-mono tabular-nums";

  const activePoint =
    selectedId === "base"
      ? {
          title: isRtl ? "نقطه کار مبنا (N₁)" : "Base Duty Point (N₁)",
          q: model.base.qFmt,
          h: model.base.hFmt,
          color: "var(--metra-accent)",
        }
      : selectedId === "affinity"
        ? {
            title: isRtl ? "نقطه متناظر تشابه (N₂)" : "Affinity-Shifted Point (N₂)",
            q: model.aff.qFmt,
            h: model.aff.hFmt,
            color: "var(--metra-accent-secondary)",
          }
        : {
            title: isRtl ? "نقطه تلاقی سیستم در N₂" : "System Intersection (N₂)",
            q: model.op.qFmt,
            h: model.op.hFmt,
            color: "var(--metra-status-warn)",
          };

  return (
    <div
      className="metra-border rounded-[var(--radius-control)] border-border bg-surface-recessed p-3 flex flex-col gap-2.5"
      data-testid="pump-system-curve-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-ink">
          {renderBidiProse(
            isRtl ? "منحنی مشخصه پمپ (H–Q) و مقاومت سیستم" : "Pump H–Q Curve vs. System Resistance",
            isRtl,
          )}
        </span>
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-ink-muted">
          <TechValue>
            <span>
              H<sub>st</sub>
              {` = ${model.hStFormatted} m${model.usedDefaultHst ? " (0.40×H₁)" : ""}`}
            </span>
          </TechValue>
          <span>·</span>
          <TechValue>{`r = ${model.ratioFormatted}`}</TechValue>
        </div>
      </div>

      <div className="w-full overflow-x-auto metra-scrollbar">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          data-testid="pump-system-curve-svg"
          aria-label={
            isRtl
              ? "نمودار منحنی پمپ H–Q در برابر منحنی مقاومت سیستم"
              : "Pump H-Q curve versus system resistance curve"
          }
          className="mx-auto block h-auto w-full min-w-[320px] max-w-3xl"
        >
          <title>
            {isRtl
              ? `منحنی H–Q پمپ در سرعت N₁=${n1} و N₂=${n2} rpm به همراه منحنی سیستم`
              : `Pump H-Q curves at N1=${n1} and N2=${n2} rpm with system resistance curve`}
          </title>

          <rect x="4" y="4" width={W - 8} height={H - 8} rx="8" className="metra-svg-frame" />

          {/* Grid lines */}
          {yTicks.map((val) => {
            const y = mapY(val);
            return (
              <g key={`y-${val.toFixed(2)}`}>
                <line
                  x1={PAD_L}
                  y1={y}
                  x2={W - PAD_R}
                  y2={y}
                  stroke="var(--metra-border)"
                  strokeWidth="1"
                  strokeDasharray={val === 0 ? undefined : "3 4"}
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
          {xTicks.map((val) => {
            const x = mapX(val);
            return (
              <g key={`x-${val.toFixed(2)}`}>
                <line
                  x1={x}
                  y1={PAD_T}
                  x2={x}
                  y2={PAD_T + PLOT_H}
                  stroke="var(--metra-border)"
                  strokeWidth="1"
                  strokeDasharray={val === 0 ? undefined : "3 4"}
                />
                <text
                  x={x}
                  y={PAD_T + PLOT_H + 15}
                  textAnchor="middle"
                  fontSize="10"
                  fill="var(--metra-ink-muted)"
                  className={monoClass}
                >
                  {val.toFixed(0)}
                </text>
              </g>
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
            x1={PAD_L}
            y1={PAD_T + PLOT_H}
            x2={W - PAD_R}
            y2={PAD_T + PLOT_H}
            stroke="var(--metra-ink)"
            strokeWidth="var(--metra-border-width, 1.5)"
          />

          {/* Static Head reference line */}
          <line
            x1={PAD_L}
            y1={mapY(model.hSt)}
            x2={W - PAD_R}
            y2={mapY(model.hSt)}
            stroke="var(--metra-ink-subtle)"
            strokeWidth="1.2"
            strokeDasharray="6 4"
          />
          <text
            x={W - PAD_R - 4}
            y={mapY(model.hSt) - 4}
            textAnchor="end"
            fontSize="9.5"
            fill="var(--metra-ink-subtle)"
            className={monoClass}
          >
            H
            <tspan dy="2" fontSize="7">
              st
            </tspan>
            <tspan dy="-2">{` ${model.hStFormatted} m`}</tspan>
          </text>

          {/* Curves */}
          <path
            d={toPath(model.basePts)}
            fill="none"
            stroke="var(--metra-accent)"
            strokeWidth="2.5"
          />
          <path
            d={toPath(model.shiftPts)}
            fill="none"
            stroke="var(--metra-accent-secondary)"
            strokeWidth="2.5"
          />
          <path
            d={toPath(model.sysPts)}
            fill="none"
            stroke="var(--metra-status-warn)"
            strokeWidth="2.2"
            strokeDasharray="6 4"
          />

          {/* Dashed projection guides for Base & Op */}
          <line
            x1={mapX(model.base.q)}
            y1={mapY(model.base.h)}
            x2={mapX(model.base.q)}
            y2={PAD_T + PLOT_H}
            stroke="var(--metra-accent)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <line
            x1={PAD_L}
            y1={mapY(model.base.h)}
            x2={mapX(model.base.q)}
            y2={mapY(model.base.h)}
            stroke="var(--metra-accent)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          {!model.isDeadhead && (
            <>
              <line
                x1={mapX(model.op.q)}
                y1={mapY(model.op.h)}
                x2={mapX(model.op.q)}
                y2={PAD_T + PLOT_H}
                stroke="var(--metra-status-warn)"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <line
                x1={PAD_L}
                y1={mapY(model.op.h)}
                x2={mapX(model.op.q)}
                y2={mapY(model.op.h)}
                stroke="var(--metra-status-warn)"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
            </>
          )}

          {/* Point Markers */}
          <g>
            <circle
              cx={mapX(model.base.q)}
              cy={mapY(model.base.h)}
              r={selectedId === "base" ? 7 : 5}
              fill="var(--metra-accent)"
              stroke="var(--metra-surface)"
              strokeWidth="2"
            />
          </g>

          <g>
            <circle
              cx={mapX(model.aff.q)}
              cy={mapY(model.aff.h)}
              r={selectedId === "affinity" ? 7 : 5}
              fill="var(--metra-accent-secondary)"
              stroke="var(--metra-surface)"
              strokeWidth="2"
            />
          </g>

          <g>
            <circle
              cx={mapX(model.op.q)}
              cy={mapY(model.op.h)}
              r={selectedId === "op" ? 7.5 : 5.5}
              fill="var(--metra-status-warn)"
              stroke="var(--metra-surface)"
              strokeWidth="2"
            />
          </g>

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
            x={18}
            y={PAD_T + PLOT_H / 2}
            textAnchor="middle"
            fontSize="11"
            fontWeight="600"
            fill="var(--metra-ink)"
            transform={`rotate(-90 18 ${PAD_T + PLOT_H / 2})`}
            style={labelStyle}
          >
            {isRtl ? "هد کل H (m)" : "Total Head H (m)"}
          </text>
        </svg>
      </div>

      {/* Interactive Legend / Readout Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              {
                id: "base" as const,
                label: isRtl ? "مبنا (N₁)" : "Base (N₁)",
                dot: "var(--metra-accent)",
              },
              {
                id: "affinity" as const,
                label: isRtl ? "تشابه (N₂)" : "Affinity (N₂)",
                dot: "var(--metra-accent-secondary)",
              },
              {
                id: "op" as const,
                label: isRtl ? "تلاقی سیستم" : "System Op.",
                dot: "var(--metra-status-warn)",
              },
            ] as const
          ).map((item) => {
            const active = selectedId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedId(item.id)}
                className={`metra-transition metra-control-border inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-2 py-1 cursor-pointer ${
                  active
                    ? "border-accent bg-surface text-ink font-semibold"
                    : "border-border bg-transparent text-ink-muted hover:text-ink"
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.dot }}
                  aria-hidden="true"
                />
                <span>{renderBidiProse(item.label, isRtl)}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded bg-surface px-2.5 py-1 metra-border border-border">
          <span className="font-medium text-ink-muted">
            {renderBidiProse(activePoint.title, isRtl)}:
          </span>
          <TechValue className="font-bold text-ink">
            {`Q = ${activePoint.q} m³/h · H = ${activePoint.h} m`}
          </TechValue>
        </div>
      </div>

      {model.isDeadhead && (
        <p className="text-[11px] font-medium text-status-danger">
          {renderBidiProse(
            isRtl
              ? "هشدار هد مرده (Deadhead): در سرعت جدید N₂، هد شات‌آف کمتر از هد استاتیک سیستم (Hst) است و دبی برقرار نمی‌شود."
              : "Deadhead warning: Shutoff head at N₂ falls below system static head Hst — zero forward flow.",
            isRtl,
          )}
        </p>
      )}
    </div>
  );
}
