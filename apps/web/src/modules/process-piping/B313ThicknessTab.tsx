import { useI18n } from "@core/i18n/useI18n";
import { navigateToRoute } from "@core/router/useHashRoute";
import {
  MicroLedStatus,
  ReadoutDisplay,
  renderBidiProse,
  renderScientificSymbol,
  StandardBadge,
  SurfaceCard,
  TechValue,
  UnitInput,
} from "@core/ui";
import { useUnitProfile } from "@core/units/UnitProfileProvider";
import { SaveToProjectButton } from "@core/workbench";
import { formatEngineering, normalizeNumericInput, tryDec } from "@metra/engineering-core";
import type { PipeEntry } from "@metra/engineering-core/mechanical";
import {
  B313_THICKNESS_REF,
  calculateB313WallThickness,
  getB313YCoefficient,
  interpolateB313AllowableStress,
} from "@metra/engineering-core/process-piping";
import {
  B313_MATERIALS_REF,
  findB313MaterialById,
  VALIDATED_B313_MATERIALS,
  VALIDATED_B313_QUALITY_FACTORS,
} from "@metra/standards-data/process-piping";
import { AlertTriangle, ArrowLeft, ArrowRight, Gauge } from "lucide-react";
import { useMemo } from "react";
import { PROCESS_PIPING_COPY } from "./copy";

export interface B313ThicknessFormState {
  materialId: string;
  npsId: string;
  designPressureBar: string;
  designTempC: string;
  qualityFactorE: string;
  weldFactorW: string;
  corrosionAllowanceMm: string;
  millTolerancePct: string;
}

export interface B313ThicknessTabProps {
  readonly form: B313ThicknessFormState;
  readonly pipes: readonly PipeEntry[];
  readonly onChange: (next: B313ThicknessFormState) => void;
  readonly onSendToHydrotest: (payload: {
    materialId: string;
    designPressureBar: string;
    designTempC: string;
    outsideDiameterMm: string;
    wallThicknessMm: string;
  }) => void;
}

