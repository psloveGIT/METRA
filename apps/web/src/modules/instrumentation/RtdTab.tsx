import { useI18n } from "@core/i18n/useI18n";
import {
  EngineeringTable,
  type EngineeringTableColumn,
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
import type { RtdReferenceRow, RtdType } from "@metra/engineering-core/instrumentation";
import {
  RTD_STANDARD_REF,
  rtdResistanceToTemp,
  rtdTempToResistance,
} from "@metra/engineering-core/instrumentation";
import {
  RTD_REF,
  VALIDATED_RTD_CLASSES,
  VALIDATED_RTD_ROWS,
} from "@metra/standards-data/instrumentation";
import { useMemo } from "react";
import { RtdWiringSvg } from "./components/RtdWiringSvg";
import { INSTRUMENTATION_COPY } from "./copy";

export interface RtdFormState {
  readonly type: RtdType;
  readonly mode: "t2r" | "r2t";
  readonly inputValue: string;
}

export interface RtdTabProps {
  readonly form: RtdFormState;
  readonly onChange: (patch: Partial<RtdFormState>) => void;
}

interface IndexedRtdRow extends RtdReferenceRow {
  readonly id: string;
}

const RTD_R0_VALUE: Readonly<Record<RtdType, string>> = {
  PT100: "100",
  PT500: "500",
  PT1000: "1000",
};

export function RtdTab({ form, onChange }: RtdTabProps) {
  const { t, isRtl } = useI18n();
  const copy = INSTRUMENTATION_COPY.rtd;
  const errs = INSTRUMENTATION_COPY.errors;

  const calc = useMemo(() => {
    if (form.inputValue.trim() === "") return { idle: true as const };
    const res =
      form.mode === "t2r"
        ? rtdTempToResistance(form.type, form.inputValue)
        : rtdResistanceToTemp(form.type, form.inputValue);
    return { idle: false as const, res };
  }, [form]);

  const errorMsg =
    !calc.idle && !calc.res.ok
      ? calc.res.error === "out-of-range"
        ? `${t(errs.outOfRange)} ${isRtl ? calc.res.validRangeLabel.replace(/\bto\b/g, "تا") : calc.res.validRangeLabel}`
        : t(errs.invalidNumber)
      : undefined;

  const handleTypeChange = (nextType: RtdType) => {
    if (nextType === form.type) return;
    if (form.mode === "r2t" && form.inputValue.trim() !== "") {
      const parsed = tryDec(form.inputValue);
      if (parsed) {
        const scaled = parsed.times(RTD_R0_VALUE[nextType]).div(dec(RTD_R0_VALUE[form.type]));
        onChange({
          type: nextType,
          inputValue: formatEngineering(scaled, { decimalPlaces: 3, trimTrailingZeros: true }),
        });
        return;
      }
    }
    onChange({ type: nextType });
  };

  const handleModeChange = (nextMode: "t2r" | "r2t") => {
    if (nextMode === form.mode) return;
    if (!calc.idle && calc.res.ok) {
      const transferred =
        nextMode === "r2t"
          ? calc.res.resistanceFormatted
          : formatEngineering(calc.res.tempC, { decimalPlaces: 3, trimTrailingZeros: true });
      onChange({ mode: nextMode, inputValue: transferred });
      return;
    }
    onChange({ mode: nextMode });
  };

  const tableRows: readonly IndexedRtdRow[] = useMemo(
    () => VALIDATED_RTD_ROWS.map((row) => ({ ...row, id: `rtd-${row.tempC}` })),
    [],
  );

  const columns: readonly EngineeringTableColumn<IndexedRtdRow>[] = useMemo(
    () => [
      {
        id: "tempC",
        header: isRtl ? "دما (°C)" : "Temp (°C)",
        align: "center",
        widthClass: "w-1/4",
        nowrap: true,
        sortValue: (r) => r.tempC,
        render: (r) => <TechValue className="font-semibold">{r.tempC}</TechValue>,
      },
      {
        id: "pt100",
        header: "PT100 (Ω)",
        align: "center",
        widthClass: "w-1/4",
        nowrap: true,
        sortValue: (r) => r.pt100Ohm,
        render: (r) => <TechValue className="text-accent">{r.pt100Ohm}</TechValue>,
      },
      {
        id: "pt500",
        header: "PT500 (Ω)",
        align: "center",
        widthClass: "w-1/4",
        nowrap: true,
        sortValue: (r) => r.pt500Ohm,
        render: (r) => <TechValue>{r.pt500Ohm}</TechValue>,
      },
      {
        id: "pt1000",
        header: "PT1000 (Ω)",
        align: "center",
        widthClass: "w-1/4",
        nowrap: true,
        sortValue: (r) => r.pt1000Ohm,
        render: (r) => <TechValue>{r.pt1000Ohm}</TechValue>,
      },
    ],
    [isRtl],
  );

  return (
    <div className="flex flex-col gap-5">
      <SurfaceCard
        code="IEC 60751"
        title={t(copy.title)}
        subtitle={t(copy.subtitle)}
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <StandardBadge refData={RTD_STANDARD_REF} />
            <SaveToProjectButton
              dataTestId="save-calc-rtd"
              disabled={calc.idle || !calc.res.ok}
              buildPayload={() => {
                if (calc.idle || !calc.res.ok) return null;
                return {
                  moduleId: "instrumentation",
                  toolTitle: {
                    fa: `محاسبه RTD ${form.type} (IEC 60751)`,
                    en: `RTD ${form.type} Calculation (IEC 60751)`,
                  },
                  route: `/instrumentation?tab=rtd&type=${form.type}&mode=${form.mode}&val=${encodeURIComponent(form.inputValue)}`,
                  standardRefs: [RTD_STANDARD_REF],
                  inputs: [
                    {
                      label: { fa: "سنسور", en: "Sensor" },
                      value: form.type,
                      isCode: true,
                    },
                    {
                      label: { fa: "ورودی", en: "Input" },
                      value: form.inputValue,
                      unit: form.mode === "t2r" ? "°C" : "Ω",
                      isCode: true,
                    },
                  ],
                  outputs: [
                    {
                      label: { fa: "دما", en: "Temperature" },
                      value: calc.res.tempCFormatted,
                      unit: "°C",
                      highlight: true,
                      isCode: true,
                    },
                    {
                      label: { fa: "مقاومت", en: "Resistance" },
                      value: calc.res.resistanceFormatted,
                      unit: "Ω",
                      highlight: true,
                      isCode: true,
                    },
                    {
                      label: { fa: "حساسیت (dR/dT)", en: "Sensitivity" },
                      value: calc.res.sensitivityFormatted,
                      unit: "Ω/°C",
                      isCode: true,
                    },
                  ],
                };
              }}
            />
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-ink-muted">{t(copy.sensorType)}</span>
            <SegmentedControl
              ariaLabel={t(copy.sensorType)}
              size="sm"
              fullWidth
              value={form.type}
              onChange={handleTypeChange}
              options={[
                { value: "PT100", label: "PT100" },
                { value: "PT500", label: "PT500" },
                { value: "PT1000", label: "PT1000" },
              ]}
              dataTestId="rtd-type-selector"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-ink-muted">{t(copy.direction)}</span>
            <SegmentedControl
              ariaLabel={t(copy.direction)}
              size="sm"
              fullWidth
              value={form.mode}
              onChange={handleModeChange}
              options={[
                { value: "t2r", label: t(copy.tToR) },
                { value: "r2t", label: t(copy.rToT) },
              ]}
              dataTestId="rtd-mode-selector"
            />
          </div>
          <UnitInput
            inputTestId="rtd-value-input"
            label={form.mode === "t2r" ? t(copy.tempLabel) : t(copy.resLabel)}
            unit={form.mode === "t2r" ? "°C" : "Ω"}
            value={form.inputValue}
            onChange={(v) => onChange({ inputValue: v })}
            error={errorMsg}
            placeholder={form.mode === "t2r" ? "100" : "138.506"}
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <ReadoutDisplay
            label={isRtl ? "دما" : "Temperature"}
            value={!calc.idle && calc.res.ok ? calc.res.tempCFormatted : "—"}
            unit="°C"
            status={!calc.idle && calc.res.ok ? "nominal" : "idle"}
            size="sm"
            dataTestId="rtd-readout-temp"
          />
          <ReadoutDisplay
            label={isRtl ? "مقاومت" : "Resistance"}
            value={!calc.idle && calc.res.ok ? calc.res.resistanceFormatted : "—"}
            unit="Ω"
            status={!calc.idle && calc.res.ok ? "nominal" : "idle"}
            size="sm"
            dataTestId="rtd-readout-ohm"
          />
          <ReadoutDisplay
            label={isRtl ? "حساسیت (dR/dT)" : "Sensitivity (dR/dT)"}
            value={!calc.idle && calc.res.ok ? calc.res.sensitivityFormatted : "—"}
            unit="Ω/°C"
            status={!calc.idle && calc.res.ok ? "nominal" : "idle"}
            size="sm"
          />
          <ReadoutDisplay
            label={isRtl ? "خطای هر Ω سیم" : "Lead Error / Ω"}
            value={!calc.idle && calc.res.ok ? calc.res.leadErrorFormatted : "—"}
            unit="°C/Ω"
            status={!calc.idle && calc.res.ok ? "nominal" : "idle"}
            size="sm"
          />
        </div>

        {!calc.idle && calc.res.ok ? (
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {calc.res.tolerances.map((band) => (
              <div
                key={band.classId}
                className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-2.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <TechValue className="font-semibold text-ink">{`Class ${band.classId}`}</TechValue>
                  <TechValue className="text-[11px] text-accent">{`±${band.tolCFormatted} °C`}</TechValue>
                </div>
                <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-ink-muted">
                  <TechValue>{`±${band.tolOhmFormatted} Ω`}</TechValue>
                  <div className="flex items-center gap-1.5 font-medium">
                    <span
                      className={band.inWireWoundRange ? "text-status-ok" : "text-status-warn"}
                      title={isRtl ? "سیم‌پیچی (Wire-Wound)" : "Wire-Wound"}
                    >
                      <TechValue>{`WW ${band.inWireWoundRange ? "✓" : "✕"}`}</TechValue>
                    </span>
                    <span className="text-ink-subtle">/</span>
                    <span
                      className={band.inThinFilmRange ? "text-status-ok" : "text-status-warn"}
                      title={isRtl ? "فیلم نازک (Thin-Film)" : "Thin-Film"}
                    >
                      <TechValue>{`TF ${band.inThinFilmRange ? "✓" : "✕"}`}</TechValue>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : null}

        <p className="mt-3 text-[11px] leading-relaxed text-ink-subtle">
          {renderBidiProse(t(copy.wireNote), isRtl)}
        </p>

        <RtdWiringSvg
          sensorType={form.type}
          resistanceOhm={!calc.idle && calc.res.ok ? calc.res.resistanceFormatted : undefined}
        />
      </SurfaceCard>

      <SurfaceCard
        code="TOL"
        title={t(copy.classesTitle)}
        headerAction={<StandardBadge refData={RTD_REF} />}
      >
        <div className="overflow-x-auto metra-scrollbar rounded-[var(--radius-control)] metra-border border-border">
          <table className="w-full min-w-[520px] table-fixed text-xs">
            <thead className="bg-surface-recessed text-ink-muted metra-border-b border-border">
              <tr>
                <th className="w-[22%] px-3 py-2 text-start font-medium">
                  {isRtl ? "کلاس" : "Class"}
                </th>
                <th className="w-[26%] px-3 py-2 text-start font-medium">
                  {renderBidiProse(isRtl ? "فرمول تلرانس (±°C)" : "Tolerance (±°C)", isRtl)}
                </th>
                <th className="w-[26%] px-3 py-2 text-start font-medium">
                  {isRtl ? "سیم‌پیچی (Wire-Wound)" : "Wire-Wound Range"}
                </th>
                <th className="w-[26%] px-3 py-2 text-start font-medium">
                  {isRtl ? "فیلم نازک (Thin-Film)" : "Thin-Film Range"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {VALIDATED_RTD_CLASSES.map((c) => (
                <tr key={c.classId} className="hover:bg-surface-elevated">
                  <td className="px-3 py-2">
                    <TechValue className="font-semibold text-accent">{c.label}</TechValue>
                  </td>
                  <td className="px-3 py-2">
                    <TechValue>{`±(${c.baseC} + ${c.slopePerC}·|t|)`}</TechValue>
                  </td>
                  <td className="px-3 py-2 text-ink-muted">
                    {renderBidiProse(t(c.wireWoundRange), isRtl)}
                  </td>
                  <td className="px-3 py-2 text-ink-muted">
                    {renderBidiProse(t(c.thinFilmRange), isRtl)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SurfaceCard>

      <SurfaceCard
        code="REF-Ω"
        title={t(copy.refTableTitle)}
        headerAction={<StandardBadge refData={RTD_REF} />}
      >
        <EngineeringTable
          rows={tableRows}
          columns={columns}
          searchTextForRow={(r) => `${r.tempC} ${r.pt100Ohm} ${r.pt500Ohm} ${r.pt1000Ohm}`}
        />
      </SurfaceCard>
    </div>
  );
}
