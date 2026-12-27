import { useI18n } from "@core/i18n/useI18n";
import type { ComparisonCandidate } from "@core/state/ComparisonProvider";
import {
  EngineeringTable,
  type EngineeringTableColumn,
  MicroLedStatus,
  ReadoutDisplay,
  renderBidiProse,
  SegmentedControl,
  StandardBadge,
  SurfaceCard,
  TechValue,
  UnitInput,
} from "@core/ui";
import { SaveToProjectButton } from "@core/workbench";
import {
  calculateLmtd,
  decodeTemaCode,
  type LmtdFlowArrangement,
  type TemaFoulingEntry,
  type TemaFrontCode,
  type TemaRearCode,
  type TemaShellCode,
} from "@metra/engineering-core/plant-equipment";
import {
  TEMA_EXCHANGER_REF,
  VALIDATED_TEMA_CLASSES,
  VALIDATED_TEMA_FOULING,
  VALIDATED_TEMA_FRONT_HEADS,
  VALIDATED_TEMA_PRESETS,
  VALIDATED_TEMA_REAR_HEADS,
  VALIDATED_TEMA_SHELL_TYPES,
} from "@metra/standards-data/plant-equipment";
import { useMemo } from "react";
import { PLANT_COPY } from "./copy";
import { TemaExchangerSvg } from "./TemaExchangerSvg";

export interface TemaFormState {
  front: TemaFrontCode;
  shell: TemaShellCode;
  rear: TemaRearCode;
  arrangement: LmtdFlowArrangement;
  tHotIn: string;
  tHotOut: string;
  tColdIn: string;
  tColdOut: string;
  ftFactor: string;
  heatDutyKw: string;
  overallU: string;
}

export interface TemaExchangerTabProps {
  readonly form: TemaFormState;
  readonly onChange: (next: TemaFormState) => void;
}

function buildFoulingCompareItem(row: TemaFoulingEntry): ComparisonCandidate {
  return {
    id: row.id,
    moduleId: "plant-equipment",
    code: row.category.toUpperCase(),
    title: row.fluid,
    standardRef: TEMA_EXCHANGER_REF,
    properties: [
      {
        key: "rfSi",
        label: { fa: "مقاومت رسوب SI", en: "Fouling R_f (SI)" },
        value: `${row.rfSi} m²·K/W`,
        isCode: true,
      },
      {
        key: "rfImp",
        label: { fa: "مقاومت رسوب Imperial", en: "Fouling R_f (Imp)" },
        value: `${row.rfImp} h·ft²·°F/BTU`,
        isCode: true,
      },
      {
        key: "notes",
        label: { fa: "یادداشت طراحی", en: "Design Note" },
        value: row.notes,
      },
    ],
  };
}

