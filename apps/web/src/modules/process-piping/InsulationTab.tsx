import { useI18n } from "@core/i18n/useI18n";
import {
  ReadoutDisplay,
  renderBidiProse,
  StandardBadge,
  SurfaceCard,
  TechValue,
  UnitInput,
} from "@core/ui";
import { useUnitProfile } from "@core/units/UnitProfileProvider";
import { SaveToProjectButton } from "@core/workbench";
import type { PipeEntry } from "@metra/engineering-core/mechanical";
import {
  ASTM_C680_REF,
  ASTM_C1055_REF,
  calculateAstmC680Insulation,
} from "@metra/engineering-core/process-piping";
import {
  findInsulationMaterialById,
  INSULATION_MATERIALS_REF,
  VALIDATED_INSULATION_MATERIALS,
  VALIDATED_JACKETING_EMISSIVITIES,
} from "@metra/standards-data/process-piping";
import { AlertTriangle } from "lucide-react";
import { useMemo } from "react";
import { InsulatedPipeSectionSvg } from "./components/InsulatedPipeSectionSvg";
import { PROCESS_PIPING_COPY } from "./copy";

export interface InsulationFormState {
  pipeOdMm: string;
  processTempC: string;
  ambientTempC: string;
  windSpeedMs: string;
  relativeHumidityPct: string;
  materialId: string;
  thicknessMm: string;
  jacketingId: string;
  pipeLengthM: string;
}

export interface InsulationTabProps {
  readonly form: InsulationFormState;
  readonly pipes: readonly PipeEntry[];
  readonly onChange: (next: InsulationFormState) => void;
}

