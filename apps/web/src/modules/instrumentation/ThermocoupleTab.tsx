import { useI18n } from "@core/i18n/useI18n";
import type { ComparisonCandidate } from "@core/state/ComparisonProvider";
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
import type { ThermocoupleSpec, ThermocoupleType } from "@metra/engineering-core/instrumentation";
import {
  THERMOCOUPLE_STANDARD_REF,
  thermocoupleMvToTemp,
  thermocoupleTempToMv,
} from "@metra/engineering-core/instrumentation";
import {
  ASTM_E230_REF,
  TC_REF,
  VALIDATED_THERMOCOUPLES,
} from "@metra/standards-data/instrumentation";
import { useMemo } from "react";
import { INSTRUMENTATION_COPY } from "./copy";

export interface ThermocoupleFormState {
  readonly type: ThermocoupleType;
  readonly mode: "t2mv" | "mv2t";
  readonly inputValue: string;
  readonly cjcC: string;
}

export interface ThermocoupleTabProps {
  readonly form: ThermocoupleFormState;
  readonly onChange: (patch: Partial<ThermocoupleFormState>) => void;
}

interface IndexedTcSpec extends ThermocoupleSpec {
  readonly id: string;
}

function buildTcCompareItem(spec: IndexedTcSpec): ComparisonCandidate {
  return {
    id: `tc-${spec.type}`,
    moduleId: "instrumentation",
    code: `TYPE ${spec.type}`,
    title: {
      fa: `ترموکوپل تیپ ${spec.type}`,
      en: `Thermocouple Type ${spec.type}`,
    },
    standardRef: TC_REF,
    properties: [
      {
        key: "rangeC",
        label: { fa: "بازه دما (°C)", en: "Temp Range (°C)" },
        value: { fa: `${spec.minC} تا ${spec.maxC} °C`, en: `${spec.minC} to ${spec.maxC} °C` },
      },
      {
        key: "rangeMv",
        label: { fa: "بازه ولتاژ (mV)", en: "EMF Range (mV)" },
        value: { fa: `${spec.minMv} تا ${spec.maxMv} mV`, en: `${spec.minMv} to ${spec.maxMv} mV` },
      },
      {
        key: "posLeg",
        label: { fa: "پایه مثبت (+)", en: "Positive Leg (+)" },
        value: { fa: spec.positiveLeg.fa, en: spec.positiveLeg.en },
      },
      {
        key: "negLeg",
        label: { fa: "پایه منفی (−)", en: "Negative Leg (−)" },
        value: { fa: spec.negativeLeg.fa, en: spec.negativeLeg.en },
      },
      {
        key: "iecJacket",
        label: { fa: "روکش IEC 60584-3", en: "IEC 60584-3 Jacket" },
        value: { fa: spec.iecColor.jacketName.fa, en: spec.iecColor.jacketName.en },
      },
      {
        key: "ansiJacket",
        label: { fa: "روکش ANSI / ASTM E230", en: "ANSI / ASTM E230 Jacket" },
        value: { fa: spec.ansiColor.jacketName.fa, en: spec.ansiColor.jacketName.en },
      },
      {
        key: "class1",
        label: { fa: "کلاس ۱ (IEC 60584-1)", en: "Class 1 Tolerance" },
        value: { fa: spec.toleranceClass1.fa, en: spec.toleranceClass1.en },
      },
    ],
  };
}

function renderToleranceCell(text: string, isRtl: boolean) {
  const match = /^(.*?)\s*(\([^()]*°C\))\s*$/.exec(text);
  if (!match?.[1] || !match[2]) {
    return <span className="text-[11px] text-ink-muted">{renderBidiProse(text, isRtl)}</span>;
  }
  return (
    <div className="min-w-[160px] text-[11px] leading-snug">
      <span className="block whitespace-nowrap text-ink">
        {renderBidiProse(match[1].trim(), isRtl)}
      </span>
      <span className="mt-0.5 block whitespace-nowrap text-[10px] text-ink-subtle">
        {renderBidiProse(match[2].trim(), isRtl)}
      </span>
    </div>
  );
}

