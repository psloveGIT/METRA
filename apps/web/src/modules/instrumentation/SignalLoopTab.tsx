import { useI18n } from "@core/i18n/useI18n";
import {
  MicroLedStatus,
  type MicroLedTone,
  ReadoutDisplay,
  renderBidiProse,
  SegmentedControl,
  StandardBadge,
  SurfaceCard,
  TechValue,
  UnitInput,
} from "@core/ui";
import { SaveToProjectButton } from "@core/workbench";
import { dec, formatEngineering, tryDec } from "@metra/engineering-core";
import {
  ANALOG_SIGNAL_RANGES,
  type AnalogSignalType,
  calculateLoopLoadBudget,
  evaluateNamurNe43,
  IEC_60381_STANDARD_REF,
  NAMUR_NE43_STANDARD_REF,
  type NamurStatus,
  type SignalScalingMode,
  scaleProcessToSignal,
  scaleSignalToProcess,
} from "@metra/engineering-core/instrumentation";
import { useMemo } from "react";
import { LoopWiringSvg } from "./components/LoopWiringSvg";
import { INSTRUMENTATION_COPY } from "./copy";

export interface SignalFormState {
  readonly signalType: AnalogSignalType;
  readonly mode: SignalScalingMode;
  readonly direction: "sig2pv" | "pv2sig";
  readonly lrv: string;
  readonly urv: string;
  readonly signalValue: string;
  readonly processValue: string;
  readonly supplyV: string;
  readonly minTxV: string;
  readonly cableOhm: string;
  readonly loadOhm: string;
}

export interface SignalLoopTabProps {
  readonly form: SignalFormState;
  readonly onChange: (patch: Partial<SignalFormState>) => void;
}

function namurTone(status: NamurStatus): MicroLedTone {
  if (status === "normal") return "nominal";
  if (status === "low-warning" || status === "high-warning") return "warning";
  return "limit";
}