export function B313ThicknessTab({
  form,
  pipes,
  onChange,
  onSendToHydrotest,
}: B313ThicknessTabProps) {
  const { t, isRtl } = useI18n();
  const { unitProfile } = useUnitProfile();
  const ForwardArrow = isRtl ? ArrowLeft : ArrowRight;

  const material = useMemo(
    () => findB313MaterialById(form.materialId) ?? VALIDATED_B313_MATERIALS[0],
    [form.materialId],
  );

  const selectedPipe = useMemo(
    () => pipes.find((p) => p.id === form.npsId) ?? pipes.find((p) => p.id === "nps-8") ?? pipes[0],
    [pipes, form.npsId],
  );

  const tempNorm = normalizeNumericInput(form.designTempC);
  const stressRes = useMemo(() => {
    if (!material || tempNorm === "") return null;
    return interpolateB313AllowableStress(material, tempNorm);
  }, [material, tempNorm]);

  const yCoeff = useMemo(() => {
    if (!material || tempNorm === "") return null;
    return getB313YCoefficient(material.steelClass, tempNorm);
  }, [material, tempNorm]);

  const thicknessRes = useMemo(() => {
    if (
      !material ||
      !selectedPipe ||
      !stressRes?.ok ||
      !yCoeff ||
      form.designPressureBar.trim() === "" ||
      form.qualityFactorE.trim() === ""
    ) {
      return null;
    }
    return calculateB313WallThickness({
      designPressureBar: form.designPressureBar,
      outsideDiameterMm: selectedPipe.odMm,
      allowableStressMpa: stressRes.stressMpa,
      qualityFactorE: form.qualityFactorE,
      weldFactorW: form.weldFactorW,
      yCoefficient: yCoeff,
      corrosionAllowanceMm: form.corrosionAllowanceMm,
      millTolerancePct: form.millTolerancePct,
      steelClass: material.steelClass,
      schedulesMm: selectedPipe.schedulesMm,
    });
  }, [
    material,
    selectedPipe,
    stressRes,
    yCoeff,
    form.designPressureBar,
    form.qualityFactorE,
    form.weldFactorW,
    form.corrosionAllowanceMm,
    form.millTolerancePct,
  ]);

  const fieldError = (field: string): string | undefined => {
    if (!thicknessRes || thicknessRes.ok || thicknessRes.field !== field) return undefined;
    switch (thicknessRes.error) {
      case "invalid-number":
        return t(PROCESS_PIPING_COPY.common.invalidNumber);
      case "must-be-positive":
        return t(PROCESS_PIPING_COPY.common.mustBePositive);
      case "out-of-range":
        return `${t(PROCESS_PIPING_COPY.common.outOfRange)}${thicknessRes.validRangeLabel ? ` (${thicknessRes.validRangeLabel})` : ""}.`;
    }
  };

  const tempError = useMemo(() => {
    if (!stressRes || stressRes.ok) return undefined;
    if (stressRes.error === "invalid-number") return t(PROCESS_PIPING_COPY.common.invalidNumber);
    return isRtl
      ? `دمای مجاز این گرید در جدول A-1 بازه ${stressRes.minTempC} تا ${stressRes.maxTempC} °C است.`
      : `Table A-1 temperature limit for this grade is ${stressRes.minTempC} to ${stressRes.maxTempC} °C.`;
  }, [stressRes, isRtl, t]);

  const result = thicknessRes?.ok ? thicknessRes : null;
  const hasThickWall = Boolean(result?.guardrails.includes("THICK_WALL_LIMIT"));
  const hasNoSchedule = Boolean(result?.guardrails.includes("NO_COMMERCIAL_SCHEDULE"));

  return (
    <div className="flex flex-col gap-5">
      <SurfaceCard
        code="B31.3 §304"
        title={t(PROCESS_PIPING_COPY.thickness.title)}
        subtitle={t(PROCESS_PIPING_COPY.thickness.subtitle)}
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <StandardBadge refData={B313_THICKNESS_REF} />
            <SaveToProjectButton
              dataTestId="save-calc-b313-thickness"
              disabled={!result || !material || !selectedPipe}
              buildPayload={() => {
                if (!result || !material || !selectedPipe || !stressRes?.ok || !yCoeff) return null;
                return {
                  moduleId: "process-piping",
                  toolTitle: {
                    fa: `ضخامت جداره B31.3 (${material.designation} · NPS ${selectedPipe.nps})`,
                    en: `B31.3 Wall Thickness (${material.designation} · NPS ${selectedPipe.nps})`,
                  },
                  route: "/process-piping?tab=thickness",
                  standardRefs: [B313_THICKNESS_REF, B313_MATERIALS_REF],
                  inputs: [
                    {
                      label: { fa: "گرید متریال", en: "Material Grade" },
                      value: material.designation,
                      isCode: true,
                    },
                    {
                      label: { fa: "سایز و قطر خارجی", en: "NPS / OD" },
                      value: `${selectedPipe.nps} (${selectedPipe.odMm})`,
                      unit: "mm",
                      isCode: true,
                    },
                    {
                      label: { fa: "فشار طراحی (P)", en: "Design Pressure (P)" },
                      value: form.designPressureBar,
                      unit: "bar",
                      isCode: true,
                    },
                    {
                      label: { fa: "دمای طراحی (T)", en: "Design Temp (T)" },
                      value: form.designTempC,
                      unit: "°C",
                      isCode: true,
                    },
                    {
                      label: { fa: "تنش مجاز (S)", en: "Allowable Stress (S)" },
                      value: stressRes.formatted,
                      unit: "MPa",
                      isCode: true,
                    },
                    {
                      label: { fa: "ضرایب E / W / Y", en: "Factors E / W / Y" },
                      value: `${form.qualityFactorE} / ${form.weldFactorW || "1.0"} / ${yCoeff.toDecimalPlaces(2).toString()}`,
                      isCode: true,
                    },
                  ],
                  outputs: [
                    {
                      label: { fa: "ضخامت فشاری (t)", en: "Pressure Thickness (t)" },
                      value: result.pressureThicknessFormatted,
                      unit: "mm",
                      isCode: true,
                    },
                    {
                      label: { fa: "ضخامت حداقل (tₘ)", en: "Min Required (tₘ)" },
                      value: result.minRequiredThicknessFormatted,
                      unit: "mm",
                      isCode: true,
                    },
                    {
                      label: { fa: "اسکژول انتخابی", en: "Selected Schedule" },
                      value: result.selectedSchedule
                        ? `Sch ${result.selectedSchedule} (${result.selectedWallFormatted} mm)`
                        : "—",
                      highlight: true,
                      isCode: true,
                    },
                    ...(result.nominalIdFormatted
                      ? [
                          {
                            label: { fa: "قطر داخلی نامی (ID)", en: "Nominal ID" },
                            value: result.nominalIdFormatted,
                            unit: "mm",
                            isCode: true,
                          },
                        ]
                      : []),
                    ...(result.mawpBarFormatted
                      ? [
                          {
                            label: { fa: "حداکثر فشار مجاز (MAWP)", en: "MAWP" },
                            value: result.mawpBarFormatted,
                            unit: "bar",
                            highlight: true,
                            isCode: true,
                          },
                        ]
                      : []),
                  ],
                  verdict: hasThickWall
                    ? {
                        status: "limit",
                        label: {
                          fa: "هشدار جداره ضخیم (t ≥ D/6)",
                          en: "Thick-wall limit (t ≥ D/6)",
                        },
                      }
                    : hasNoSchedule
                      ? {
                          status: "warning",
                          label: { fa: "اسکژول تجاری کافی نیست", en: "No commercial schedule" },
                        }
                      : {
                          status: "nominal",
                          label: { fa: "مطابق ASME B31.3 §304.1.2", en: "ASME B31.3 §304.1.2 OK" },
                        },
                };
              }}
            />
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          {/* Row 1: Material & NPS */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-ink-muted">
                {renderBidiProse(t(PROCESS_PIPING_COPY.common.material), isRtl)}
              </span>
              <select
                data-testid="b313-material-select"
                value={form.materialId}
                onChange={(e) => {
                  const nextMat = findB313MaterialById(e.target.value);
                  onChange({
                    ...form,
                    materialId: e.target.value,
                    qualityFactorE: nextMat?.defaultQualityFactorE ?? form.qualityFactorE,
                    millTolerancePct: nextMat?.defaultMillTolerancePct ?? form.millTolerancePct,
                  });
                }}
                className="metra-control-border border-border bg-surface-recessed h-[38px] rounded-[var(--radius-control)] px-2.5 text-xs font-medium text-ink outline-none focus:border-accent"
              >
                {VALIDATED_B313_MATERIALS.map((mat) => (
                  <option key={mat.id} value={mat.id}>
                    {`${mat.designation} — ${isRtl ? mat.title.fa : mat.title.en}`}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-ink-muted">
                {renderBidiProse(t(PROCESS_PIPING_COPY.common.nps), isRtl)}
              </span>
              <select
                data-testid="b313-nps-select"
                value={selectedPipe?.id ?? form.npsId}
                onChange={(e) => onChange({ ...form, npsId: e.target.value })}
                disabled={pipes.length === 0}
                className={`${pipes.length === 0 ? "" : "font-mono "}metra-control-border border-border bg-surface-recessed h-[38px] rounded-[var(--radius-control)] px-2.5 text-xs font-medium text-ink outline-none focus:border-accent`}
              >
                {pipes.length === 0 ? (
                  <option value="">{t(PROCESS_PIPING_COPY.common.loadingPipes)}</option>
                ) : (
                  pipes.map((p) => (
                    <option key={p.id} value={p.id}>
                      {`NPS ${p.nps} (DN ${p.dn}) — OD ${p.odMm} mm`}
                    </option>
                  ))
                )}
              </select>
            </label>
          </div>

          {/* Row 2: Design Inputs */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:items-start">
            <UnitInput
              inputTestId="b313-pressure-input"
              label={t(PROCESS_PIPING_COPY.thickness.designPressure)}
              value={form.designPressureBar}
              onChange={(v) => onChange({ ...form, designPressureBar: v })}
              unit="bar"
              placeholder="40"
              error={fieldError("designPressureBar")}
            />
            <UnitInput
              inputTestId="b313-temp-input"
              label={t(PROCESS_PIPING_COPY.thickness.designTemp)}
              value={form.designTempC}
              onChange={(v) => onChange({ ...form, designTempC: v })}
              unit="°C"
              placeholder="150"
              error={tempError}
            />
            <label className="flex flex-col gap-1.5 col-span-2 sm:col-span-1">
              <span className="text-xs leading-4 font-medium text-ink-muted">
                {renderBidiProse(t(PROCESS_PIPING_COPY.thickness.qualityFactor), isRtl)}
              </span>
              <select
                data-testid="b313-quality-select"
                value={form.qualityFactorE}
                onChange={(e) => onChange({ ...form, qualityFactorE: e.target.value })}
                className="metra-control-border border-border bg-surface-recessed h-[38px] rounded-[var(--radius-control)] px-2 text-xs font-medium text-ink outline-none focus:border-accent"
              >
                {VALIDATED_B313_QUALITY_FACTORS.map((qf) => (
                  <option key={qf.id} value={qf.factorE}>
                    {isRtl ? qf.label.fa : qf.label.en}
                  </option>
                ))}
              </select>
            </label>
            <UnitInput
              inputTestId="b313-w-input"
              label={t(PROCESS_PIPING_COPY.thickness.weldFactor)}
              value={form.weldFactorW}
              onChange={(v) => onChange({ ...form, weldFactorW: v })}
              placeholder="1.0"
              hint={t(PROCESS_PIPING_COPY.thickness.weldFactorHint)}
              error={fieldError("weldFactorW")}
            />
            <UnitInput
              inputTestId="b313-ca-input"
              label={t(PROCESS_PIPING_COPY.thickness.corrosionAllowance)}
              value={form.corrosionAllowanceMm}
              onChange={(v) => onChange({ ...form, corrosionAllowanceMm: v })}
              unit="mm"
              placeholder="3.0"
              error={fieldError("corrosionAllowanceMm")}
            />
            <UnitInput
              inputTestId="b313-tol-input"
              label={t(PROCESS_PIPING_COPY.thickness.millTolerance)}
              value={form.millTolerancePct}
              onChange={(v) => onChange({ ...form, millTolerancePct: v })}
              unit="%"
              placeholder="12.5"
              error={fieldError("millTolerancePct")}
            />
          </div>

          {/* Stress & Y Reference Strip */}
          {material ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-3 py-2 text-[11px]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-ink-muted">
                  {renderBidiProse(
                    `${isRtl ? "تنش مجاز" : "Allowable"} S = ${stressRes?.ok ? `${stressRes.formatted} MPa` : "—"}`,
                    isRtl,
                  )}
                </span>
                <span className="text-ink-subtle">·</span>
                <TechValue className="text-ink-muted">{`W = ${form.weldFactorW || "1.0"}`}</TechValue>
                <span className="text-ink-subtle">·</span>
                <TechValue className="text-ink-muted">{`Y = ${yCoeff ? yCoeff.toDecimalPlaces(2).toString() : "—"}`}</TechValue>
                <span className="text-ink-subtle">·</span>
                <TechValue className="text-ink-muted">
                  {renderScientificSymbol(`S_y = ${material.smysMpa} MPa`)}
                </TechValue>
                <span className="text-ink-subtle">·</span>
                <TechValue className="text-ink-muted">{`${material.minTempC}..${material.maxTempC} °C`}</TechValue>
              </div>
              <MicroLedStatus
                status={tempError ? "limit" : result ? "nominal" : "idle"}
                label={
                  tempError
                    ? isRtl
                      ? "خارج از محدوده دما"
                      : "Temp OOR"
                    : result
                      ? isRtl
                        ? "معتبر"
                        : "Valid"
                      : isRtl
                        ? "آماده"
                        : "Idle"
                }
              />
            </div>
          ) : null}

          {/* Guardrails */}
          {hasThickWall ? (
            <div
              role="alert"
              data-testid="b313-thick-wall-alert"
              className="flex items-start gap-2 rounded-[var(--radius-control)] metra-border border-status-danger bg-surface-elevated px-3 py-2 text-xs text-status-danger"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{renderBidiProse(t(PROCESS_PIPING_COPY.thickness.thickWallWarn), isRtl)}</span>
            </div>
          ) : null}

          {hasNoSchedule ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-[var(--radius-control)] metra-border border-status-warn bg-surface-elevated px-3 py-2 text-xs text-status-warn"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{renderBidiProse(t(PROCESS_PIPING_COPY.thickness.noScheduleWarn), isRtl)}</span>
            </div>
          ) : null}

          {/* Output Readouts */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            <ReadoutDisplay
              dataTestId="b313-out-t"
              label={isRtl ? "ضخامت فشاری (t)" : "Pressure Thickness (t)"}
              value={result ? result.pressureThicknessFormatted : "—"}
              unit={result ? "mm" : undefined}
              caption={
                result
                  ? `P/(S·E) = ${result.pOverSeFormatted}`
                  : t(PROCESS_PIPING_COPY.common.emptyHint)
              }
              status={result ? (hasThickWall ? "limit" : "nominal") : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              dataTestId="b313-out-tm"
              label={isRtl ? "ضخامت حداقل (t_m)" : "Min Required (t_m)"}
              value={result ? result.minRequiredThicknessFormatted : "—"}
              unit={result ? "mm" : undefined}
              caption={result ? `t + c (${form.corrosionAllowanceMm || "0"} mm)` : undefined}
              status={result ? "nominal" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              dataTestId="b313-out-treq"
              label={isRtl ? "ضخامت نامی موردنیاز (t_req)" : "Required Nominal (t_req)"}
              value={result ? result.requiredNominalThicknessFormatted : "—"}
              unit={result ? "mm" : undefined}
              caption={result ? `÷ (1 − ${form.millTolerancePct || "12.5"}%)` : undefined}
              status={result ? "nominal" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              dataTestId="b313-out-schedule"
              label={isRtl ? "اسکژول تجاری پیشنهادی" : "Auto-Selected Schedule"}
              value={result?.selectedSchedule ? `Sch ${result.selectedSchedule}` : "—"}
              caption={
                result?.selectedWallFormatted
                  ? `${isRtl ? "ضخامت نامی" : "Nom. Wall"}: ${result.selectedWallFormatted} mm`
                  : undefined
              }
              status={result?.selectedSchedule ? "nominal" : hasNoSchedule ? "warning" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              dataTestId="b313-out-id"
              label={isRtl ? "قطر داخلی نامی (ID)" : "Nominal Inside Dia. (ID)"}
              value={result?.nominalIdFormatted ?? "—"}
              unit={result?.nominalIdFormatted ? "mm" : undefined}
              status={result?.nominalIdFormatted ? "nominal" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              dataTestId="b313-out-mawp"
              label={isRtl ? "حداکثر فشار مجاز (MAWP)" : "MAWP @ Design Temp"}
              value={result?.mawpBarFormatted ?? "—"}
              unit={result?.mawpBarFormatted ? "bar" : undefined}
              caption={result?.mawpPsiFormatted ? `${result.mawpPsiFormatted} psi` : undefined}
              status={result?.mawpBarFormatted ? "nominal" : "idle"}
              size="sm"
            />
          </div>

          {/* Global Unit Profile Secondary Readout */}
          {result && unitProfile !== "metric-bar" ? (
            <div
              data-testid="b313-unit-profile-cue"
              className="rounded-[var(--radius-control)] metra-border border-accent/40 bg-accent-soft px-3 py-1.5 text-[11px] text-ink"
            >
              {(() => {
                if (unitProfile === "si") {
                  return renderBidiProse(
                    `SI: P = ${result.pressureMpa.toDecimalPlaces(2).toString()} MPa${result.mawpBar ? ` · MAWP = ${result.mawpBar.div("10").toDecimalPlaces(2).toString()} MPa` : ""}`,
                    isRtl,
                  );
                }
                const tIn = formatEngineering(result.requiredNominalThicknessMm.div("25.4"), {
                  decimalPlaces: 3,
                  trimTrailingZeros: false,
                });
                const pPsi = formatEngineering(
                  tryDec(normalizeNumericInput(form.designPressureBar))?.div(
                    "0.06894757293168361",
                  ) ?? 0,
                  { decimalPlaces: 1, trimTrailingZeros: true },
                );
                return renderBidiProse(
                  `US Imperial: P = ${pPsi} psi · t_req = ${tIn} in${result.mawpPsiFormatted ? ` · MAWP = ${result.mawpPsiFormatted} psi` : ""}`,
                  isRtl,
                );
              })()}
            </div>
          ) : null}

          {/* Pipeline Action Buttons */}
          {result && material && selectedPipe ? (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                data-testid="b313-send-to-hydrotest"
                onClick={() =>
                  onSendToHydrotest({
                    materialId: material.id,
                    designPressureBar: form.designPressureBar,
                    designTempC: form.designTempC,
                    outsideDiameterMm: selectedPipe.odMm,
                    wallThicknessMm:
                      result.selectedWallFormatted ?? result.requiredNominalThicknessFormatted,
                  })
                }
                className="metra-transition metra-control-border border-border bg-surface-recessed hover:border-accent text-ink inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-medium cursor-pointer"
              >
                <Gauge className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span>
                  {renderBidiProse(t(PROCESS_PIPING_COPY.thickness.sendHydrotest), isRtl)}
                </span>
              </button>

              {result.nominalIdFormatted ? (
                <button
                  type="button"
                  data-testid="pipeline-mod10-to-mod03"
                  onClick={() => {
                    const label = `NPS ${selectedPipe.nps}${result.selectedSchedule ? ` Sch ${result.selectedSchedule}` : ""}`;
                    navigateToRoute(
                      `/mechanical?tab=hydraulics&id=${encodeURIComponent(result.nominalIdFormatted ?? "")}&label=${encodeURIComponent(label)}`,
                    );
                  }}
                  className="metra-transition metra-control-border border-accent bg-accent text-accent-fg inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-medium cursor-pointer"
                >
                  <span>{renderBidiProse(t(PROCESS_PIPING_COPY.thickness.sendMod03), isRtl)}</span>
                  <ForwardArrow className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </SurfaceCard>
    </div>
  );
}
