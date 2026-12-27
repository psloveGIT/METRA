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
import { useUnitProfile } from "@core/units/UnitProfileProvider";
import { SaveToProjectButton } from "@core/workbench";
import { formatEngineering, normalizeNumericInput, tryDec } from "@metra/engineering-core";
import {
  type Api526OrificeEntry,
  calculatePsvGas,
  calculatePsvLiquid,
} from "@metra/engineering-core/plant-equipment";
import { API_526_REF, VALIDATED_API_526_ORIFICES } from "@metra/standards-data/plant-equipment";
import { useMemo } from "react";
import { PsvOrificeCutawaySvg } from "./components/PsvOrificeCutawaySvg";
import { PLANT_COPY } from "./copy";

export interface PsvFormState {
  service: "gas" | "liquid";
  // Gas fields
  massFlowKgH: string;
  setPressureBarg: string;
  overpressurePct: string;
  backPressureBarg: string;
  temperatureC: string;
  molarMass: string;
  kRatio: string;
  compressibilityZ: string;
  kdGas: string;
  kbGas: string;
  // Liquid fields
  flowLpm: string;
  specificGravity: string;
  kdLiquid: string;
  kwLiquid: string;
}

export interface PsvSizingTabProps {
  readonly form: PsvFormState;
  readonly onChange: (next: PsvFormState) => void;
  readonly initialOrifice?: string;
}

function buildOrificeCompareItem(row: Api526OrificeEntry): ComparisonCandidate {
  return {
    id: row.id,
    moduleId: "plant-equipment",
    code: `Orifice ${row.letter}`,
    title: {
      fa: `اوریفیس API 526 حرف ${row.letter}`,
      en: `API 526 Orifice ${row.letter}`,
    },
    standardRef: API_526_REF,
    properties: [
      {
        key: "areaMm2",
        label: { fa: "مساحت مؤثر (mm²)", en: "Effective Area (mm²)" },
        value: `${row.areaMm2} mm²`,
        isCode: true,
      },
      {
        key: "areaIn2",
        label: { fa: "مساحت مؤثر (in²)", en: "Effective Area (in²)" },
        value: `${row.areaIn2} in²`,
        isCode: true,
      },
      {
        key: "flange",
        label: { fa: "فلنج متداول", en: "Typical Flange" },
        value: row.typicalInletOutlet,
        isCode: true,
      },
      { key: "notes", label: { fa: "کاربرد", en: "Notes" }, value: row.notes },
    ],
  };
}

