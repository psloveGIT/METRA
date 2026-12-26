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
import { tryDec } from "@metra/engineering-core";
import {
  ANALOG_SIGNAL_RANGES,
  type AnalogSignalType,
  calculateLoopLoadBudget,
  evaluateNamurNe43,
  type NamurStatus,
  SIGNAL_LOOP_STANDARD_REF,
  type SignalScalingMode,
  scaleProcessToSignal,
  scaleSignalToProcess,
} from "@metra/engineering-core/instrumentation";
import { useMemo } from "react";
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
            <StandardBadge refData={SIGNAL_LOOP_STANDARD_REF} />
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
                  standardRefs: [SIGNAL_LOOP_STANDARD_REF],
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
              onChange={(v) => onChange({ signalType: v })}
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
            label={t(copy.readoutSig)}
            value={!scaling.idle && scaling.res.ok ? scaling.res.signalFormatted : "—"}
            unit={activeRange?.unit ?? "mA"}
            status={!scaling.idle && scaling.res.ok ? "nominal" : "idle"}
            size="sm"
            dataTestId="inst-readout-sig"
          />
          <ReadoutDisplay
            label={t(copy.readoutPctSpan)}
            value={!scaling.idle && scaling.res.ok ? `${scaling.res.pctSpanFormatted}%` : "—"}
            status={!scaling.idle && scaling.res.ok ? "nominal" : "idle"}
            size="sm"
          />
          <ReadoutDisplay
            label={t(copy.readoutPctSig)}
            value={!scaling.idle && scaling.res.ok ? `${scaling.res.pctSignalFormatted}%` : "—"}
            status={!scaling.idle && scaling.res.ok ? "nominal" : "idle"}
            size="sm"
          />
        </div>

        {directNamurStatus ? (
          <div
            data-testid="inst-namur-status"
            className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-3.5 py-2.5"
          >
            <span className="text-xs font-medium text-ink-muted">
              {renderBidiProse(t(copy.namurTitle), isRtl)}
            </span>
            <MicroLedStatus
              status={namurTone(directNamurStatus)}
              label={t(copy.namurBands[directNamurStatus])}
              textClassName="font-medium text-ink"
            />
          </div>
        ) : null}

        {!scaling.idle && scaling.res.ok ? (
          <div className="mt-5">
            <h3 className="mb-2 text-xs font-semibold text-ink-muted">{t(copy.calTitle)}</h3>
            <div className="overflow-x-auto metra-scrollbar rounded-[var(--radius-control)] metra-border border-border">
              <table className="w-full min-w-[420px] text-xs">
                <thead className="bg-surface-recessed text-ink-muted metra-border-b border-border">
                  <tr>
                    <th className="px-3 py-2 text-start font-medium">
                      {renderBidiProse(isRtl ? "درصد فرآیند (%)" : "% Flow / Span", isRtl)}
                    </th>
                    <th className="px-3 py-2 text-start font-medium">
                      {renderBidiProse(isRtl ? "مقدار مهندسی (PV)" : "Process Value", isRtl)}
                    </th>
                    <th className="px-3 py-2 text-start font-medium">
                      {renderBidiProse(
                        isRtl
                          ? `سیگنال (${activeRange?.unit ?? "mA"})`
                          : `Signal (${activeRange?.unit ?? "mA"})`,
                        isRtl,
                      )}
                    </th>
                    <th className="px-3 py-2 text-start font-medium">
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
        headerAction={<StandardBadge refData={SIGNAL_LOOP_STANDARD_REF} />}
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
      </SurfaceCard>
    </div>
  );
}