export function InsulationTab({ form, pipes, onChange }: InsulationTabProps) {
  const { t, isRtl } = useI18n();
  const { unitProfile } = useUnitProfile();

  const material = useMemo(
    () => findInsulationMaterialById(form.materialId) ?? VALIDATED_INSULATION_MATERIALS[0],
    [form.materialId],
  );

  const jacket = useMemo(
    () =>
      VALIDATED_JACKETING_EMISSIVITIES.find((j) => j.id === form.jacketingId) ??
      VALIDATED_JACKETING_EMISSIVITIES[0],
    [form.jacketingId],
  );

  const insRes = useMemo(() => {
    if (
      !material ||
      !jacket ||
      form.pipeOdMm.trim() === "" ||
      form.processTempC.trim() === "" ||
      form.ambientTempC.trim() === "" ||
      form.thicknessMm.trim() === ""
    ) {
      return null;
    }
    return calculateAstmC680Insulation({
      outsideDiameterMm: form.pipeOdMm,
      processTempC: form.processTempC,
      ambientTempC: form.ambientTempC,
      windSpeedMs: form.windSpeedMs,
      relativeHumidityPct: form.relativeHumidityPct,
      insulationThicknessMm: form.thicknessMm,
      jacketingEmissivity: jacket.emissivity,
      pipeLengthM: form.pipeLengthM,
      material,
    });
  }, [
    material,
    jacket,
    form.pipeOdMm,
    form.processTempC,
    form.ambientTempC,
    form.windSpeedMs,
    form.relativeHumidityPct,
    form.thicknessMm,
    form.pipeLengthM,
  ]);

  const fieldError = (field: string): string | undefined => {
    if (!insRes || insRes.ok || insRes.field !== field) return undefined;
    switch (insRes.error) {
      case "invalid-number":
        return t(PROCESS_PIPING_COPY.common.invalidNumber);
      case "must-be-positive":
        return t(PROCESS_PIPING_COPY.common.mustBePositive);
      case "out-of-range":
        return `${t(PROCESS_PIPING_COPY.common.outOfRange)}${insRes.validRangeLabel ? ` (${insRes.validRangeLabel})` : ""}.`;
    }
  };

  const result = insRes?.ok ? insRes : null;
  const hasBurnHazard = Boolean(result?.guardrails.includes("BURN_HAZARD_60C"));
  const hasCondRisk = Boolean(result?.guardrails.includes("CONDENSATION_RISK"));
  const hasTempOor = Boolean(result?.guardrails.includes("INSULATION_TEMP_OOR"));

  return (
    <div className="flex flex-col gap-5">
      <SurfaceCard
        code="ASTM C680"
        title={t(PROCESS_PIPING_COPY.insulation.title)}
        subtitle={t(PROCESS_PIPING_COPY.insulation.subtitle)}
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <StandardBadge refData={ASTM_C680_REF} />
            <StandardBadge refData={ASTM_C1055_REF} compact />
            <SaveToProjectButton
              dataTestId="save-calc-insulation"
              disabled={!result || !material || !jacket}
              buildPayload={() => {
                if (!result || !material || !jacket) return null;
                return {
                  moduleId: "process-piping",
                  toolTitle: {
                    fa: `عایق حرارتی ASTM C680 (${material.designation})`,
                    en: `ASTM C680 Insulation (${material.designation})`,
                  },
                  route: "/process-piping?tab=insulation",
                  standardRefs: [ASTM_C680_REF, INSULATION_MATERIALS_REF],
                  inputs: [
                    {
                      label: { fa: "عایق", en: "Insulation" },
                      value: `${material.designation} (${form.thicknessMm} mm)`,
                      isCode: true,
                    },
                    {
                      label: { fa: "دمای سیال / محیط", en: "Process / Ambient Temp" },
                      value: `${form.processTempC} / ${form.ambientTempC}`,
                      unit: "°C",
                      isCode: true,
                    },
                    {
                      label: { fa: "قطر خارجی لوله (D)", en: "Pipe OD (D)" },
                      value: form.pipeOdMm,
                      unit: "mm",
                      isCode: true,
                    },
                    {
                      label: { fa: "جکت (ε)", en: "Jacketing (ε)" },
                      value: jacket.emissivity,
                      isCode: true,
                    },
                  ],
                  outputs: [
                    {
                      label: { fa: "دمای سطح جکت (Tₛ)", en: "Surface Temp (Tₛ)" },
                      value: result.surfaceTempFormatted,
                      unit: "°C",
                      highlight: true,
                      isCode: true,
                    },
                    {
                      label: { fa: "تلفات حرارتی خطی", en: "Linear Heat Rate" },
                      value: result.linearHeatFluxFormatted,
                      unit: "W/m",
                      isCode: true,
                    },
                    {
                      label: { fa: "کاهش تلفات", en: "Energy Savings" },
                      value: `${result.heatLossReductionFormatted}%`,
                      highlight: true,
                      isCode: true,
                    },
                  ],
                  verdict: hasBurnHazard
                    ? {
                        status: "limit",
                        label: { fa: "خطر سوختگی (> 60 °C)", en: "Burn hazard (> 60 °C)" },
                      }
                    : hasCondRisk
                      ? {
                          status: "limit",
                          label: { fa: "خطر میعان سطحی", en: "Condensation risk" },
                        }
                      : {
                          status: "nominal",
                          label: { fa: "ایمن مطابق ASTM C1055", en: "Safe per ASTM C1055" },
                        },
                };
              }}
            />
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          {/* Material & Jacketing */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-ink-muted">
                {renderBidiProse(t(PROCESS_PIPING_COPY.insulation.material), isRtl)}
              </span>
              <select
                data-testid="ins-material-select"
                value={form.materialId}
                onChange={(e) => onChange({ ...form, materialId: e.target.value })}
                className="metra-control-border border-border bg-surface-recessed h-[38px] rounded-[var(--radius-control)] px-2.5 text-xs font-medium text-ink outline-none focus:border-accent"
              >
                {VALIDATED_INSULATION_MATERIALS.map((mat) => (
                  <option key={mat.id} value={mat.id}>
                    {`${isRtl ? mat.title.fa : mat.title.en} (${mat.minTempC}..${mat.maxTempC} °C)`}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-ink-muted">
                {renderBidiProse(t(PROCESS_PIPING_COPY.insulation.jacketing), isRtl)}
              </span>
              <select
                data-testid="ins-jacket-select"
                value={form.jacketingId}
                onChange={(e) => onChange({ ...form, jacketingId: e.target.value })}
                className="metra-control-border border-border bg-surface-recessed h-[38px] rounded-[var(--radius-control)] px-2.5 text-xs font-medium text-ink outline-none focus:border-accent"
              >
                {VALIDATED_JACKETING_EMISSIVITIES.map((j) => (
                  <option key={j.id} value={j.id}>
                    {isRtl ? j.title.fa : j.title.en}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Numeric Inputs */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 md:items-start">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs leading-4 font-medium text-ink-muted">
                {renderBidiProse(t(PROCESS_PIPING_COPY.common.nps), isRtl)}
              </span>
              <select
                value={pipes.find((p) => p.odMm === form.pipeOdMm)?.id ?? ""}
                onChange={(e) => {
                  const found = pipes.find((p) => p.id === e.target.value);
                  if (found) onChange({ ...form, pipeOdMm: found.odMm });
                }}
                className="metra-control-border border-border bg-surface-recessed h-[38px] rounded-[var(--radius-control)] px-2 text-xs text-ink outline-none focus:border-accent"
              >
                <option value="">{isRtl ? "سفارشی" : "Custom"}</option>
                {pipes.map((p) => (
                  <option key={p.id} value={p.id}>
                    {`NPS ${p.nps} (${p.odMm} mm)`}
                  </option>
                ))}
              </select>
            </label>
            <UnitInput
              inputTestId="ins-od-input"
              label={t(PROCESS_PIPING_COPY.common.customOd)}
              value={form.pipeOdMm}
              onChange={(v) => onChange({ ...form, pipeOdMm: v })}
              unit="mm"
              error={fieldError("outsideDiameterMm")}
            />
            <UnitInput
              inputTestId="ins-tp-input"
              label={t(PROCESS_PIPING_COPY.insulation.processTemp)}
              value={form.processTempC}
              onChange={(v) => onChange({ ...form, processTempC: v })}
              unit="°C"
              error={fieldError("processTempC")}
            />
            <UnitInput
              inputTestId="ins-ta-input"
              label={t(PROCESS_PIPING_COPY.insulation.ambientTemp)}
              value={form.ambientTempC}
              onChange={(v) => onChange({ ...form, ambientTempC: v })}
              unit="°C"
              error={fieldError("ambientTempC")}
            />
            <UnitInput
              inputTestId="ins-thickness-input"
              label={t(PROCESS_PIPING_COPY.insulation.thickness)}
              value={form.thicknessMm}
              onChange={(v) => onChange({ ...form, thicknessMm: v })}
              unit="mm"
              error={fieldError("insulationThicknessMm")}
            />
            <UnitInput
              inputTestId="ins-wind-input"
              label={t(PROCESS_PIPING_COPY.insulation.windSpeed)}
              value={form.windSpeedMs}
              onChange={(v) => onChange({ ...form, windSpeedMs: v })}
              unit="m/s"
              error={fieldError("windSpeedMs")}
            />
            <UnitInput
              inputTestId="ins-rh-input"
              label={t(PROCESS_PIPING_COPY.insulation.rh)}
              value={form.relativeHumidityPct}
              onChange={(v) => onChange({ ...form, relativeHumidityPct: v })}
              unit="%"
              error={fieldError("relativeHumidityPct")}
            />
            <UnitInput
              inputTestId="ins-length-input"
              label={t(PROCESS_PIPING_COPY.insulation.pipeLength)}
              value={form.pipeLengthM}
              onChange={(v) => onChange({ ...form, pipeLengthM: v })}
              unit="m"
              error={fieldError("pipeLengthM")}
            />
          </div>

          {/* Standard Thickness Quick Pills */}
          {material ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-ink-subtle me-1">
                {isRtl ? "ضخامت تجاری:" : "Commercial:"}
              </span>
              {material.standardThicknessesMm.map((thk) => {
                const active = form.thicknessMm.trim() === thk;
                return (
                  <button
                    key={thk}
                    type="button"
                    onClick={() => onChange({ ...form, thicknessMm: thk })}
                    className={`metra-transition metra-control-border rounded-[var(--radius-control)] px-2 py-0.5 text-[11px] cursor-pointer ${
                      active
                        ? "border-accent bg-accent text-accent-fg font-semibold"
                        : "border-border bg-surface-recessed text-ink-muted hover:text-ink"
                    }`}
                  >
                    <TechValue>{`${thk} mm`}</TechValue>
                  </button>
                );
              })}
            </div>
          ) : null}

          {/* Guardrails */}
          {hasBurnHazard ? (
            <div
              role="alert"
              data-testid="insulation-burn-guardrail"
              className="flex items-start gap-2 rounded-[var(--radius-control)] metra-border border-status-danger bg-surface-elevated px-3 py-2 text-xs text-status-danger"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{renderBidiProse(t(PROCESS_PIPING_COPY.insulation.burnGuardrail), isRtl)}</span>
            </div>
          ) : null}

          {hasCondRisk ? (
            <div
              role="alert"
              data-testid="insulation-condensation-guardrail"
              className="flex items-start gap-2 rounded-[var(--radius-control)] metra-border border-status-warn bg-surface-elevated px-3 py-2 text-xs text-status-warn"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {renderBidiProse(t(PROCESS_PIPING_COPY.insulation.condensationGuardrail), isRtl)}
              </span>
            </div>
          ) : null}

          {hasTempOor ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-[var(--radius-control)] metra-border border-status-warn bg-surface-elevated px-3 py-2 text-xs text-status-warn"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {renderBidiProse(t(PROCESS_PIPING_COPY.insulation.tempOorGuardrail), isRtl)}
              </span>
            </div>
          ) : null}

          {/* Readouts */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <ReadoutDisplay
              dataTestId="ins-out-ts"
              label={isRtl ? "دمای سطح جکت (T_s)" : "Surface Temp (T_s)"}
              value={result ? result.surfaceTempFormatted : "—"}
              unit={result ? "°C" : undefined}
              caption={
                result
                  ? `${result.surfaceTempFFormatted} °F`
                  : t(PROCESS_PIPING_COPY.common.emptyHint)
              }
              status={result ? (hasBurnHazard || hasCondRisk ? "limit" : "nominal") : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              dataTestId="ins-out-q"
              label={isRtl ? "تلفات حرارتی خطی" : "Linear Heat Loss/Gain"}
              value={result ? result.linearHeatFluxFormatted : "—"}
              unit={result ? "W/m" : undefined}
              caption={
                result
                  ? `${result.totalHeatLossKwFormatted} kW (${form.pipeLengthM || "10"} m)`
                  : undefined
              }
              status={result ? "nominal" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              dataTestId="ins-out-savings"
              label={isRtl ? "کاهش تلفات نسبت به بدون عایق" : "Heat Loss Reduction"}
              value={result ? `${result.heatLossReductionFormatted}%` : "—"}
              caption={result ? `Bare: ${result.bareHeatFluxFormatted} W/m` : undefined}
              status={result ? "nominal" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              dataTestId="ins-out-rec"
              label={isRtl ? "حداقل ضخامت ایمن پیشنهادی" : "Min Safe Thickness"}
              value={result?.recommendedMinThicknessMm ? result.recommendedMinThicknessMm : "—"}
              unit={result?.recommendedMinThicknessMm ? "mm" : undefined}
              caption={result ? `T_dew = ${result.dewPointFormatted} °C` : undefined}
              status={result?.recommendedMinThicknessMm ? "nominal" : "idle"}
              size="sm"
            />
          </div>

          {result && unitProfile !== "metric-bar" ? (
            <div className="rounded-[var(--radius-control)] metra-border border-accent/40 bg-accent-soft px-3 py-1.5 text-[11px] text-ink">
              {renderBidiProse(
                unitProfile === "si"
                  ? `SI: T_s = ${result.surfaceTempC.plus("273.15").toDecimalPlaces(1).toString()} K · k = ${result.conductivityFormatted} W/(m·K)`
                  : `US Imperial: T_s = ${result.surfaceTempFFormatted} °F · q = ${result.linearHeatFluxBtuFtFormatted} BTU/(h·ft)`,
                isRtl,
              )}
            </div>
          ) : null}

          {result ? (
            <div className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-3">
              <InsulatedPipeSectionSvg
                pipeOdMm={form.pipeOdMm}
                insulationThicknessMm={form.thicknessMm}
                outerDiameterMm={result.outerDiameterFormatted}
                processTempC={form.processTempC}
                surfaceTempC={result.surfaceTempFormatted}
                serviceDirection={result.serviceDirection}
                hasBurnHazard={hasBurnHazard}
                hasCondensationRisk={hasCondRisk}
              />
            </div>
          ) : null}
        </div>
      </SurfaceCard>
    </div>
  );
}