export function SignalLoopTab({ form, onChange }: SignalLoopTabProps) {
  const { t, isRtl } = useI18n();
  const copy = INSTRUMENTATION_COPY.signal;
  const errs = INSTRUMENTATION_COPY.errors;

  const activeRange =
    ANALOG_SIGNAL_RANGES.find((r) => r.id === form.signalType) ?? ANALOG_SIGNAL_RANGES[0];

  const scaling = useMemo(() => {
    const primaryRaw = form.direction === "sig2pv" ? form.signalValue : form.processValue;
    if (primaryRaw.trim() === "" || form.lrv.trim() === "" || form.urv.trim() === "") {
      return { idle: true as const };
    }
    const res =
      form.direction === "sig2pv"
        ? scaleSignalToProcess({
            signalType: form.signalType,
            signalValue: form.signalValue,
            lrv: form.lrv,
            urv: form.urv,
            mode: form.mode,
          })
        : scaleProcessToSignal({
            signalType: form.signalType,
            processValue: form.processValue,
            lrv: form.lrv,
            urv: form.urv,
            mode: form.mode,
          });
    return { idle: false as const, res };
  }, [form]);

  const budget = useMemo(() => {
    if (form.supplyV.trim() === "" || form.minTxV.trim() === "") {
      return { idle: true as const };
    }
    const res = calculateLoopLoadBudget({
      supplyV: form.supplyV,
      minTxV: form.minTxV,
      cableResistanceOhm: form.cableOhm,
      loadResistanceOhm: form.loadOhm,
    });
    return { idle: false as const, res };
  }, [form.supplyV, form.minTxV, form.cableOhm, form.loadOhm]);

  const directNamurStatus: NamurStatus | null = useMemo(() => {
    if (!scaling.idle && scaling.res.ok && scaling.res.namurStatus) {
      return scaling.res.namurStatus;
    }
    if (form.signalType === "4-20mA" && form.direction === "sig2pv") {
      const parsed = tryDec(form.signalValue);
      if (parsed) return evaluateNamurNe43(parsed);
    }
    return null;
  }, [scaling, form.signalType, form.direction, form.signalValue]);

  const signalRangeState: "under" | "over" | "in-range" | null = useMemo(() => {
    if (scaling.idle) return null;
    if (scaling.res.ok) {
      if (scaling.res.pctSignal.lt(0)) return "under";
      if (scaling.res.pctSignal.gt(100)) return "over";
      return "in-range";
    }
    if (form.direction === "sig2pv" && activeRange) {
      const parsed = tryDec(form.signalValue);
      if (!parsed) return null;
      if (parsed.lt(activeRange.min)) return "under";
      if (parsed.gt(activeRange.max)) return "over";
      return "in-range";
    }
    return null;
  }, [scaling, form.direction, form.signalValue, activeRange]);

  const handleSignalTypeChange = (nextType: AnalogSignalType) => {
    if (nextType === form.signalType) return;
    if (form.direction !== "sig2pv" || form.signalValue.trim() === "") {
      onChange({ signalType: nextType });
      return;
    }
    const oldRange = ANALOG_SIGNAL_RANGES.find((r) => r.id === form.signalType);
    const newRange = ANALOG_SIGNAL_RANGES.find((r) => r.id === nextType);
    if (!oldRange || !newRange) {
      onChange({ signalType: nextType });
      return;
    }
    const newMin = dec(newRange.min);
    const newSpan = dec(newRange.max).minus(newMin);
    const parsed = tryDec(form.signalValue);
    let nextFrac = dec("0.5");
    if (parsed) {
      const oldMin = dec(oldRange.min);
      const oldSpan = dec(oldRange.max).minus(oldMin);
      const frac = parsed.minus(oldMin).div(oldSpan);
      if (frac.gte(0) && frac.lte(1)) {
        nextFrac = frac;
      }
    }
    const mapped = newMin.plus(nextFrac.times(newSpan));
    onChange({
      signalType: nextType,
      signalValue: formatEngineering(mapped, { decimalPlaces: 3, trimTrailingZeros: true }),
    });
  };

  const scalingErrorMsg =
    !scaling.idle && !scaling.res.ok
      ? scaling.res.error === "zero-span"
        ? t(errs.zeroSpan)
        : scaling.res.error === "negative-sqrt"
          ? t(errs.negativeSqrt)
          : t(errs.invalidNumber)
      : undefined;
  const scalingErrorField = !scaling.idle && !scaling.res.ok ? scaling.res.field : undefined;

  const budgetErrorMsg =
    !budget.idle && !budget.res.ok
      ? budget.res.error === "insufficient-supply"
        ? t(errs.insufficientSupply)
        : budget.res.error === "supply-must-be-positive"
          ? t(errs.supplyMustBePositive)
          : budget.res.error === "must-be-non-negative"
            ? t(errs.mustBeNonNegative)
            : t(errs.invalidNumber)
      : undefined;
  const budgetErrorField = !budget.idle && !budget.res.ok ? budget.res.field : undefined;

  return (
    <div className="flex flex-col gap-5">
      <SurfaceCard
        code="4–20 mA"
        title={t(copy.title)}
        subtitle={t(copy.subtitle)}
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <StandardBadge refData={IEC_60381_STANDARD_REF} />
            <StandardBadge refData={NAMUR_NE43_STANDARD_REF} />
            <SaveToProjectButton
              dataTestId="save-calc-signal"
              disabled={scaling.idle || !scaling.res.ok}
              buildPayload={() => {
                if (scaling.idle || !scaling.res.ok) return null;
                return {
                  moduleId: "instrumentation",
                  toolTitle: {
                    fa: `مقیاس‌بندی سیگنال ${activeRange?.label ?? form.signalType}`,
                    en: `Signal Loop Scaling (${activeRange?.label ?? form.signalType})`,
                  },
                  route: `/instrumentation?tab=signal`,
                  standardRefs: [IEC_60381_STANDARD_REF, NAMUR_NE43_STANDARD_REF],
                  inputs: [
                    {
                      label: { fa: "بازه (LRV–URV)", en: "Range (LRV–URV)" },
                      value: `${form.lrv} to ${form.urv}`,
                      isCode: true,
                    },
                    {
                      label: { fa: "حالت", en: "Mode" },
                      value: form.mode,
                      isCode: true,
                    },
                  ],
                  outputs: [
                    {
                      label: { fa: "مقدار فرآیند (PV)", en: "Process Value (PV)" },
                      value: scaling.res.processFormatted,
                      highlight: true,
                      isCode: true,
                    },
                    {
                      label: { fa: "سیگنال", en: "Signal" },
                      value: scaling.res.signalFormatted,
                      unit: activeRange?.unit ?? "mA",
                      highlight: true,
                      isCode: true,
                    },
                    {
                      label: { fa: "درصد بازه", en: "% Span" },
                      value: scaling.res.pctSpanFormatted,
                      unit: "%",
                      isCode: true,
                    },
                  ],
                  verdict: directNamurStatus
                    ? {
                        status: namurTone(directNamurStatus),
                        label: copy.namurBands[directNamurStatus],
                      }
                    : undefined,
                };
              }}
            />
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-ink-muted">{t(copy.signalType)}</span>
            <SegmentedControl
              ariaLabel={t(copy.signalType)}
              size="sm"
              gridClassName="grid-cols-2 sm:grid-cols-4"
              value={form.signalType}
              onChange={handleSignalTypeChange}
              options={ANALOG_SIGNAL_RANGES.map((r) => ({
                value: r.id,
                label: r.label,
              }))}
              dataTestId="inst-signal-type"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-ink-muted">{t(copy.scalingMode)}</span>
            <SegmentedControl
              ariaLabel={t(copy.scalingMode)}
              size="sm"
              fullWidth
              value={form.mode}
              onChange={(v) => onChange({ mode: v })}
              options={[
                { value: "linear", label: t(copy.linear) },
                { value: "sqrt", label: t(copy.sqrt) },
              ]}
              dataTestId="inst-signal-mode"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-ink-muted">{t(copy.direction)}</span>
            <SegmentedControl
              ariaLabel={t(copy.direction)}
              size="sm"
              fullWidth
              value={form.direction}
              onChange={(v) => onChange({ direction: v })}
              options={[
                { value: "sig2pv", label: t(copy.sigToPv) },
                { value: "pv2sig", label: t(copy.pvToSig) },
              ]}
              dataTestId="inst-signal-dir"
            />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <UnitInput
            inputTestId="inst-lrv-input"
            label={t(copy.lrv)}
            value={form.lrv}
            onChange={(v) => onChange({ lrv: v })}
            error={scalingErrorField === "lrv" ? scalingErrorMsg : undefined}
            placeholder="0"
          />
          <UnitInput
            inputTestId="inst-urv-input"
            label={t(copy.urv)}
            value={form.urv}
            onChange={(v) => onChange({ urv: v })}
            error={scalingErrorField === "urv" ? scalingErrorMsg : undefined}
            placeholder="100"
          />
          {form.direction === "sig2pv" ? (
            <UnitInput
              inputTestId="inst-signal-input"
              label={t(copy.signalInput)}
              unit={activeRange?.unit ?? "mA"}
              value={form.signalValue}
              onChange={(v) => onChange({ signalValue: v })}
              error={scalingErrorField === "signal" ? scalingErrorMsg : undefined}
              placeholder="12"
            />
          ) : (
            <UnitInput
              inputTestId="inst-pv-input"
              label={t(copy.pvInput)}
              value={form.processValue}
              onChange={(v) => onChange({ processValue: v })}
              error={scalingErrorField === "pv" ? scalingErrorMsg : undefined}
              placeholder="50"
            />
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <ReadoutDisplay
            label={t(copy.readoutPv)}
            value={!scaling.idle && scaling.res.ok ? scaling.res.processFormatted : "—"}
            status={!scaling.idle && scaling.res.ok ? "nominal" : "idle"}
            size="sm"
            dataTestId="inst-readout-pv"
          />
          <ReadoutDisplay
            label={form.direction === "sig2pv" ? t(copy.readoutSigInput) : t(copy.readoutSigOutput)}
            value={!scaling.idle && scaling.res.ok ? scaling.res.signalFormatted : "—"}
            unit={activeRange?.unit ?? "mA"}
            status={
              !scaling.idle && scaling.res.ok
                ? signalRangeState === "under" || signalRangeState === "over"
                  ? "warning"
                  : "nominal"
                : "idle"
            }
            size="sm"
            dataTestId="inst-readout-sig"
          />
          <ReadoutDisplay
            label={t(copy.readoutPctSpan)}
            value={!scaling.idle && scaling.res.ok ? `${scaling.res.pctSpanFormatted}%` : "—"}
            status={
              !scaling.idle && scaling.res.ok
                ? signalRangeState === "under" || signalRangeState === "over"
                  ? "warning"
                  : "nominal"
                : "idle"
            }
            size="sm"
          />
          <ReadoutDisplay
            label={t(copy.readoutPctSig)}
            value={!scaling.idle && scaling.res.ok ? `${scaling.res.pctSignalFormatted}%` : "—"}
            status={
              !scaling.idle && scaling.res.ok
                ? signalRangeState === "under" || signalRangeState === "over"
                  ? "warning"
                  : "nominal"
                : "idle"
            }
            size="sm"
          />
        </div>

        {directNamurStatus ? (
          <div
            data-testid="inst-namur-status"
            className="mt-4 flex w-full flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-3.5 py-2.5"
          >
            <span className="text-xs font-medium text-ink-muted">
              {renderBidiProse(t(copy.namurTitle), isRtl)}
            </span>
            <div className="flex flex-wrap items-center gap-3">
              {signalRangeState === "under" || signalRangeState === "over" ? (
                <span data-testid="inst-signal-oor-status">
                  <MicroLedStatus
                    status="warning"
                    label={signalRangeState === "under" ? t(copy.underRange) : t(copy.overRange)}
                    textClassName="font-medium text-status-warn"
                  />
                </span>
              ) : null}
              <MicroLedStatus
                status={namurTone(directNamurStatus)}
                label={t(copy.namurBands[directNamurStatus])}
                textClassName="font-medium text-ink"
              />
            </div>
          </div>
        ) : signalRangeState === "under" || signalRangeState === "over" ? (
          <div
            data-testid="inst-signal-oor-status"
            role="status"
            className="mt-4 flex w-full flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] metra-border border-status-warn bg-surface-recessed px-3.5 py-2.5"
          >
            <span className="text-xs font-medium text-ink-muted">
              {renderBidiProse(t(copy.oorTitle), isRtl)}
            </span>
            <MicroLedStatus
              status="warning"
              label={signalRangeState === "under" ? t(copy.underRange) : t(copy.overRange)}
              textClassName="font-medium text-status-warn"
            />
          </div>
        ) : null}

        {!scaling.idle && scaling.res.ok ? (
          <div className="mt-5">
            <h3 className="mb-2 text-xs font-semibold text-ink-muted">{t(copy.calTitle)}</h3>
            <div className="overflow-x-auto metra-scrollbar rounded-[var(--radius-control)] metra-border border-border">
              <table className="w-full min-w-[420px] table-fixed text-xs">
                <thead className="bg-surface-recessed text-ink-muted metra-border-b border-border">
                  <tr>
                    <th className="w-1/4 px-3 py-2 text-start font-medium">
                      {renderBidiProse(isRtl ? "درصد فرآیند (%)" : "% Flow / Span", isRtl)}
                    </th>
                    <th className="w-1/4 px-3 py-2 text-start font-medium">
                      {renderBidiProse(isRtl ? "مقدار مهندسی (PV)" : "Process Value", isRtl)}
                    </th>
                    <th className="w-1/4 px-3 py-2 text-start font-medium">
                      {renderBidiProse(
                        isRtl
                          ? `سیگنال (${activeRange?.unit ?? "mA"})`
                          : `Signal (${activeRange?.unit ?? "mA"})`,
                        isRtl,
                      )}
                    </th>
                    <th className="w-1/4 px-3 py-2 text-start font-medium">
                      {renderBidiProse(isRtl ? "درصد سیگنال (%)" : "% Signal", isRtl)}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {scaling.res.calibrationPoints.map((pt) => (
                    <tr key={pt.pctFlow} className="hover:bg-surface-elevated">
                      <td className="px-3 py-2">
                        <TechValue>{`${pt.pctFlow}%`}</TechValue>
                      </td>
                      <td className="px-3 py-2">
                        <TechValue>{pt.pvFormatted}</TechValue>
                      </td>
                      <td className="px-3 py-2 font-semibold text-accent">
                        <TechValue>{`${pt.signalFormatted} ${activeRange?.unit ?? "mA"}`}</TechValue>
                      </td>
                      <td className="px-3 py-2">
                        <TechValue>{`${pt.pctSignalFormatted}%`}</TechValue>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}
      </SurfaceCard>

      <SurfaceCard
        code="LOOP-Ω"
        title={t(copy.budgetTitle)}
        subtitle={t(copy.budgetSubtitle)}
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <StandardBadge refData={IEC_60381_STANDARD_REF} />
            <SaveToProjectButton
              dataTestId="save-calc-loop-budget"
              disabled={budget.idle || !budget.res.ok}
              buildPayload={() => {
                if (budget.idle || !budget.res.ok) return null;
                const r = budget.res;
                return {
                  moduleId: "instrumentation",
                  toolTitle: {
                    fa: "بودجه مقاومت حلقه دو سیمه 4–20 mA",
                    en: "2-Wire 4–20 mA Loop Load Budget",
                  },
                  route: "/instrumentation?tab=signal",
                  standardRefs: [IEC_60381_STANDARD_REF],
                  inputs: [
                    {
                      label: copy.vSupply,
                      value: form.supplyV,
                      unit: "V DC",
                      isCode: true,
                    },
                    {
                      label: copy.vMin,
                      value: form.minTxV,
                      unit: "V DC",
                      isCode: true,
                    },
                    {
                      label: copy.rCable,
                      value: form.cableOhm,
                      unit: "Ω",
                      isCode: true,
                    },
                    {
                      label: copy.rLoad,
                      value: form.loadOhm,
                      unit: "Ω",
                      isCode: true,
                    },
                  ],
                  outputs: [
                    {
                      label: copy.rMaxReadout,
                      value: r.rMax20MaFormatted,
                      unit: "Ω",
                      highlight: true,
                      isCode: true,
                    },
                    {
                      label: copy.rMaxFaultReadout,
                      value: r.rMaxFault215MaFormatted,
                      unit: "Ω",
                      isCode: true,
                    },
                    {
                      label: copy.rTotalReadout,
                      value: r.totalResistanceFormatted,
                      unit: "Ω",
                      isCode: true,
                    },
                    {
                      label: copy.headroomReadout,
                      value: r.headroom20MaFormatted,
                      unit: "V",
                      isCode: true,
                    },
                    {
                      label: copy.vTermReadout,
                      value: r.vAtTx20MaFormatted,
                      unit: "V",
                      isCode: true,
                    },
                  ],
                  verdict:
                    r.pass20Ma && r.passFault215Ma
                      ? {
                          status: "nominal",
                          label: {
                            fa: "تأیید در 20 mA و خطای 21.5 mA",
                            en: "Pass @ 20 mA & 21.5 mA fault",
                          },
                        }
                      : r.pass20Ma
                        ? {
                            status: "warning",
                            label: {
                              fa: "تأیید در 20 mA · کمبود حاشیه در خطای 21.5 mA",
                              en: "Pass @ 20 mA · insufficient @ 21.5 mA fault",
                            },
                          }
                        : {
                            status: "limit",
                            label: {
                              fa: "مقاومت حلقه بیش از حد مجاز",
                              en: "Loop load exceeds allowable R_max",
                            },
                          },
                };
              }}
            />
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <UnitInput
            inputTestId="inst-vsupply-input"
            label={t(copy.vSupply)}
            unit="V DC"
            value={form.supplyV}
            onChange={(v) => onChange({ supplyV: v })}
            error={budgetErrorField === "supply" ? budgetErrorMsg : undefined}
            placeholder="24"
          />
          <UnitInput
            inputTestId="inst-vmin-input"
            label={t(copy.vMin)}
            unit="V DC"
            value={form.minTxV}
            onChange={(v) => onChange({ minTxV: v })}
            error={budgetErrorField === "minTx" ? budgetErrorMsg : undefined}
            placeholder="12"
          />
          <UnitInput
            inputTestId="inst-rcable-input"
            label={t(copy.rCable)}
            unit="Ω"
            value={form.cableOhm}
            onChange={(v) => onChange({ cableOhm: v })}
            error={budgetErrorField === "cable" ? budgetErrorMsg : undefined}
            placeholder="25"
          />
          <UnitInput
            inputTestId="inst-rload-input"
            label={t(copy.rLoad)}
            unit="Ω"
            value={form.loadOhm}
            onChange={(v) => onChange({ loadOhm: v })}
            error={budgetErrorField === "load" ? budgetErrorMsg : undefined}
            placeholder="250"
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <ReadoutDisplay
            label={t(copy.rMaxReadout)}
            value={!budget.idle && budget.res.ok ? budget.res.rMax20MaFormatted : "—"}
            unit="Ω"
            status={!budget.idle && budget.res.ok ? "nominal" : "idle"}
            size="sm"
            dataTestId="inst-loop-rmax"
          />
          <ReadoutDisplay
            label={t(copy.rMaxFaultReadout)}
            value={!budget.idle && budget.res.ok ? budget.res.rMaxFault215MaFormatted : "—"}
            unit="Ω"
            caption={
              !budget.idle && budget.res.ok
                ? budget.res.passFault215Ma
                  ? isRtl
                    ? "تأیید در خطای 21.5 mA"
                    : "Pass @ 21.5 mA"
                  : isRtl
                    ? "کمبود حاشیه در خطای بالا"
                    : "Insufficient @ 21.5 mA"
                : undefined
            }
            status={
              !budget.idle && budget.res.ok
                ? budget.res.passFault215Ma
                  ? "nominal"
                  : "warning"
                : "idle"
            }
            size="sm"
            dataTestId="inst-loop-rmax-fault"
          />
          <ReadoutDisplay
            label={t(copy.rTotalReadout)}
            value={!budget.idle && budget.res.ok ? budget.res.totalResistanceFormatted : "—"}
            unit="Ω"
            status={
              !budget.idle && budget.res.ok ? (budget.res.pass20Ma ? "nominal" : "limit") : "idle"
            }
            size="sm"
          />
          <ReadoutDisplay
            label={t(copy.headroomReadout)}
            value={!budget.idle && budget.res.ok ? budget.res.headroom20MaFormatted : "—"}
            unit="V"
            status={
              !budget.idle && budget.res.ok ? (budget.res.pass20Ma ? "nominal" : "limit") : "idle"
            }
            size="sm"
          />
          <ReadoutDisplay
            label={t(copy.vTermReadout)}
            value={!budget.idle && budget.res.ok ? budget.res.vAtTx20MaFormatted : "—"}
            unit="V"
            status={
              !budget.idle && budget.res.ok ? (budget.res.pass20Ma ? "nominal" : "limit") : "idle"
            }
            size="sm"
          />
        </div>

        <LoopWiringSvg
          supplyV={form.supplyV}
          minTxV={form.minTxV}
          cableOhm={form.cableOhm}
          loadOhm={form.loadOhm}
          vAtTx={!budget.idle && budget.res.ok ? budget.res.vAtTx20MaFormatted : undefined}
          rMax={!budget.idle && budget.res.ok ? budget.res.rMax20MaFormatted : undefined}
          pass20Ma={!budget.idle && budget.res.ok ? budget.res.pass20Ma : undefined}
        />
      </SurfaceCard>
    </div>
  );
}