export function TemaExchangerTab({ form, onChange }: TemaExchangerTabProps) {
  const { t, isRtl } = useI18n();
  const code = `${form.front}${form.shell}${form.rear}`;
  const decoded = useMemo(() => decodeTemaCode(code), [code]);

  const frontPart = VALIDATED_TEMA_FRONT_HEADS.find((p) => p.code === form.front);
  const shellPart = VALIDATED_TEMA_SHELL_TYPES.find((p) => p.code === form.shell);
  const rearPart = VALIDATED_TEMA_REAR_HEADS.find((p) => p.code === form.rear);

  const lmtdAnyEmpty =
    form.tHotIn.trim() === "" ||
    form.tHotOut.trim() === "" ||
    form.tColdIn.trim() === "" ||
    form.tColdOut.trim() === "";

  const lmtdResult = useMemo(() => {
    if (lmtdAnyEmpty) return null;
    return calculateLmtd({
      tHotIn: form.tHotIn,
      tHotOut: form.tHotOut,
      tColdIn: form.tColdIn,
      tColdOut: form.tColdOut,
      flowArrangement: form.arrangement,
      ftFactor: form.ftFactor,
      heatDutyKw: form.heatDutyKw,
      overallU: form.overallU,
    });
  }, [form, lmtdAnyEmpty]);

  const fieldError = (field: string): string | undefined => {
    if (!lmtdResult || lmtdResult.ok) return undefined;
    if (lmtdResult.field !== field) return undefined;
    if (lmtdResult.error === "invalid-number") return t(PLANT_COPY.common.errorInvalidNumber);
    if (lmtdResult.error === "must-be-positive") return t(PLANT_COPY.common.errorMustBePositive);
    if (lmtdResult.error === "hot-must-cool") {
      return isRtl
        ? "دمای خروجی گرم باید کمتر از دمای ورودی گرم باشد."
        : "Hot outlet temperature must be lower than hot inlet.";
    }
    if (lmtdResult.error === "cold-must-heat") {
      return isRtl
        ? "دمای خروجی سرد باید بیشتر از دمای ورودی سرد باشد."
        : "Cold outlet temperature must be higher than cold inlet.";
    }
    if (lmtdResult.error === "invalid-ft-factor") {
      return isRtl
        ? "ضریب F_t باید در بازه 0.50 تا 1.00 باشد."
        : "F_t must be between 0.50 and 1.00.";
    }
    return undefined;
  };

  const foulingColumns: readonly EngineeringTableColumn<TemaFoulingEntry>[] = useMemo(
    () => [
      {
        id: "fluid",
        header: isRtl ? "سیال فرآیندی" : "Process Fluid",
        render: (r) => renderBidiProse(t(r.fluid), isRtl),
        sortValue: (r) => r.fluid.en,
        widthClass: "min-w-[14rem]",
      },
      {
        id: "rfSi",
        header: isRtl ? "ضریب R_f (m²·K/W)" : "R_f (m²·K/W)",
        render: (r) => <TechValue>{r.rfSi}</TechValue>,
        sortValue: (r) => Number(r.rfSi),
      },
      {
        id: "rfImp",
        header: isRtl ? "ضریب R_f (h·ft²·°F/BTU)" : "R_f (h·ft²·°F/BTU)",
        render: (r) => <TechValue>{r.rfImp}</TechValue>,
        sortValue: (r) => Number(r.rfImp),
      },
      {
        id: "notes",
        header: isRtl ? "یادداشت" : "Notes",
        render: (r) => (
          <span className="text-xs text-ink-muted">{renderBidiProse(t(r.notes), isRtl)}</span>
        ),
      },
    ],
    [isRtl, t],
  );

  const warningText = (w: string): string => {
    if (w === "c-with-fixed-rear") {
      return isRtl
        ? "هشدار سازگاری: هد جلو C معمولاً با هد عقب ثابت (L/M/N) استفاده نمی‌شود."
        : "Compatibility note: Front head C is not normally paired with fixed rear heads (L/M/N).";
    }
    if (w === "n-with-removable-rear") {
      return isRtl
        ? "هشدار سازگاری: هد جلو N برای تیوب‌شیت ثابت است و با هد عقب متحرک/U-Tube سازگار نیست."
        : "Compatibility note: Fixed front head N is incompatible with removable/U-tube rear heads.";
    }
    if (w === "kettle-fixed-rear") {
      return isRtl
        ? "هشدار سازگاری: ریبویلر کتری (شل K) معمولاً نیازمند باندل متحرک (U/S/T/P) است."
        : "Compatibility note: Kettle shell K normally requires a removable bundle (U/S/T/P).";
    }
    return isRtl
      ? "توجه: در شل دوپاس F آب‌بندی بافل طولی در باندل متحرک حساس است."
      : "Note: Longitudinal baffle sealing requires careful design in removable F-shells.";
  };

  return (
    <div className="flex flex-col gap-5">
      <SurfaceCard
        code={`TEMA ${code}`}
        title={t(PLANT_COPY.tema.decoderTitle)}
        subtitle={t(PLANT_COPY.tema.decoderSubtitle)}
        headerAction={<StandardBadge refData={TEMA_EXCHANGER_REF} />}
      >
        <div className="flex flex-col gap-4">
          {/* Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-ink-muted">
              {t(PLANT_COPY.tema.presetsLabel)}
            </span>
            {VALIDATED_TEMA_PRESETS.map((preset) => (
              <button
                key={preset.code}
                type="button"
                onClick={() =>
                  onChange({
                    ...form,
                    front: preset.code[0] as TemaFrontCode,
                    shell: preset.code[1] as TemaShellCode,
                    rear: preset.code[2] as TemaRearCode,
                  })
                }
                className={`metra-border rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  code === preset.code
                    ? "border-accent bg-accent text-accent-fg"
                    : "border-border bg-surface-elevated text-ink hover:border-border-strong"
                }`}
              >
                <TechValue>{preset.code}</TechValue>
              </button>
            ))}
          </div>

          {/* 3-letter selectors locked left-to-right to match SVG anatomy */}
          <div dir="ltr" className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <label
              dir={isRtl ? "rtl" : "ltr"}
              className="flex flex-col gap-1.5 text-xs font-medium text-ink-muted"
            >
              <span>{t(PLANT_COPY.tema.frontLabel)}</span>
              <select
                value={form.front}
                onChange={(e) => onChange({ ...form, front: e.target.value as TemaFrontCode })}
                aria-label="TEMA Front Head"
                className="metra-border h-10 rounded-md border-border bg-surface px-2.5 text-sm text-ink"
              >
                {VALIDATED_TEMA_FRONT_HEADS.map((p) => (
                  <option key={p.code} value={p.code}>
                    {`\u2066${p.code}\u2069 — ${t(p.title)}`}
                  </option>
                ))}
              </select>
            </label>
            <label
              dir={isRtl ? "rtl" : "ltr"}
              className="flex flex-col gap-1.5 text-xs font-medium text-ink-muted"
            >
              <span>{t(PLANT_COPY.tema.shellLabel)}</span>
              <select
                value={form.shell}
                onChange={(e) => onChange({ ...form, shell: e.target.value as TemaShellCode })}
                aria-label="TEMA Shell Type"
                className="metra-border h-10 rounded-md border-border bg-surface px-2.5 text-sm text-ink"
              >
                {VALIDATED_TEMA_SHELL_TYPES.map((p) => (
                  <option key={p.code} value={p.code}>
                    {`\u2066${p.code}\u2069 — ${t(p.title)}`}
                  </option>
                ))}
              </select>
            </label>
            <label
              dir={isRtl ? "rtl" : "ltr"}
              className="flex flex-col gap-1.5 text-xs font-medium text-ink-muted"
            >
              <span>{t(PLANT_COPY.tema.rearLabel)}</span>
              <select
                value={form.rear}
                onChange={(e) => onChange({ ...form, rear: e.target.value as TemaRearCode })}
                aria-label="TEMA Rear Head"
                className="metra-border h-10 rounded-md border-border bg-surface px-2.5 text-sm text-ink"
              >
                {VALIDATED_TEMA_REAR_HEADS.map((p) => (
                  <option key={p.code} value={p.code}>
                    {`\u2066${p.code}\u2069 — ${t(p.title)}`}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <TemaExchangerSvg front={form.front} shell={form.shell} rear={form.rear} />

          {/* Decoded summary locked left-to-right to match SVG anatomy */}
          <div dir="ltr" className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div
              dir={isRtl ? "rtl" : "ltr"}
              className="metra-border rounded-lg border-border bg-surface-elevated p-3"
            >
              <div className="text-xs font-semibold text-ink">
                <TechValue>{form.front}</TechValue> — {frontPart ? t(frontPart.title) : ""}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                {frontPart ? renderBidiProse(t(frontPart.notes), isRtl) : ""}
              </p>
            </div>
            <div
              dir={isRtl ? "rtl" : "ltr"}
              className="metra-border rounded-lg border-border bg-surface-elevated p-3"
            >
              <div className="text-xs font-semibold text-ink">
                <TechValue>{form.shell}</TechValue> — {shellPart ? t(shellPart.title) : ""}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                {shellPart ? renderBidiProse(t(shellPart.notes), isRtl) : ""}
              </p>
            </div>
            <div
              dir={isRtl ? "rtl" : "ltr"}
              className="metra-border rounded-lg border-border bg-surface-elevated p-3"
            >
              <div className="text-xs font-semibold text-ink">
                <TechValue>{form.rear}</TechValue> — {rearPart ? t(rearPart.title) : ""}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                {rearPart ? renderBidiProse(t(rearPart.notes), isRtl) : ""}
              </p>
            </div>
          </div>

          {decoded.ok && (
            <div className="flex flex-wrap items-center gap-3">
              <MicroLedStatus
                status={decoded.removableBundle ? "nominal" : "idle"}
                label={
                  decoded.removableBundle
                    ? t(PLANT_COPY.tema.removableYes)
                    : t(PLANT_COPY.tema.removableNo)
                }
              />
              {decoded.warnings.map((w) => (
                <span
                  key={w}
                  className="metra-border rounded-md border-status-warn bg-surface-elevated px-2.5 py-1 text-xs text-status-warn"
                >
                  {renderBidiProse(warningText(w), isRtl)}
                </span>
              ))}
            </div>
          )}

          {/* TEMA Mechanical Classes (R / C / B) */}
          <div className="metra-border-t border-border pt-4">
            <div className="mb-2 text-xs font-semibold text-ink">
              {renderBidiProse(t(PLANT_COPY.tema.classesTitle), isRtl)}
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {VALIDATED_TEMA_CLASSES.map((cls) => (
                <div
                  key={cls.code}
                  className="metra-border rounded-lg border-border bg-surface-elevated p-3"
                >
                  <div className="text-xs font-semibold text-accent">
                    {renderBidiProse(t(cls.title), isRtl)}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-ink">
                    {renderBidiProse(t(cls.scope), isRtl)}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
                    {renderBidiProse(t(cls.typicalUse), isRtl)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </SurfaceCard>

      {/* LMTD Calculator */}
      <SurfaceCard
        code="LMTD"
        title={t(PLANT_COPY.tema.lmtdTitle)}
        subtitle={t(PLANT_COPY.tema.lmtdSubtitle)}
        headerAction={
          <SaveToProjectButton
            dataTestId="save-calc-tema"
            disabled={!lmtdResult?.ok}
            buildPayload={() => {
              if (!lmtdResult?.ok) return null;
              return {
                moduleId: "plant-equipment",
                toolTitle: {
                  fa: `مبدل حرارتی TEMA ${code} و LMTD`,
                  en: `TEMA ${code} Exchanger & LMTD`,
                },
                route: `/plant-equipment?tab=tema&code=${code}`,
                standardRefs: [TEMA_EXCHANGER_REF],
                inputs: [
                  {
                    label: { fa: "کد TEMA", en: "TEMA Code" },
                    value: code,
                    isCode: true,
                  },
                  {
                    label: { fa: "گرم (ورودی/خروجی)", en: "Hot (In / Out)" },
                    value: `${form.tHotIn} → ${form.tHotOut}`,
                    unit: "°C",
                    isCode: true,
                  },
                  {
                    label: { fa: "سرد (ورودی/خروجی)", en: "Cold (In / Out)" },
                    value: `${form.tColdIn} → ${form.tColdOut}`,
                    unit: "°C",
                    isCode: true,
                  },
                  {
                    label: { fa: "ضریب F_t", en: "Factor F_t" },
                    value: lmtdResult.ftFactor,
                    isCode: true,
                  },
                ],
                outputs: [
                  {
                    label: { fa: "LMTD", en: "LMTD" },
                    value: lmtdResult.lmtdC,
                    unit: "°C",
                    isCode: true,
                  },
                  {
                    label: { fa: "LMTD تصحیح‌شده", en: "Corrected LMTD" },
                    value: lmtdResult.correctedLmtdC,
                    unit: "°C",
                    highlight: true,
                    isCode: true,
                  },
                  ...(lmtdResult.requiredAreaM2
                    ? [
                        {
                          label: { fa: "سطح لازم (A)", en: "Required Area (A)" },
                          value: lmtdResult.requiredAreaM2,
                          unit: "m²",
                          highlight: true,
                          isCode: true,
                        },
                      ]
                    : []),
                ],
                verdict: lmtdResult.lowFtWarning
                  ? {
                      status: "warning",
                      label: { fa: "ضریب F_t پایین (< 0.75)", en: "Low F_t (< 0.75)" },
                    }
                  : undefined,
              };
            }}
          />
        }
      >
        <div className="flex flex-col gap-4">
          <SegmentedControl
            ariaLabel={t(PLANT_COPY.tema.arrangement)}
            value={form.arrangement}
            onChange={(val) => onChange({ ...form, arrangement: val as LmtdFlowArrangement })}
            options={[
              { value: "counter", label: t(PLANT_COPY.tema.counter) },
              { value: "parallel", label: t(PLANT_COPY.tema.parallel) },
            ]}
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <UnitInput
              inputTestId="lmtd-th-in"
              label={t(PLANT_COPY.tema.tHotIn)}
              value={form.tHotIn}
              onChange={(v) => onChange({ ...form, tHotIn: v })}
              unit="°C"
              error={fieldError("tHotIn")}
            />
            <UnitInput
              inputTestId="lmtd-th-out"
              label={t(PLANT_COPY.tema.tHotOut)}
              value={form.tHotOut}
              onChange={(v) => onChange({ ...form, tHotOut: v })}
              unit="°C"
              error={fieldError("tHotOut")}
            />
            <UnitInput
              inputTestId="lmtd-tc-in"
              label={t(PLANT_COPY.tema.tColdIn)}
              value={form.tColdIn}
              onChange={(v) => onChange({ ...form, tColdIn: v })}
              unit="°C"
              error={fieldError("tColdIn")}
            />
            <UnitInput
              inputTestId="lmtd-tc-out"
              label={t(PLANT_COPY.tema.tColdOut)}
              value={form.tColdOut}
              onChange={(v) => onChange({ ...form, tColdOut: v })}
              unit="°C"
              error={fieldError("tColdOut")}
            />
            <UnitInput
              inputTestId="lmtd-ft"
              label={t(PLANT_COPY.tema.ftFactor)}
              value={form.ftFactor}
              onChange={(v) => onChange({ ...form, ftFactor: v })}
              error={fieldError("ftFactor")}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <UnitInput
              inputTestId="lmtd-duty"
              label={t(PLANT_COPY.tema.heatDutyKw)}
              value={form.heatDutyKw}
              onChange={(v) => onChange({ ...form, heatDutyKw: v })}
              unit="kW"
              error={fieldError("heatDutyKw")}
            />
            <UnitInput
              inputTestId="lmtd-u"
              label={t(PLANT_COPY.tema.overallU)}
              value={form.overallU}
              onChange={(v) => onChange({ ...form, overallU: v })}
              unit="W/(m²·K)"
              error={fieldError("overallU")}
            />
          </div>

          {lmtdResult && !lmtdResult.ok && !lmtdResult.field && (
            <div
              role="alert"
              className="metra-border rounded-md border-status-danger bg-surface-elevated px-3 py-2 text-xs text-status-danger"
            >
              {renderBidiProse(
                isRtl
                  ? "خطای ترمودینامیکی: تقاطع دمایی ناممکن است (ΔT_1 یا ΔT_2 ≤ 0)."
                  : "Thermodynamic error: impossible temperature cross (ΔT_1 or ΔT_2 ≤ 0).",
                isRtl,
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <ReadoutDisplay
              label={isRtl ? "ΔT_1" : "ΔT_1"}
              value={lmtdResult?.ok ? lmtdResult.dt1C : "—"}
              unit="°C"
              status={lmtdResult?.ok ? "nominal" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              label={isRtl ? "ΔT_2" : "ΔT_2"}
              value={lmtdResult?.ok ? lmtdResult.dt2C : "—"}
              unit="°C"
              status={lmtdResult?.ok ? "nominal" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              label="LMTD"
              value={lmtdResult?.ok ? lmtdResult.lmtdC : "—"}
              unit="°C"
              status={lmtdResult?.ok ? "nominal" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              label={isRtl ? "LMTD تصحیح‌شده (F_t × LMTD)" : "Corrected LMTD (F_t × LMTD)"}
              value={lmtdResult?.ok ? lmtdResult.correctedLmtdC : "—"}
              unit="°C"
              status={
                lmtdResult?.ok
                  ? lmtdResult.hasTemperatureCross || lmtdResult.lowFtWarning
                    ? "warning"
                    : "nominal"
                  : "idle"
              }
              size="sm"
            />
            <ReadoutDisplay
              label={isRtl ? "سطح انتقال حرارت لازم (A)" : "Required Area (A)"}
              value={lmtdResult?.ok && lmtdResult.requiredAreaM2 ? lmtdResult.requiredAreaM2 : "—"}
              unit={lmtdResult?.ok && lmtdResult.requiredAreaM2 ? "m²" : undefined}
              status={lmtdResult?.ok && lmtdResult.requiredAreaM2 ? "nominal" : "idle"}
              size="sm"
              dataTestId="lmtd-area-readout"
            />
          </div>

          {lmtdResult?.ok && lmtdResult.lowFtWarning && (
            <div
              data-testid="lmtd-low-ft-warning"
              className="metra-border rounded-md border-status-warn bg-surface-elevated px-3 py-2 text-xs text-status-warn"
            >
              {renderBidiProse(t(PLANT_COPY.tema.lowFtWarning), isRtl)}
            </div>
          )}

          {lmtdResult?.ok && lmtdResult.isEqualApproachLimit && (
            <p className="text-xs text-ink-muted">
              {renderBidiProse(t(PLANT_COPY.tema.equalLimitNote), isRtl)}
            </p>
          )}
          {lmtdResult?.ok && lmtdResult.hasTemperatureCross && (
            <div className="metra-border rounded-md border-status-warn bg-surface-elevated px-3 py-2 text-xs text-status-warn">
              {renderBidiProse(t(PLANT_COPY.tema.tempCrossWarning), isRtl)}
            </div>
          )}
        </div>
      </SurfaceCard>

      {/* Fouling Table with ComparisonDrawer */}
      <SurfaceCard
        code="RGP-T-2.4"
        title={t(PLANT_COPY.tema.foulingTitle)}
        subtitle={t(PLANT_COPY.tema.foulingSubtitle)}
        headerAction={<StandardBadge refData={TEMA_EXCHANGER_REF} />}
      >
        <EngineeringTable
          rows={VALIDATED_TEMA_FOULING}
          columns={foulingColumns}
          searchTextForRow={(r) =>
            `${r.fluid.fa} ${r.fluid.en} ${r.category} ${r.notes.fa} ${r.notes.en}`
          }
          searchPlaceholder={isRtl ? "جستجوی سیال..." : "Search fluid..."}
          enableCompare
          getCompareItem={buildFoulingCompareItem}
        />
      </SurfaceCard>
    </div>
  );
}
