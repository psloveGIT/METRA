import { useI18n } from "@core/i18n/useI18n";
import {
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
import { formatEngineering, normalizeNumericInput } from "@metra/engineering-core";
import {
  B313_PRESSURE_TEST_REF,
  calculateB313PressureTest,
  interpolateB313AllowableStress,
  type PressureTestMode,
} from "@metra/engineering-core/process-piping";
import {
  findB313MaterialById,
  VALIDATED_B313_MATERIALS,
} from "@metra/standards-data/process-piping";
import { AlertTriangle } from "lucide-react";
import { useMemo } from "react";
import { PROCESS_PIPING_COPY } from "./copy";

export interface PressureTestFormState {
  mode: PressureTestMode;
  materialId: string;
  designPressureBar: string;
  designTempC: string;
  testTempC: string;
  outsideDiameterMm: string;
  wallThicknessMm: string;
  staticHeadElevationM: string;
}

export interface PressureTestTabProps {
  readonly form: PressureTestFormState;
  readonly onChange: (next: PressureTestFormState) => void;
}

export function PressureTestTab({ form, onChange }: PressureTestTabProps) {
  const { t, isRtl } = useI18n();
  const { unitProfile } = useUnitProfile();

  const material = useMemo(
    () => findB313MaterialById(form.materialId) ?? VALIDATED_B313_MATERIALS[0],
    [form.materialId],
  );

  const sDesignRes = useMemo(() => {
    const raw = normalizeNumericInput(form.designTempC);
    if (!material || raw === "") return null;
    return interpolateB313AllowableStress(material, raw);
  }, [material, form.designTempC]);

  const sTestRes = useMemo(() => {
    const raw = normalizeNumericInput(form.testTempC);
    if (!material || raw === "") return null;
    return interpolateB313AllowableStress(material, raw);
  }, [material, form.testTempC]);

  const testRes = useMemo(() => {
    if (
      !material ||
      !sDesignRes?.ok ||
      !sTestRes?.ok ||
      form.designPressureBar.trim() === "" ||
      form.outsideDiameterMm.trim() === "" ||
      form.wallThicknessMm.trim() === ""
    ) {
      return null;
    }
    return calculateB313PressureTest({
      mode: form.mode,
      designPressureBar: form.designPressureBar,
      allowableStressDesignMpa: sDesignRes.stressMpa,
      allowableStressTestMpa: sTestRes.stressMpa,
      outsideDiameterMm: form.outsideDiameterMm,
      wallThicknessMm: form.wallThicknessMm,
      smysMpa: material.smysMpa,
      staticHeadElevationM: form.staticHeadElevationM,
    });
  }, [
    material,
    sDesignRes,
    sTestRes,
    form.mode,
    form.designPressureBar,
    form.outsideDiameterMm,
    form.wallThicknessMm,
    form.staticHeadElevationM,
  ]);

  const fieldError = (field: string): string | undefined => {
    if (!testRes || testRes.ok || testRes.field !== field) return undefined;
    switch (testRes.error) {
      case "invalid-number":
        return t(PROCESS_PIPING_COPY.common.invalidNumber);
      case "must-be-positive":
        return t(PROCESS_PIPING_COPY.common.mustBePositive);
      case "out-of-range":
        return `${t(PROCESS_PIPING_COPY.common.outOfRange)}${testRes.validRangeLabel ? ` (${testRes.validRangeLabel})` : ""}.`;
    }
  };

  const result = testRes?.ok ? testRes : null;
  const smysBarPct = result ? Math.min(100, Math.max(0, result.smysPct.toNumber())) : 0;
  const smysColorClass =
    result?.yieldStatus === "limit"
      ? "bg-status-danger"
      : result?.yieldStatus === "warning"
        ? "bg-status-warn"
        : "bg-status-ok";

  return (
    <div className="flex flex-col gap-5">
      <SurfaceCard
        code="B31.3 §345"
        title={t(PROCESS_PIPING_COPY.hydrotest.title)}
        subtitle={t(PROCESS_PIPING_COPY.hydrotest.subtitle)}
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <StandardBadge refData={B313_PRESSURE_TEST_REF} />
            <SaveToProjectButton
              dataTestId="save-calc-b313-test"
              disabled={!result || !material}
              buildPayload={() => {
                if (!result || !material) return null;
                return {
                  moduleId: "process-piping",
                  toolTitle: {
                    fa:
                      form.mode === "hydrostatic"
                        ? `هیدروتست ASME B31.3 (${material.designation})`
                        : `تست پنوماتیک ASME B31.3 (${material.designation})`,
                    en:
                      form.mode === "hydrostatic"
                        ? `ASME B31.3 Hydrostatic Test (${material.designation})`
                        : `ASME B31.3 Pneumatic Test (${material.designation})`,
                  },
                  route: "/process-piping?tab=hydrotest",
                  standardRefs: [B313_PRESSURE_TEST_REF],
                  inputs: [
                    {
                      label: { fa: "نوع آزمون", en: "Test Mode" },
                      value:
                        form.mode === "hydrostatic"
                          ? { fa: "هیدرواستاتیک (1.5×P)", en: "Hydrostatic (1.5×P)" }
                          : { fa: "پنوماتیک (1.1×P)", en: "Pneumatic (1.1×P)" },
                    },
                    {
                      label: { fa: "فشار طراحی (P)", en: "Design Pressure (P)" },
                      value: form.designPressureBar,
                      unit: "bar",
                      isCode: true,
                    },
                    {
                      label: { fa: "نسبت تنش (Sₜ / S)", en: "Stress Ratio (Sₜ / S)" },
                      value: result.appliedStressRatioFormatted,
                      isCode: true,
                    },
                    {
                      label: { fa: "ابعاد لوله (D × t)", en: "Pipe (D × t)" },
                      value: `${form.outsideDiameterMm} × ${form.wallThicknessMm}`,
                      unit: "mm",
                      isCode: true,
                    },
                  ],
                  outputs: [
                    {
                      label: { fa: "فشار گیج تست (Pₜ)", en: "Gauge Test Pressure (Pₜ)" },
                      value: result.gaugeTestPressureBarFormatted,
                      unit: "bar",
                      highlight: true,
                      isCode: true,
                    },
                    {
                      label: { fa: "فشار نقطه پایین (Pₜ low)", en: "Low-Point Pressure (Pₜ low)" },
                      value: result.lowPointTestPressureBarFormatted,
                      unit: "bar",
                      isCode: true,
                    },
                    {
                      label: { fa: "تنش حلقوی تست (σₕ)", en: "Hoop Stress (σₕ)" },
                      value: result.hoopStressMpaFormatted,
                      unit: "MPa",
                      isCode: true,
                    },
                    {
                      label: { fa: "درصد SMYS", en: "% SMYS" },
                      value: `${result.smysPctFormatted}%`,
                      highlight: result.yieldStatus !== "nominal",
                      isCode: true,
                    },
                  ],
                  verdict:
                    result.yieldStatus === "limit"
                      ? {
                          status: "limit",
                          label: { fa: "تجاوز از 100% SMYS", en: "Exceeds 100% SMYS" },
                        }
                      : result.yieldStatus === "warning"
                        ? {
                            status: "warning",
                            label: { fa: "بالای 90% SMYS", en: "Above 90% SMYS" },
                          }
                        : {
                            status: "nominal",
                            label: { fa: "ایمن (≤ 90% SMYS)", en: "Safe (≤ 90% SMYS)" },
                          },
                };
              }}
            />
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          <SegmentedControl<PressureTestMode>
            ariaLabel={isRtl ? "روش تست فشار" : "Pressure test mode"}
            dataTestId="b313-test-mode"
            value={form.mode}
            onChange={(mode) => onChange({ ...form, mode })}
            size="sm"
            options={[
              { value: "hydrostatic", label: t(PROCESS_PIPING_COPY.hydrotest.modeHydro) },
              { value: "pneumatic", label: t(PROCESS_PIPING_COPY.hydrotest.modePneumatic) },
            ]}
          />

          {form.mode === "pneumatic" ? (
            <div
              role="alert"
              data-testid="b313-pneumatic-warning"
              className="flex items-start gap-2 rounded-[var(--radius-control)] metra-border border-status-danger bg-surface-elevated px-3 py-2.5 text-xs font-medium text-status-danger"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {renderBidiProse(t(PROCESS_PIPING_COPY.hydrotest.pneumaticWarning), isRtl)}
              </span>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-ink-muted">
                {renderBidiProse(t(PROCESS_PIPING_COPY.common.material), isRtl)}
              </span>
              <select
                data-testid="b313-test-material"
                value={form.materialId}
                onChange={(e) => onChange({ ...form, materialId: e.target.value })}
                className="metra-control-border border-border bg-surface-recessed h-[38px] rounded-[var(--radius-control)] px-2.5 text-xs font-medium text-ink outline-none focus:border-accent"
              >
                {VALIDATED_B313_MATERIALS.map((mat) => (
                  <option key={mat.id} value={mat.id}>
                    {`${mat.designation} (SMYS = ${mat.smysMpa} MPa)`}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <UnitInput
                inputTestId="b313-test-td"
                label={t(PROCESS_PIPING_COPY.hydrotest.designTemp)}
                value={form.designTempC}
                onChange={(v) => onChange({ ...form, designTempC: v })}
                unit="°C"
                error={
                  sDesignRes && !sDesignRes.ok
                    ? isRtl
                      ? "دمای خارج از جدول A-1"
                      : "Outside Table A-1"
                    : undefined
                }
              />
              <UnitInput
                inputTestId="b313-test-tt"
                label={t(PROCESS_PIPING_COPY.hydrotest.testTemp)}
                value={form.testTempC}
                onChange={(v) => onChange({ ...form, testTempC: v })}
                unit="°C"
                error={
                  sTestRes && !sTestRes.ok
                    ? isRtl
                      ? "دمای خارج از جدول A-1"
                      : "Outside Table A-1"
                    : undefined
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:items-start">
            <UnitInput
              inputTestId="b313-test-p"
              label={t(PROCESS_PIPING_COPY.thickness.designPressure)}
              value={form.designPressureBar}
              onChange={(v) => onChange({ ...form, designPressureBar: v })}
              unit="bar"
              placeholder="40"
              error={fieldError("designPressureBar")}
            />
            <UnitInput
              inputTestId="b313-test-od"
              label={t(PROCESS_PIPING_COPY.hydrotest.od)}
              value={form.outsideDiameterMm}
              onChange={(v) => onChange({ ...form, outsideDiameterMm: v })}
              unit="mm"
              placeholder="219.1"
              error={fieldError("outsideDiameterMm")}
            />
            <UnitInput
              inputTestId="b313-test-wall"
              label={t(PROCESS_PIPING_COPY.hydrotest.wall)}
              value={form.wallThicknessMm}
              onChange={(v) => onChange({ ...form, wallThicknessMm: v })}
              unit="mm"
              placeholder="8.18"
              hint={t(PROCESS_PIPING_COPY.hydrotest.wallHint)}
              error={fieldError("wallThicknessMm")}
            />
            <UnitInput
              inputTestId="b313-test-dz"
              label={t(PROCESS_PIPING_COPY.hydrotest.staticHead)}
              value={form.staticHeadElevationM}
              onChange={(v) => onChange({ ...form, staticHeadElevationM: v })}
              unit="m"
              placeholder="0"
              disabled={form.mode === "pneumatic"}
              error={fieldError("staticHeadElevationM")}
            />
          </div>

          {result?.guardrails.includes("STRESS_RATIO_CAPPED_6_5") ? (
            <div className="rounded-[var(--radius-control)] metra-border border-status-warn bg-surface-elevated px-3 py-2 text-xs text-status-warn">
              {renderBidiProse(t(PROCESS_PIPING_COPY.hydrotest.ratioCapNotice), isRtl)}
            </div>
          ) : null}

          {result?.guardrails.includes("YIELD_EXCEEDED_100") ? (
            <div
              role="alert"
              data-testid="b313-yield-alert"
              className="flex items-start gap-2 rounded-[var(--radius-control)] metra-border border-status-danger bg-surface-elevated px-3 py-2 text-xs text-status-danger"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {renderBidiProse(t(PROCESS_PIPING_COPY.hydrotest.yieldExceeded100), isRtl)}
              </span>
            </div>
          ) : result?.guardrails.includes("YIELD_CAUTION_90") ? (
            <div
              role="alert"
              data-testid="b313-yield-alert"
              className="flex items-start gap-2 rounded-[var(--radius-control)] metra-border border-status-warn bg-surface-elevated px-3 py-2 text-xs text-status-warn"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{renderBidiProse(t(PROCESS_PIPING_COPY.hydrotest.yieldCaution90), isRtl)}</span>
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <ReadoutDisplay
              dataTestId="b313-test-out-pt"
              label={isRtl ? "فشار گیج تست (P_T)" : "Gauge Test Pressure (P_T)"}
              value={result ? result.gaugeTestPressureBarFormatted : "—"}
              unit={result ? "bar" : undefined}
              caption={
                result
                  ? `S_T/S = ${result.appliedStressRatioFormatted}`
                  : t(PROCESS_PIPING_COPY.common.emptyHint)
              }
              status={result ? "nominal" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              dataTestId="b313-test-out-plow"
              label={isRtl ? "فشار نقطه پایین (P_low)" : "Low-Point Pressure (P_low)"}
              value={result ? result.lowPointTestPressureBarFormatted : "—"}
              unit={result ? "bar" : undefined}
              caption={
                result
                  ? `+${result.staticHeadBarFormatted} bar (${result.lowPointTestPressurePsiFormatted} psi)`
                  : undefined
              }
              status={result ? "nominal" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              dataTestId="b313-test-out-hoop"
              label={isRtl ? "تنش حلقوی تست (σ_h)" : "Test Hoop Stress (σ_h)"}
              value={result ? result.hoopStressMpaFormatted : "—"}
              unit={result ? "MPa" : undefined}
              caption={material ? `S_y = ${material.smysMpa} MPa` : undefined}
              status={result ? result.yieldStatus : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              dataTestId="b313-test-out-smys"
              label={isRtl ? "درصد تنش تسلیم (% SMYS)" : "% SMYS Ratio"}
              value={result ? `${result.smysPctFormatted}%` : "—"}
              caption={
                result
                  ? result.yieldStatus === "limit"
                    ? "≥ 100% S_y"
                    : result.yieldStatus === "warning"
                      ? "> 90% S_y"
                      : "≤ 90% S_y"
                  : undefined
              }
              status={result ? result.yieldStatus : "idle"}
              size="sm"
            />
          </div>

          {/* % SMYS Progress Bar */}
          {result ? (
            <div className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-3">
              <div className="mb-1.5 flex items-center justify-between text-[11px]">
                <span className="font-medium text-ink">
                  {renderBidiProse(
                    isRtl ? "نسبت تنش حلقوی به SMYS" : "Hoop Stress vs. SMYS",
                    isRtl,
                  )}
                </span>
                <TechValue className="font-semibold text-ink">{`${result.smysPctFormatted}% SMYS`}</TechValue>
              </div>
              <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-surface metra-border border-border">
                <div
                  className={`h-full ${smysColorClass}`}
                  style={{ width: `${smysBarPct.toFixed(1)}%` }}
                />
                <div
                  aria-hidden="true"
                  title="90% SMYS"
                  className="absolute top-0 bottom-0 w-0.5 bg-status-warn"
                  style={{ insetInlineStart: "90%" }}
                />
              </div>
              {(() => {
                const millTolSmys = result.smysPct.div("0.875");
                const millTolFmt = formatEngineering(millTolSmys, {
                  decimalPlaces: 1,
                  trimTrailingZeros: false,
                });
                const isDanger = millTolSmys.gte("100");
                const isWarn = !isDanger && millTolSmys.gt("90");
                const toneClass = isDanger
                  ? "text-status-danger font-medium"
                  : isWarn
                    ? "text-status-warn font-medium"
                    : "text-ink-subtle";
                return (
                  <p
                    data-testid="b313-test-mill-tol-cue"
                    className={`mt-2 text-[11px] ${toneClass}`}
                  >
                    {renderBidiProse(
                      isRtl
                        ? `در ضخامت حداقل کارخانه (−12.5%): ${millTolFmt}% SMYS`
                        : `At −12.5% mill under-tolerance wall: ${millTolFmt}% SMYS`,
                      isRtl,
                    )}
                  </p>
                );
              })()}
            </div>
          ) : null}

          {result && unitProfile !== "metric-bar" ? (
            <div className="rounded-[var(--radius-control)] metra-border border-accent/40 bg-accent-soft px-3 py-1.5 text-[11px] text-ink">
              {renderBidiProse(
                unitProfile === "si"
                  ? `SI: P_T = ${result.gaugeTestPressureBar.div("10").toDecimalPlaces(2).toString()} MPa · P_low = ${result.lowPointTestPressureBar.div("10").toDecimalPlaces(2).toString()} MPa`
                  : `US Imperial: P_T = ${formatEngineering(result.gaugeTestPressureBar.div("0.06894757293168361"), { decimalPlaces: 1, trimTrailingZeros: true })} psi · P_low = ${result.lowPointTestPressurePsiFormatted} psi`,
                isRtl,
              )}
            </div>
          ) : null}
        </div>
      </SurfaceCard>
    </div>
  );
}