export function ThermocoupleTab({ form, onChange }: ThermocoupleTabProps) {
  const { t, isRtl } = useI18n();
  const copy = INSTRUMENTATION_COPY.tc;
  const errs = INSTRUMENTATION_COPY.errors;

  const activeSpec =
    VALIDATED_THERMOCOUPLES.find((s) => s.type === form.type) ?? VALIDATED_THERMOCOUPLES[0];

  const calc = useMemo(() => {
    if (!activeSpec || form.inputValue.trim() === "") return { idle: true as const };
    const res =
      form.mode === "t2mv"
        ? thermocoupleTempToMv(activeSpec, form.inputValue, form.cjcC)
        : thermocoupleMvToTemp(activeSpec, form.inputValue, form.cjcC);
    return { idle: false as const, res };
  }, [activeSpec, form]);

  const cjcInvalid = form.cjcC.trim() !== "" && !tryDec(form.cjcC);
  const cjcError = cjcInvalid
    ? t(errs.invalidNumber)
    : !calc.idle && !calc.res.ok && calc.res.error === "cjc-out-of-range"
      ? t(errs.cjcOutOfRange)
      : undefined;

  const valueError =
    !cjcInvalid && !calc.idle && !calc.res.ok && calc.res.error !== "cjc-out-of-range"
      ? calc.res.error === "type-b-low-temp"
        ? t(errs.typeBLowTemp)
        : calc.res.error === "out-of-range"
          ? `${t(errs.outOfRange)} ${isRtl ? calc.res.validRangeLabel.replace(/\bto\b/g, "تا") : calc.res.validRangeLabel}`
          : t(errs.invalidNumber)
      : undefined;

  const handleModeChange = (nextMode: "t2mv" | "mv2t") => {
    if (nextMode === form.mode) return;
    if (!calc.idle && calc.res.ok) {
      const transferred =
        nextMode === "mv2t"
          ? calc.res.measuredMvFormatted
          : formatEngineering(calc.res.hotTempC, { decimalPlaces: 3, trimTrailingZeros: true });
      onChange({ mode: nextMode, inputValue: transferred });
      return;
    }
    onChange({ mode: nextMode });
  };

  const handleTypeChange = (nextType: ThermocoupleType) => {
    if (nextType === form.type) return;
    const nextSpec = VALIDATED_THERMOCOUPLES.find((s) => s.type === nextType);
    if (!nextSpec || form.mode !== "mv2t" || form.inputValue.trim() === "") {
      onChange({ type: nextType });
      return;
    }
    const cjcParsed = tryDec(form.cjcC.trim() === "" ? "0" : form.cjcC);
    const nextCjcStr =
      nextType === "B" && cjcParsed && cjcParsed.lt(0)
        ? "0"
        : form.cjcC.trim() === ""
          ? "0"
          : form.cjcC;
    const check = thermocoupleMvToTemp(nextSpec, form.inputValue, nextCjcStr);
    if (check.ok) {
      onChange({ type: nextType, cjcC: nextCjcStr });
      return;
    }
    const minValidTemp = dec(nextSpec.type === "B" ? "600" : nextSpec.minC);
    const maxValidTemp = dec(nextSpec.maxC);
    const fallbackTemp =
      !calc.idle && calc.res.ok ? calc.res.hotTempC : dec(nextSpec.type === "B" ? "600" : "200");
    const clampedTemp = fallbackTemp.lt(minValidTemp)
      ? minValidTemp
      : fallbackTemp.gt(maxValidTemp)
        ? maxValidTemp
        : fallbackTemp;
    const remapped = thermocoupleTempToMv(nextSpec, clampedTemp, nextCjcStr);
    if (remapped.ok) {
      onChange({ type: nextType, inputValue: remapped.measuredMvFormatted, cjcC: nextCjcStr });
      return;
    }
    onChange({ type: nextType, cjcC: nextCjcStr });
  };

  const catalogRows: readonly IndexedTcSpec[] = useMemo(
    () => VALIDATED_THERMOCOUPLES.map((s) => ({ ...s, id: `tc-${s.type}` })),
    [],
  );

  const columns: readonly EngineeringTableColumn<IndexedTcSpec>[] = useMemo(
    () => [
      {
        id: "type",
        header: isRtl ? "تیپ" : "Type",
        nowrap: true,
        widthClass: "w-14",
        sortValue: (r) => r.type,
        render: (r) => <TechValue className="font-semibold text-accent">{r.type}</TechValue>,
      },
      {
        id: "rangeC",
        header: isRtl ? "بازه دما (°C)" : "Temp Range (°C)",
        nowrap: true,
        sortValue: (r) => r.maxC,
        render: (r) =>
          isRtl ? (
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <TechValue>{r.minC}</TechValue>
              <span className="text-ink-muted">تا</span>
              <TechValue>{r.maxC}</TechValue>
            </span>
          ) : (
            <TechValue>{`${r.minC} to ${r.maxC}`}</TechValue>
          ),
      },
      {
        id: "rangeMv",
        header: isRtl ? "بازه EMF (mV)" : "EMF Range (mV)",
        nowrap: true,
        render: (r) =>
          isRtl ? (
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <TechValue>{r.minMv}</TechValue>
              <span className="text-ink-muted">تا</span>
              <TechValue>{r.maxMv}</TechValue>
            </span>
          ) : (
            <TechValue>{`${r.minMv} to ${r.maxMv}`}</TechValue>
          ),
      },
      {
        id: "legs",
        header: isRtl ? "جنس پایه‌ها (+ / −)" : "Conductors (+ / −)",
        render: (r) => (
          <span className="text-ink-muted">
            {renderBidiProse(`${t(r.positiveLeg)} / ${t(r.negativeLeg)}`, isRtl)}
          </span>
        ),
      },
      {
        id: "iec",
        header: isRtl ? "روکش IEC" : "IEC Jacket",
        nowrap: true,
        widthClass: "w-24",
        render: (r) => (
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-3 w-3 rounded-full ring-1 ring-ink/45 shrink-0"
              style={{ backgroundColor: r.iecColor.jacketHex }}
              aria-hidden="true"
            />
            <span>{t(r.iecColor.jacketName)}</span>
          </span>
        ),
      },
      {
        id: "ansi",
        header: isRtl ? "روکش ANSI" : "ANSI Jacket",
        nowrap: true,
        widthClass: "w-24",
        render: (r) => (
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-3 w-3 rounded-full ring-1 ring-ink/45 shrink-0"
              style={{ backgroundColor: r.ansiColor.jacketHex }}
              aria-hidden="true"
            />
            <span>{t(r.ansiColor.jacketName)}</span>
          </span>
        ),
      },
      {
        id: "class1",
        header: isRtl ? "تلرانس کلاس 1" : "Class 1 Tol.",
        widthClass: "min-w-[175px]",
        render: (r) => renderToleranceCell(t(r.toleranceClass1), isRtl),
      },
      {
        id: "class2",
        header: isRtl ? "تلرانس کلاس 2" : "Class 2 Tol.",
        widthClass: "min-w-[175px]",
        render: (r) => renderToleranceCell(t(r.toleranceClass2), isRtl),
      },
    ],
    [isRtl, t],
  );

  return (
    <div className="flex flex-col gap-5">
      <SurfaceCard
        code="ITS-90"
        title={t(copy.title)}
        subtitle={t(copy.subtitle)}
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <StandardBadge refData={THERMOCOUPLE_STANDARD_REF} />
            <SaveToProjectButton
              dataTestId="save-calc-tc"
              disabled={calc.idle || !calc.res.ok}
              buildPayload={() => {
                if (calc.idle || !calc.res.ok) return null;
                return {
                  moduleId: "instrumentation",
                  toolTitle: {
                    fa: `ترموکوپل تیپ ${form.type} (ITS-90)`,
                    en: `Thermocouple Type ${form.type} (ITS-90)`,
                  },
                  route: `/instrumentation?tab=tc&type=${form.type}`,
                  standardRefs: [THERMOCOUPLE_STANDARD_REF],
                  inputs: [
                    { label: { fa: "تیپ", en: "Type" }, value: `Type ${form.type}`, isCode: true },
                    {
                      label: { fa: "CJC", en: "Cold Junction (CJC)" },
                      value: form.cjcC || "0",
                      unit: "°C",
                      isCode: true,
                    },
                  ],
                  outputs: [
                    {
                      label: { fa: "دمای اتصال گرم", en: "Hot Junction Temp" },
                      value: calc.res.hotTempCFormatted,
                      unit: "°C",
                      highlight: true,
                      isCode: true,
                    },
                    {
                      label: { fa: "ولتاژ ترمینال (با CJC)", en: "Measured EMF (w/ CJC)" },
                      value: calc.res.measuredMvFormatted,
                      unit: "mV",
                      highlight: true,
                      isCode: true,
                    },
                    {
                      label: { fa: "ضریب زیبک", en: "Seebeck Coeff." },
                      value: calc.res.seebeckFormatted,
                      unit: "µV/°C",
                      isCode: true,
                    },
                  ],
                };
              }}
            />
          </div>
        }
      >
        <div className="flex flex-col gap-3">
          <span className="text-xs font-medium text-ink-muted">{t(copy.tcType)}</span>
          <SegmentedControl
            ariaLabel={t(copy.tcType)}
            size="sm"
            gridClassName="grid-cols-4 sm:grid-cols-8"
            value={form.type}
            onChange={handleTypeChange}
            options={VALIDATED_THERMOCOUPLES.map((s) => ({
              value: s.type,
              label: s.type,
            }))}
            dataTestId="tc-type-selector"
          />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-ink-muted">{t(copy.direction)}</span>
            <SegmentedControl
              ariaLabel={t(copy.direction)}
              size="sm"
              fullWidth
              value={form.mode}
              onChange={handleModeChange}
              options={[
                { value: "t2mv", label: t(copy.tToMv) },
                { value: "mv2t", label: t(copy.mvToT) },
              ]}
              dataTestId="tc-mode-selector"
            />
          </div>
          <UnitInput
            inputTestId="tc-value-input"
            label={form.mode === "t2mv" ? t(copy.hotLabel) : t(copy.mvLabel)}
            unit={form.mode === "t2mv" ? "°C" : "mV"}
            value={form.inputValue}
            onChange={(v) => onChange({ inputValue: v })}
            error={valueError}
            placeholder={form.mode === "t2mv" ? "400" : "15.397"}
          />
          <UnitInput
            inputTestId="tc-cjc-input"
            label={t(copy.cjcLabel)}
            unit="°C"
            value={form.cjcC}
            onChange={(v) => onChange({ cjcC: v })}
            error={cjcError}
            placeholder="0"
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <ReadoutDisplay
            label={isRtl ? "دمای اتصال گرم" : "Hot Junction Temp"}
            value={!calc.idle && calc.res.ok ? calc.res.hotTempCFormatted : "—"}
            unit="°C"
            status={!calc.idle && calc.res.ok ? "nominal" : "idle"}
            size="sm"
            dataTestId="tc-readout-temp"
          />
          <ReadoutDisplay
            label={isRtl ? "ولتاژ ترمینال (با CJC)" : "Measured EMF (w/ CJC)"}
            value={!calc.idle && calc.res.ok ? calc.res.measuredMvFormatted : "—"}
            unit="mV"
            status={!calc.idle && calc.res.ok ? "nominal" : "idle"}
            size="sm"
            dataTestId="tc-readout-mv"
          />
          <ReadoutDisplay
            label={isRtl ? "مرجع 0 °C (Hot EMF)" : "Ref. 0 °C EMF"}
            value={!calc.idle && calc.res.ok ? calc.res.hotMvFormatted : "—"}
            unit="mV"
            status={!calc.idle && calc.res.ok ? "nominal" : "idle"}
            size="sm"
          />
          <ReadoutDisplay
            label={isRtl ? "ضریب زیبک (Seebeck)" : "Seebeck Coeff."}
            value={!calc.idle && calc.res.ok ? calc.res.seebeckFormatted : "—"}
            unit="µV/°C"
            status={!calc.idle && calc.res.ok ? "nominal" : "idle"}
            size="sm"
          />
        </div>

        {activeSpec ? (
          <div className="mt-4 flex flex-col gap-3">
            <div className="grid grid-cols-1 gap-2 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-3 text-xs sm:grid-cols-2">
              <div>
                <span className="font-semibold text-ink">
                  {isRtl ? "کلاس 1 (IEC 60584-1): " : "Class 1 (IEC 60584-1): "}
                </span>
                <span className="text-ink-muted">
                  {renderBidiProse(t(activeSpec.toleranceClass1), isRtl)}
                </span>
              </div>
              <div>
                <span className="font-semibold text-ink">
                  {isRtl ? "کلاس 2 (IEC 60584-1): " : "Class 2 (IEC 60584-1): "}
                </span>
                <span className="text-ink-muted">
                  {renderBidiProse(t(activeSpec.toleranceClass2), isRtl)}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(
                [
                  { label: "IEC 60584-3", scheme: activeSpec.iecColor, showRange: true },
                  { label: "ANSI / ASTM E230", scheme: activeSpec.ansiColor, showRange: false },
                ] as const
              ).map(({ label, scheme, showRange }) => (
                <div
                  key={label}
                  className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-3 text-xs"
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <TechValue className="font-semibold text-ink">{label}</TechValue>
                    {showRange ? (
                      isRtl ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
                          <TechValue>{activeSpec.minC}</TechValue>
                          <span>تا</span>
                          <TechValue>{`${activeSpec.maxC} °C`}</TechValue>
                        </span>
                      ) : (
                        <TechValue className="text-[11px] text-ink-muted">
                          {`${activeSpec.minC} to ${activeSpec.maxC} °C`}
                        </TechValue>
                      )
                    ) : null}
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="h-3.5 w-3.5 rounded ring-1 ring-ink/45"
                        style={{ backgroundColor: scheme.jacketHex }}
                        aria-hidden="true"
                      />
                      <span className="text-ink-muted">{isRtl ? "روکش:" : "Jacket:"}</span>
                      <span className="font-medium text-ink">{t(scheme.jacketName)}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="h-3 w-3 rounded-full ring-1 ring-ink/45"
                        style={{ backgroundColor: scheme.posHex }}
                        aria-hidden="true"
                      />
                      <TechValue>+</TechValue>
                      <span className="text-ink">{t(scheme.posName)}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="h-3 w-3 rounded-full ring-1 ring-ink/45"
                        style={{ backgroundColor: scheme.negHex }}
                        aria-hidden="true"
                      />
                      <TechValue>−</TechValue>
                      <span className="text-ink">{t(scheme.negName)}</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </SurfaceCard>

      <SurfaceCard
        code="TC-8"
        title={t(copy.catalogTitle)}
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <StandardBadge refData={TC_REF} />
            <StandardBadge refData={ASTM_E230_REF} />
          </div>
        }
      >
        <EngineeringTable
          rows={catalogRows}
          columns={columns}
          enableCompare
          getCompareItem={buildTcCompareItem}
          searchTextForRow={(r) =>
            `${r.type} ${r.name.en} ${r.name.fa} ${r.positiveLeg.en} ${r.negativeLeg.en} ${r.iecColor.jacketName.en} ${r.ansiColor.jacketName.en}`
          }
        />
      </SurfaceCard>
    </div>
  );
}