export function PsvSizingTab({ form, onChange, initialOrifice }: PsvSizingTabProps) {
  const { t, isRtl } = useI18n();
  const { unitProfile } = useUnitProfile();

  const gasEmpty =
    form.massFlowKgH.trim() === "" ||
    form.setPressureBarg.trim() === "" ||
    form.temperatureC.trim() === "" ||
    form.molarMass.trim() === "" ||
    form.kRatio.trim() === "";

  const liqEmpty =
    form.flowLpm.trim() === "" ||
    form.setPressureBarg.trim() === "" ||
    form.specificGravity.trim() === "";

  const gasRes = useMemo(() => {
    if (form.service !== "gas" || gasEmpty) return null;
    return calculatePsvGas(
      {
        massFlowKgH: form.massFlowKgH,
        setPressureBarg: form.setPressureBarg,
        overpressurePct: form.overpressurePct,
        backPressureBarg: form.backPressureBarg,
        temperatureC: form.temperatureC,
        molarMass: form.molarMass,
        kRatio: form.kRatio,
        compressibilityZ: form.compressibilityZ,
        kd: form.kdGas,
        kb: form.kbGas,
      },
      VALIDATED_API_526_ORIFICES,
    );
  }, [form, gasEmpty]);

  const liqRes = useMemo(() => {
    if (form.service !== "liquid" || liqEmpty) return null;
    return calculatePsvLiquid(
      {
        flowLpm: form.flowLpm,
        setPressureBarg: form.setPressureBarg,
        overpressurePct: form.overpressurePct,
        backPressureBarg: form.backPressureBarg,
        specificGravity: form.specificGravity,
        kd: form.kdLiquid,
        kw: form.kwLiquid,
      },
      VALIDATED_API_526_ORIFICES,
    );
  }, [form, liqEmpty]);

  const activeRes = form.service === "gas" ? gasRes : liqRes;

  const getFieldErr = (field: string): string | undefined => {
    if (!activeRes || activeRes.ok || activeRes.field !== field) return undefined;
    switch (activeRes.error) {
      case "invalid-number":
        return t(PLANT_COPY.common.errorInvalidNumber);
      case "must-be-positive":
        return t(PLANT_COPY.common.errorMustBePositive);
      case "must-be-non-negative":
        return t(PLANT_COPY.common.errorMustBeNonNegative);
      case "invalid-pressure-drop":
        return isRtl
          ? "فشار پشت شیر باید کمتر از فشار تخلیه باشد."
          : "Back pressure must be below relieving pressure.";
      case "invalid-k-ratio":
        return isRtl ? "نسبت گرمای ویژه k باید بین 1 تا 2 باشد." : "k ratio must be in (1, 2].";
      case "invalid-correction-factor":
        return isRtl ? "ضریب تصحیح باید در بازه (0, 1] باشد." : "Factor must be in (0, 1].";
    }
  };

  const columns: readonly EngineeringTableColumn<Api526OrificeEntry>[] = useMemo(
    () => [
      {
        id: "letter",
        header: isRtl ? "حرف اوریفیس" : "Orifice",
        render: (r) => <TechValue className="font-bold text-accent">{r.letter}</TechValue>,
        sortValue: (r) => Number(r.areaMm2),
      },
      {
        id: "areaMm2",
        header: isRtl ? "مساحت (mm²)" : "Area (mm²)",
        render: (r) => <TechValue>{r.areaMm2}</TechValue>,
        sortValue: (r) => Number(r.areaMm2),
      },
      {
        id: "areaIn2",
        header: isRtl ? "مساحت (in²)" : "Area (in²)",
        render: (r) => <TechValue>{r.areaIn2}</TechValue>,
        sortValue: (r) => Number(r.areaIn2),
      },
      {
        id: "flange",
        header: isRtl ? "فلنج متداول" : "Typical Flange",
        render: (r) => <TechValue>{r.typicalInletOutlet}</TechValue>,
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

  return (
    <div className="flex flex-col gap-5">
      <SurfaceCard
        code="API 520"
        title={t(PLANT_COPY.psv.title)}
        subtitle={t(PLANT_COPY.psv.subtitle)}
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <StandardBadge refData={API_526_REF} />
            <SaveToProjectButton
              dataTestId="save-calc-psv"
              disabled={!activeRes?.ok}
              buildPayload={() => {
                if (!activeRes?.ok) return null;
                return {
                  moduleId: "plant-equipment",
                  toolTitle: {
                    fa: `سایزینگ شیر اطمینان PSV (${form.service === "gas" ? "گاز/بخار" : "مایع"})`,
                    en: `PSV Sizing (${form.service === "gas" ? "Gas/Vapor" : "Liquid"})`,
                  },
                  route: "/plant-equipment?tab=psv",
                  standardRefs: [API_526_REF],
                  inputs: [
                    {
                      label: { fa: "فشار ست (P_set)", en: "Set Pressure" },
                      value: form.setPressureBarg,
                      unit: "bar(g)",
                      isCode: true,
                    },
                    {
                      label: { fa: "فشار پشت شیر", en: "Back Pressure" },
                      value: form.backPressureBarg || "0",
                      unit: "bar(g)",
                      isCode: true,
                    },
                  ],
                  outputs: [
                    {
                      label: { fa: "مساحت لازم", en: "Required Area" },
                      value: activeRes.requiredAreaMm2,
                      unit: "mm²",
                      highlight: true,
                      isCode: true,
                    },
                    {
                      label: { fa: "اوریفیس API 526", en: "API 526 Orifice" },
                      value: activeRes.selectedOrifice
                        ? `${activeRes.selectedOrifice.letter} (${activeRes.selectedOrifice.areaMm2} mm²)`
                        : "> T",
                      highlight: true,
                      isCode: true,
                    },
                  ],
                  verdict:
                    activeRes.highBackpressureAdvisory !== "none"
                      ? {
                          status: "warning",
                          label: {
                            fa: "فشار پشت بالا — بررسی K_b / K_w",
                            en: "High backpressure — verify K_b / K_w",
                          },
                        }
                      : undefined,
                };
              }}
            />
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          <SegmentedControl
            ariaLabel={isRtl ? "فاز سیال تخلیه" : "Relief Fluid Phase"}
            value={form.service}
            onChange={(v) => onChange({ ...form, service: v as "gas" | "liquid" })}
            options={[
              { value: "gas", label: t(PLANT_COPY.psv.serviceGas) },
              { value: "liquid", label: t(PLANT_COPY.psv.serviceLiquid) },
            ]}
          />

          {form.service === "gas" ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              <UnitInput
                inputTestId="psv-mass-flow"
                label={isRtl ? "دبی جرمی (W)" : "Mass Flow (W)"}
                value={form.massFlowKgH}
                onChange={(v) => onChange({ ...form, massFlowKgH: v })}
                unit="kg/h"
                error={getFieldErr("massFlowKgH")}
              />
              <UnitInput
                inputTestId="psv-set-pressure"
                label={isRtl ? "فشار ست (P_set)" : "Set Pressure (P_set)"}
                value={form.setPressureBarg}
                onChange={(v) => onChange({ ...form, setPressureBarg: v })}
                unit="bar(g)"
                error={getFieldErr("setPressureBarg")}
              />
              <UnitInput
                inputTestId="psv-overpressure"
                label={isRtl ? "اضافه‌فشار" : "Overpressure"}
                value={form.overpressurePct}
                onChange={(v) => onChange({ ...form, overpressurePct: v })}
                unit="%"
                error={getFieldErr("overpressurePct")}
              />
              <UnitInput
                inputTestId="psv-backpressure"
                label={isRtl ? "فشار پشت شیر" : "Back Pressure"}
                value={form.backPressureBarg}
                onChange={(v) => onChange({ ...form, backPressureBarg: v })}
                unit="bar(g)"
                error={getFieldErr("backPressureBarg")}
              />
              <UnitInput
                inputTestId="psv-temp"
                label={isRtl ? "دمای تخلیه" : "Relieving Temp"}
                value={form.temperatureC}
                onChange={(v) => onChange({ ...form, temperatureC: v })}
                unit="°C"
                error={getFieldErr("temperatureC")}
              />
              <UnitInput
                inputTestId="psv-molar"
                label={isRtl ? "جرم مولی (M)" : "Molar Mass (M)"}
                value={form.molarMass}
                onChange={(v) => onChange({ ...form, molarMass: v })}
                unit="kg/kmol"
                error={getFieldErr("molarMass")}
              />
              <UnitInput
                inputTestId="psv-k"
                label={isRtl ? "نسبت k (Cp/Cv)" : "Ratio k (Cp/Cv)"}
                value={form.kRatio}
                onChange={(v) => onChange({ ...form, kRatio: v })}
                error={getFieldErr("kRatio")}
              />
              <UnitInput
                inputTestId="psv-z"
                label={isRtl ? "ضریب تراکم‌پذیری (Z)" : "Compressibility (Z)"}
                value={form.compressibilityZ}
                onChange={(v) => onChange({ ...form, compressibilityZ: v })}
                error={getFieldErr("compressibilityZ")}
              />
              <UnitInput
                inputTestId="psv-kd-gas"
                label={isRtl ? "ضریب تخلیه K_d" : "Discharge Coeff K_d"}
                value={form.kdGas}
                onChange={(v) => onChange({ ...form, kdGas: v })}
                error={getFieldErr("kd")}
              />
              <UnitInput
                inputTestId="psv-kb"
                label={isRtl ? "ضریب فشار پشت K_b" : "Backpressure K_b"}
                value={form.kbGas}
                onChange={(v) => onChange({ ...form, kbGas: v })}
                placeholder="1.0"
                error={getFieldErr("kb")}
              />
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <UnitInput
                  inputTestId="psv-vol-flow"
                  label={isRtl ? "دبی حجمی (Q)" : "Flow Rate (Q)"}
                  value={form.flowLpm}
                  onChange={(v) => onChange({ ...form, flowLpm: v })}
                  unit="L/min"
                  error={getFieldErr("flowLpm")}
                />
                <UnitInput
                  inputTestId="psv-set-pressure"
                  label={isRtl ? "فشار ست (P_set)" : "Set Pressure (P_set)"}
                  value={form.setPressureBarg}
                  onChange={(v) => onChange({ ...form, setPressureBarg: v })}
                  unit="bar(g)"
                  error={getFieldErr("setPressureBarg")}
                />
                <UnitInput
                  inputTestId="psv-overpressure"
                  label={isRtl ? "اضافه‌فشار" : "Overpressure"}
                  value={form.overpressurePct}
                  onChange={(v) => onChange({ ...form, overpressurePct: v })}
                  unit="%"
                  error={getFieldErr("overpressurePct")}
                />
                <UnitInput
                  inputTestId="psv-backpressure"
                  label={isRtl ? "فشار پشت شیر" : "Back Pressure"}
                  value={form.backPressureBarg}
                  onChange={(v) => onChange({ ...form, backPressureBarg: v })}
                  unit="bar(g)"
                  error={getFieldErr("backPressureBarg")}
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <UnitInput
                  inputTestId="psv-sg"
                  label={isRtl ? "وزن مخصوص (G)" : "Specific Gravity (G)"}
                  value={form.specificGravity}
                  onChange={(v) => onChange({ ...form, specificGravity: v })}
                  error={getFieldErr("specificGravity")}
                />
                <UnitInput
                  inputTestId="psv-kd-liq"
                  label={isRtl ? "ضریب تخلیه K_d" : "Discharge Coeff K_d"}
                  value={form.kdLiquid}
                  onChange={(v) => onChange({ ...form, kdLiquid: v })}
                  error={getFieldErr("kd")}
                />
                <UnitInput
                  inputTestId="psv-kw"
                  label={isRtl ? "ضریب فشار پشت K_w" : "Backpressure K_w"}
                  value={form.kwLiquid}
                  onChange={(v) => onChange({ ...form, kwLiquid: v })}
                  placeholder="1.0"
                  error={getFieldErr("kw")}
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <ReadoutDisplay
              label={isRtl ? "مساحت موردنیاز (mm²)" : "Required Area (mm²)"}
              value={activeRes?.ok ? activeRes.requiredAreaMm2 : "—"}
              unit="mm²"
              status={activeRes?.ok ? "nominal" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              label={isRtl ? "مساحت موردنیاز (in²)" : "Required Area (in²)"}
              value={activeRes?.ok ? activeRes.requiredAreaIn2 : "—"}
              unit="in²"
              status={activeRes?.ok ? "nominal" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              label={isRtl ? "اوریفیس پیشنهادی API 526" : "Selected API 526 Orifice"}
              value={
                activeRes?.ok
                  ? activeRes.selectedOrifice
                    ? activeRes.selectedOrifice.letter
                    : "> T"
                  : "—"
              }
              caption={
                activeRes?.ok && activeRes.selectedOrifice
                  ? `${activeRes.selectedOrifice.areaMm2} mm² · ${activeRes.selectedOrifice.typicalInletOutlet}`
                  : undefined
              }
              status={activeRes?.ok ? (activeRes.exceedsMaxOrifice ? "limit" : "nominal") : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              label={isRtl ? "درصد بهره‌برداری" : "Utilization"}
              value={
                activeRes?.ok && activeRes.selectedOrifice
                  ? activeRes.selectedOrifice.utilizationPct
                  : "—"
              }
              unit="%"
              status={
                activeRes?.ok && activeRes.selectedOrifice
                  ? Number(activeRes.selectedOrifice.utilizationPct) > 90
                    ? "warning"
                    : "nominal"
                  : "idle"
              }
              size="sm"
            />
          </div>

          {activeRes?.ok && activeRes.highBackpressureAdvisory !== "none" && (
            <div
              role="alert"
              data-testid="psv-backpressure-warning"
              className="metra-border rounded-md border-status-warn bg-surface-elevated px-3 py-2 text-xs text-status-warn"
            >
              {renderBidiProse(
                activeRes.highBackpressureAdvisory === "bellows-derating"
                  ? isRtl
                    ? `هشدار API 520: فشار پشت شیر برابر ${activeRes.backpressurePctOfSet}% فشار ست (> 30%) است در حالی که K_b/K_w = 1.0 وارد شده. برای شیر Conventional نامناسب است؛ ضریب تصحیح K_b/K_w از منحنی سازنده Balanced-Bellows یا شیر Pilot-Operated بررسی شود.`
                    : `API 520 Warning: Backpressure is ${activeRes.backpressurePctOfSet}% of set pressure (> 30%) with K_b/K_w = 1.0. Exceeds conventional PSV limits — enter OEM balanced-bellows K_b/K_w derating or evaluate a pilot-operated PSV.`
                  : isRtl
                    ? `توجه API 520: فشار پشت شیر برابر ${activeRes.backpressurePctOfSet}% فشار ست (> 10%) است با K_b/K_w = 1.0. محدودیت شیر Conventional (≤ 10%) رد شده؛ از شیر Balanced-Bellows (با منحنی K_b/K_w) یا Pilot-Operated استفاده شود.`
                    : `API 520 Advisory: Backpressure is ${activeRes.backpressurePctOfSet}% of set pressure (> 10%) with K_b/K_w = 1.0. Conventional PSV limit (≤ 10%) exceeded — verify balanced-bellows K_b/K_w curve or pilot-operated PSV.`,
                isRtl,
              )}
            </div>
          )}

          <p className="text-[11px] leading-relaxed text-ink-muted">
            {renderBidiProse(
              isRtl
                ? "مفروضات: K_c = 1.0 (بدون دیسک انفجاری در بالادست) و K_v = 1.0 (مایع غیرگرانرو). در رژیم زیربحرانی گاز (Eq. 11) ضریب F_2 جایگزین K_b می‌شود تا از دوبارشماری جلوگیری شود."
                : "Assumptions: K_c = 1.0 (no upstream rupture disk) and K_v = 1.0 (non-viscous liquid). In subcritical gas flow (Eq. 11), F_2 replaces K_b (no double-counting).",
              isRtl,
            )}
          </p>

          {activeRes?.ok && activeRes.exceedsMaxOrifice && (
            <div
              role="alert"
              data-testid="psv-exceeds-max-alert"
              className="metra-border rounded-md border-status-danger bg-surface-elevated px-3 py-2 text-xs text-status-danger"
            >
              {renderBidiProse(
                isRtl
                  ? "مساحت موردنیاز بیش از بزرگ‌ترین اوریفیس استاندارد API 526 (T = 16774 mm²) است؛ نصب چند شیر اطمینان موازی بررسی شود."
                  : "Required area exceeds a single standard API 526 Orifice T (16774 mm²); evaluate multiple parallel relief valves.",
                isRtl,
              )}
            </div>
          )}

          {form.service === "gas" && gasRes?.ok && (
            <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
              <MicroLedStatus
                status={gasRes.flowRegime === "critical" ? "nominal" : "warning"}
                label={
                  gasRes.flowRegime === "critical"
                    ? isRtl
                      ? "جریان بحرانی (Choked / Critical)"
                      : "Critical (Choked) Flow"
                    : isRtl
                      ? "جریان زیربحرانی (Subcritical)"
                      : "Subcritical Flow"
                }
              />
              <span>
                {renderBidiProse(
                  `C_SI = ${gasRes.cCoefficientSi} · C_US = ${gasRes.cCoefficientUs} · r_c = ${gasRes.criticalPressureRatio} · P_2/P_1 = ${gasRes.actualPressureRatio}`,
                  isRtl,
                )}
              </span>
            </div>
          )}

          {activeRes?.ok && unitProfile !== "metric-bar" ? (
            <div
              data-testid="plant-unit-profile-cue"
              className="rounded-[var(--radius-control)] metra-border border-accent/40 bg-accent-soft px-3 py-1.5 text-[11px] text-ink"
            >
              {(() => {
                const pSet = tryDec(normalizeNumericInput(form.setPressureBarg));
                if (!pSet) return null;
                return renderBidiProse(
                  unitProfile === "si"
                    ? `SI: P_set = ${formatEngineering(pSet.times("100"), { decimalPlaces: 1, trimTrailingZeros: true })} kPa(g) · A_req = ${activeRes.requiredAreaMm2} mm²`
                    : `US Imperial: P_set = ${formatEngineering(pSet.times("14.503773773"), { decimalPlaces: 1, trimTrailingZeros: true })} psig · A_req = ${activeRes.requiredAreaIn2} in²`,
                  isRtl,
                );
              })()}
            </div>
          ) : null}

          <PsvOrificeCutawaySvg
            orificeLetter={
              activeRes?.ok
                ? activeRes.selectedOrifice
                  ? activeRes.selectedOrifice.letter
                  : "> T"
                : "D–T"
            }
            areaMm2={activeRes?.ok ? activeRes.selectedOrifice?.areaMm2 : undefined}
            setPressureBarg={form.setPressureBarg}
            service={form.service}
            flowRegime={form.service === "gas" && gasRes?.ok ? gasRes.flowRegime : undefined}
          />
        </div>
      </SurfaceCard>

      <SurfaceCard
        code="API 526"
        title={t(PLANT_COPY.psv.orificeTitle)}
        subtitle={
          isRtl
            ? "امکان مقایسه جانبی اوریفیس‌ها در سینی مقایسه"
            : "Compare standard orifice capacities side-by-side"
        }
        headerAction={<StandardBadge refData={API_526_REF} />}
      >
        <EngineeringTable
          rows={VALIDATED_API_526_ORIFICES}
          columns={columns}
          searchTextForRow={(r) =>
            `${r.letter} ${r.typicalInletOutlet} ${r.notes.fa} ${r.notes.en}`
          }
          initialQuery={initialOrifice ?? ""}
          searchPlaceholder={isRtl ? "جستجوی حرف اوریفیس..." : "Search orifice letter..."}
          enableCompare
          getCompareItem={buildOrificeCompareItem}
        />
      </SurfaceCard>
    </div>
  );
}
