import { useI18n } from "@core/i18n/useI18n";
import { navigateToRoute } from "@core/router/useHashRoute";
import {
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
import { dec, formatEngineering, normalizeNumericInput, tryDec } from "@metra/engineering-core";
import {
  API_RP_14E_STANDARD_REF,
  CV_PER_KV,
  calculateApiRp14eErosionalVelocity,
  calculateDarcyWeisbach,
  calculateValveCvKv,
  DARCY_STANDARD_REF,
  PIPE_ROUGHNESS_PRESETS,
  VALVE_CV_STANDARD_REF,
  type ValveSolveMode,
} from "@metra/engineering-core/mechanical";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useMemo } from "react";
import { HydraulicsCurveSvg } from "./components/HydraulicsCurveSvg";
import { MECHANICAL_COPY } from "./copy";

export type HydraulicSubTab = "darcy" | "valve";

export interface DarcyFormState {
  readonly flowM3PerH: string;
  readonly idMm: string;
  readonly lengthM: string;
  readonly roughnessMm: string;
  readonly densityKgM3: string;
  readonly viscosityCp: string;
  readonly minorLossK: string;
  readonly preloadedLabel: string;
}

export interface ValveFormState {
  readonly mode: ValveSolveMode;
  readonly flowM3PerH: string;
  readonly deltaPBar: string;
  readonly kv: string;
  readonly sg: string;
}

export interface HydraulicsValveTabProps {
  readonly subTab: HydraulicSubTab;
  readonly onSubTabChange: (sub: HydraulicSubTab) => void;
  readonly darcy: DarcyFormState;
  readonly onDarcyChange: (next: DarcyFormState) => void;
  readonly valve: ValveFormState;
  readonly onValveChange: (next: ValveFormState) => void;
}

export function HydraulicsValveTab({
  subTab,
  onSubTabChange,
  darcy,
  onDarcyChange,
  valve,
  onValveChange,
}: HydraulicsValveTabProps) {
  const { t, isRtl } = useI18n();
  const { unitProfile } = useUnitProfile();
  const ForwardArrow = isRtl ? ArrowLeft : ArrowRight;

  const darcyEmpty =
    darcy.flowM3PerH.trim() === "" ||
    darcy.idMm.trim() === "" ||
    darcy.lengthM.trim() === "" ||
    darcy.roughnessMm.trim() === "" ||
    darcy.densityKgM3.trim() === "" ||
    darcy.viscosityCp.trim() === "";

  const darcyResult = useMemo(() => {
    if (darcyEmpty) return null;
    return calculateDarcyWeisbach({
      flowM3PerH: darcy.flowM3PerH,
      idMm: darcy.idMm,
      lengthM: darcy.lengthM,
      roughnessMm: darcy.roughnessMm,
      densityKgM3: darcy.densityKgM3,
      dynamicViscosityCp: darcy.viscosityCp,
      minorLossK: darcy.minorLossK.trim() === "" ? "0" : darcy.minorLossK,
    });
  }, [darcyEmpty, darcy]);

  const darcyError =
    darcyResult && !darcyResult.ok
      ? darcyResult.error === "must-be-positive"
        ? t(MECHANICAL_COPY.mustBePositive)
        : t(MECHANICAL_COPY.invalidNumber)
      : undefined;

  const valveEmpty =
    valve.sg.trim() === "" ||
    (valve.mode === "cv-kv" && (valve.flowM3PerH.trim() === "" || valve.deltaPBar.trim() === "")) ||
    (valve.mode === "flow" && (valve.kv.trim() === "" || valve.deltaPBar.trim() === "")) ||
    (valve.mode === "delta-p" && (valve.flowM3PerH.trim() === "" || valve.kv.trim() === ""));

  const valveResult = useMemo(() => {
    if (valveEmpty) return null;
    return calculateValveCvKv({
      mode: valve.mode,
      flowM3PerH: valve.flowM3PerH,
      deltaPBar: valve.deltaPBar,
      kv: valve.kv,
      specificGravity: valve.sg,
    });
  }, [valveEmpty, valve]);

  const valveError =
    valveResult && !valveResult.ok
      ? valveResult.error === "must-be-positive"
        ? t(MECHANICAL_COPY.mustBePositive)
        : t(MECHANICAL_COPY.invalidNumber)
      : undefined;

  return (
    <div className="flex flex-col gap-4">
      <SegmentedControl<HydraulicSubTab>
        ariaLabel={isRtl ? "زیربخش‌های هیدرولیک" : "Hydraulics sub-sections"}
        value={subTab}
        onChange={onSubTabChange}
        size="sm"
        fullWidth
        options={[
          { value: "darcy", label: t(MECHANICAL_COPY.hydraulicSubTabs.darcy) },
          { value: "valve", label: t(MECHANICAL_COPY.hydraulicSubTabs.valve) },
        ]}
      />

      {subTab === "darcy" ? (
        <SurfaceCard
          code="CRANE TP-410"
          title={
            isRtl
              ? "افت فشار لوله با معادلات Darcy–Weisbach و Colebrook–White"
              : "Darcy–Weisbach & Colebrook–White Pressure Drop"
          }
          subtitle={
            darcy.preloadedLabel ? (
              isRtl ? (
                <>
                  قطر داخلی از <TechValue>{darcy.preloadedLabel}</TechValue> بارگذاری شد.
                </>
              ) : (
                <>
                  Pipe ID loaded from <TechValue>{darcy.preloadedLabel}</TechValue>.
                </>
              )
            ) : isRtl ? (
              "ΔP = f · (L/D) · (ρ·v²/2) • دقت همگرایی Colebrook–White < 10⁻¹²"
            ) : (
              "ΔP = f · (L/D) · (ρ·v²/2) • Colebrook–White convergence < 1e-12"
            )
          }
          headerAction={
            <div className="flex flex-wrap items-center gap-2">
              <StandardBadge refData={DARCY_STANDARD_REF} />
              <SaveToProjectButton
                dataTestId="save-calc-hydraulics"
                disabled={!darcyResult?.ok}
                buildPayload={() => {
                  if (!darcyResult?.ok) return null;
                  return {
                    moduleId: "mechanical",
                    toolTitle: {
                      fa: "افت فشار Darcy–Weisbach (Crane TP-410)",
                      en: "Darcy–Weisbach Pressure Drop (Crane TP-410)",
                    },
                    route: "/mechanical?tab=hydraulics&sub=darcy",
                    standardRefs: [DARCY_STANDARD_REF],
                    inputs: [
                      {
                        label: { fa: "دبی (Q)", en: "Flow (Q)" },
                        value: darcy.flowM3PerH,
                        unit: "m³/h",
                        isCode: true,
                      },
                      {
                        label: { fa: "قطر داخلی (ID)", en: "Pipe ID" },
                        value: darcy.idMm,
                        unit: "mm",
                        isCode: true,
                      },
                      {
                        label: { fa: "طول (L)", en: "Length (L)" },
                        value: darcy.lengthM,
                        unit: "m",
                        isCode: true,
                      },
                      {
                        label: { fa: "زبری (ε)", en: "Roughness (ε)" },
                        value: darcy.roughnessMm,
                        unit: "mm",
                        isCode: true,
                      },
                    ],
                    outputs: [
                      {
                        label: { fa: "افت فشار (ΔP)", en: "Pressure Drop (ΔP)" },
                        value: darcyResult.pressureDropBarFormatted,
                        unit: "bar",
                        highlight: true,
                        isCode: true,
                      },
                      {
                        label: { fa: "سرعت سیال (v)", en: "Velocity (v)" },
                        value: darcyResult.velocityFormatted,
                        unit: "m/s",
                        isCode: true,
                      },
                      {
                        label: { fa: "عدد رینولدز (R_e)", en: "Reynolds (R_e)" },
                        value: darcyResult.reynoldsFormatted,
                        isCode: true,
                      },
                      {
                        label: { fa: "ضریب اصطکاک (f)", en: "Friction Factor (f)" },
                        value: darcyResult.frictionFactorFormatted,
                        isCode: true,
                      },
                    ],
                    verdict: darcyResult.highVelocityWarning
                      ? {
                          status: "warning",
                          label: {
                            fa: "سرعت بالا (بیش از 3.0 m/s)",
                            en: "High velocity (> 3.0 m/s)",
                          },
                        }
                      : {
                          status: "nominal",
                          label: MECHANICAL_COPY.regime[darcyResult.regime],
                        },
                  };
                }}
              />
            </div>
          }
        >
          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            {PIPE_ROUGHNESS_PRESETS.map((preset) => {
              const parsedRoughness = tryDec(normalizeNumericInput(darcy.roughnessMm));
              const isActive = Boolean(parsedRoughness?.eq(dec(preset.roughnessMm)));
              return (
                <button
                  key={preset.id}
                  type="button"
                  data-testid={`roughness-preset-${preset.id}`}
                  aria-pressed={isActive}
                  onClick={() => onDarcyChange({ ...darcy, roughnessMm: preset.roughnessMm })}
                  className={`metra-control-border rounded-[var(--radius-control)] px-2.5 py-1 text-[11px] font-medium metra-transition cursor-pointer ${
                    isActive
                      ? "bg-accent text-accent-fg border-accent"
                      : "border-border bg-surface-recessed text-ink hover:border-accent"
                  }`.trim()}
                >
                  {renderBidiProse(
                    `${isRtl ? preset.labelFa : preset.labelEn} (${preset.roughnessMm} mm)`,
                    isRtl,
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 md:items-start">
              <UnitInput
                label={isRtl ? "دبی حجمی (Q)" : "Volumetric Flow (Q)"}
                value={darcy.flowM3PerH}
                onChange={(raw) => onDarcyChange({ ...darcy, flowM3PerH: raw })}
                unit="m³/h"
                placeholder="50"
                inputTestId="hyd-flow-input"
                hasError={Boolean(darcyError)}
              />
              <UnitInput
                label={isRtl ? "قطر داخلی لوله (ID)" : "Internal Diameter (ID)"}
                value={darcy.idMm}
                onChange={(raw) => onDarcyChange({ ...darcy, idMm: raw, preloadedLabel: "" })}
                unit="mm"
                placeholder="102.26"
                inputTestId="hyd-id-input"
                hasError={Boolean(darcyError)}
              />
              <UnitInput
                label={isRtl ? "طول معادل لوله (L)" : "Pipe Length (L)"}
                value={darcy.lengthM}
                onChange={(raw) => onDarcyChange({ ...darcy, lengthM: raw })}
                unit="m"
                placeholder="100"
                inputTestId="hyd-length-input"
                hasError={Boolean(darcyError)}
              />
              <UnitInput
                label={isRtl ? "زبری مطلق (ε)" : "Roughness (ε)"}
                value={darcy.roughnessMm}
                onChange={(raw) => onDarcyChange({ ...darcy, roughnessMm: raw })}
                unit="mm"
                placeholder="0.045"
                hasError={Boolean(darcyError)}
              />
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3 md:items-start">
              <UnitInput
                label={isRtl ? "چگالی سیال (ρ)" : "Fluid Density (ρ)"}
                value={darcy.densityKgM3}
                onChange={(raw) => onDarcyChange({ ...darcy, densityKgM3: raw })}
                unit="kg/m³"
                placeholder="998.2"
                hasError={Boolean(darcyError)}
              />
              <UnitInput
                label={isRtl ? "ویسکوزیته دینامیکی (µ)" : "Dynamic Viscosity (µ)"}
                value={darcy.viscosityCp}
                onChange={(raw) => onDarcyChange({ ...darcy, viscosityCp: raw })}
                unit="cP"
                placeholder="1.002"
                hasError={Boolean(darcyError)}
              />
              <UnitInput
                label={isRtl ? "افت موضعی (ΣK، اختیاری)" : "Minor Loss (ΣK, optional)"}
                value={darcy.minorLossK}
                onChange={(raw) => onDarcyChange({ ...darcy, minorLossK: raw })}
                placeholder="0"
                inputTestId="hyd-k-input"
                hasError={Boolean(darcyError)}
              />
            </div>
          </div>

          {darcyError ? (
            <p
              role="alert"
              className="mt-3 text-xs font-medium text-status-danger border border-status-danger/40 bg-status-danger/10 rounded-[var(--radius-control)] px-3 py-2"
            >
              {renderBidiProse(darcyError, isRtl)}
            </p>
          ) : null}

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <ReadoutDisplay
              label={isRtl ? "افت فشار (ΔP)" : "Pressure Drop (ΔP)"}
              value={darcyResult?.ok ? darcyResult.pressureDropBarFormatted : "—"}
              unit="bar"
              caption={
                darcyResult?.ok
                  ? `${darcyResult.pressureDropKpaFormatted} kPa • ${darcyResult.pressureDropPsiFormatted} psi`
                  : t(MECHANICAL_COPY.emptyHint)
              }
              status={darcyResult?.ok ? "nominal" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              label={isRtl ? "سرعت سیال (v)" : "Velocity (v)"}
              value={darcyResult?.ok ? darcyResult.velocityFormatted : "—"}
              unit="m/s"
              caption={
                darcyResult?.ok && darcyResult.highVelocityWarning
                  ? isRtl
                    ? "هشدار: سرعت بیش از 3.0 m/s (ریسک فرسایش/صدا)"
                    : "Warning: v > 3.0 m/s (erosion/noise risk)"
                  : undefined
              }
              status={
                darcyResult?.ok ? (darcyResult.highVelocityWarning ? "warning" : "nominal") : "idle"
              }
              size="sm"
            />
            <ReadoutDisplay
              label={isRtl ? "عدد رینولدز (R_e)" : "Reynolds Number (R_e)"}
              value={darcyResult?.ok ? darcyResult.reynoldsFormatted : "—"}
              caption={
                darcyResult?.ok
                  ? darcyResult.regime === "transitional"
                    ? isRtl
                      ? "جریان انتقالی (2300–4000) — ناپایدار، تخمین Colebrook–White"
                      : "Transitional (2300–4000) — unstable Colebrook–White estimate"
                    : t(MECHANICAL_COPY.regime[darcyResult.regime])
                  : undefined
              }
              status={
                darcyResult?.ok
                  ? darcyResult.regime === "transitional"
                    ? "warning"
                    : "nominal"
                  : "idle"
              }
              size="sm"
            />
            <ReadoutDisplay
              label={isRtl ? "ضریب اصطکاک (f) / افت هد" : "Friction (f) / Head Loss"}
              value={darcyResult?.ok ? darcyResult.frictionFactorFormatted : "—"}
              caption={
                darcyResult?.ok
                  ? `h_L = ${darcyResult.headLossFormatted} m (${darcyResult.iterations} iter)`
                  : undefined
              }
              size="sm"
            />
          </div>

          {darcyResult?.ok
            ? (() => {
                const erosional = calculateApiRp14eErosionalVelocity(darcy.densityKgM3, "100");
                const exceedsErosional =
                  erosional.ok && darcyResult.velocityMs.gt(erosional.erosionalVelocityMs);
                const nearErosional =
                  erosional.ok &&
                  !exceedsErosional &&
                  darcyResult.velocityMs.gt(erosional.erosionalVelocityMs.times("0.85"));
                const headForPump = darcyResult.headLossM.gt(0)
                  ? formatEngineering(darcyResult.headLossM, {
                      decimalPlaces: 2,
                      trimTrailingZeros: true,
                    })
                  : "1";
                return (
                  <div className="mt-3 flex flex-col gap-2.5">
                    {erosional.ok ? (
                      <div
                        data-testid="hyd-erosional-guardrail"
                        className={`flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] metra-border px-3 py-2 text-xs ${
                          exceedsErosional
                            ? "border-status-danger bg-surface-elevated text-status-danger"
                            : nearErosional
                              ? "border-status-warn bg-surface-elevated text-status-warn"
                              : "border-border bg-surface-recessed text-ink"
                        }`}
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <MicroLedStatus
                            status={
                              exceedsErosional ? "limit" : nearErosional ? "warning" : "nominal"
                            }
                          />
                          <span>
                            {renderBidiProse(
                              isRtl
                                ? `حد سرعت فرسایشی API RP 14E (C = 100): v = ${darcyResult.velocityFormatted} m/s در برابر v_e = ${erosional.erosionalVelocityFormatted} m/s`
                                : `API RP 14E Erosional Limit (C = 100): v = ${darcyResult.velocityFormatted} m/s vs v_e = ${erosional.erosionalVelocityFormatted} m/s`,
                              isRtl,
                            )}
                          </span>
                        </div>
                        <StandardBadge refData={API_RP_14E_STANDARD_REF} compact />
                      </div>
                    ) : null}

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        data-testid="pipeline-mod03-to-mod09"
                        onClick={() =>
                          navigateToRoute(
                            `/plant-equipment?tab=pumps&q=${encodeURIComponent(normalizeNumericInput(darcy.flowM3PerH))}&h=${encodeURIComponent(headForPump)}`,
                          )
                        }
                        className="metra-transition metra-control-border border-accent bg-accent text-accent-fg inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-medium cursor-pointer"
                      >
                        <span>
                          {renderBidiProse(
                            isRtl
                              ? "ارسال دبی و افت هد اصطکاکی به پمپ (MOD-09)"
                              : "Send Q & Friction Head to Pump (MOD-09)",
                            isRtl,
                          )}
                        </span>
                        <ForwardArrow className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })()
            : null}

          {darcyResult?.ok && unitProfile !== "metric-bar" ? (
            <div
              data-testid="mech-unit-profile-cue"
              className="mt-3 rounded-[var(--radius-control)] metra-border border-accent/40 bg-accent-soft px-3 py-1.5 text-[11px] text-ink"
            >
              {renderBidiProse(
                unitProfile === "si"
                  ? `SI: ΔP = ${formatEngineering(darcyResult.pressureDropBar.times("100000"), { decimalPlaces: 1, trimTrailingZeros: true })} Pa`
                  : `US Imperial: ΔP = ${darcyResult.pressureDropPsiFormatted} psi · v = ${formatEngineering(darcyResult.velocityMs.div("0.3048"), { decimalPlaces: 2, trimTrailingZeros: true })} ft/s`,
                isRtl,
              )}
            </div>
          ) : null}

          {darcyResult?.ok ? (
            <HydraulicsCurveSvg
              flowM3PerH={darcy.flowM3PerH}
              idMm={darcy.idMm}
              lengthM={darcy.lengthM}
              roughnessMm={darcy.roughnessMm}
              densityKgM3={darcy.densityKgM3}
              viscosityCp={darcy.viscosityCp}
              minorLossK={darcy.minorLossK}
            />
          ) : null}
        </SurfaceCard>
      ) : (
        <SurfaceCard
          code="IEC 60534"
          title={
            isRtl ? "سایزینگ مایع شیر کنترل (C_v ↔ K_v)" : "Control Valve Liquid Sizing (C_v ↔ K_v)"
          }
          subtitle={
            isRtl
              ? `K_v = Q · √(SG / ΔP) • نسبت دقیق: C_v / K_v = ${formatEngineering(CV_PER_KV, { sigFigs: 7 })}`
              : `K_v = Q · √(SG / ΔP) • Exact ratio: C_v / K_v = ${formatEngineering(CV_PER_KV, { sigFigs: 7 })}`
          }
          headerAction={
            <div className="flex flex-wrap items-center gap-2">
              <StandardBadge refData={VALVE_CV_STANDARD_REF} />
              <SaveToProjectButton
                dataTestId="save-calc-cv"
                disabled={!valveResult?.ok}
                buildPayload={() => {
                  if (!valveResult?.ok) return null;
                  return {
                    moduleId: "mechanical",
                    toolTitle: {
                      fa: "سایزینگ شیر کنترل (C_v / K_v)",
                      en: "Control Valve Sizing (C_v / K_v)",
                    },
                    route: "/mechanical?tab=hydraulics&sub=valve",
                    standardRefs: [VALVE_CV_STANDARD_REF],
                    inputs: [
                      {
                        label: { fa: "حالت محاسبه", en: "Solve Mode" },
                        value: valve.mode,
                        isCode: true,
                      },
                      {
                        label: { fa: "وزن مخصوص (SG)", en: "Specific Gravity" },
                        value: valve.sg,
                        isCode: true,
                      },
                    ],
                    outputs: [
                      {
                        label: { fa: "K_v", en: "K_v" },
                        value: valveResult.kvFormatted,
                        unit: "m³/h",
                        highlight: valve.mode === "cv-kv",
                        isCode: true,
                      },
                      {
                        label: { fa: "C_v", en: "C_v" },
                        value: valveResult.cvFormatted,
                        unit: "US gpm",
                        highlight: valve.mode === "cv-kv",
                        isCode: true,
                      },
                      {
                        label: { fa: "دبی (Q)", en: "Flow (Q)" },
                        value: valveResult.flowM3PerHFormatted,
                        unit: "m³/h",
                        highlight: valve.mode === "flow",
                        isCode: true,
                      },
                      {
                        label: { fa: "افت فشار (ΔP)", en: "ΔP" },
                        value: valveResult.deltaPBarFormatted,
                        unit: "bar",
                        highlight: valve.mode === "delta-p",
                        isCode: true,
                      },
                    ],
                  };
                }}
              />
            </div>
          }
        >
          <div className="mb-3">
            <SegmentedControl<ValveSolveMode>
              ariaLabel={isRtl ? "متغیر مجهول" : "Solve for"}
              value={valve.mode}
              onChange={(mode) => onValveChange({ ...valve, mode })}
              size="sm"
              options={[
                { value: "cv-kv", label: isRtl ? "محاسبه Cv / Kv" : "Solve Cv / Kv" },
                { value: "flow", label: isRtl ? "محاسبه دبی (Q)" : "Solve Flow (Q)" },
                { value: "delta-p", label: isRtl ? "محاسبه ΔP" : "Solve ΔP" },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 md:items-start">
            {valve.mode !== "flow" ? (
              <UnitInput
                label={isRtl ? "دبی مایع (Q)" : "Liquid Flow (Q)"}
                value={valve.flowM3PerH}
                onChange={(raw) => onValveChange({ ...valve, flowM3PerH: raw })}
                unit="m³/h"
                placeholder="40"
                inputTestId="valve-flow-input"
                hasError={Boolean(valveError)}
              />
            ) : null}
            {valve.mode !== "delta-p" ? (
              <UnitInput
                label={isRtl ? "افت فشار (ΔP)" : "Pressure Drop (ΔP)"}
                value={valve.deltaPBar}
                onChange={(raw) => onValveChange({ ...valve, deltaPBar: raw })}
                unit="bar"
                placeholder="1.5"
                inputTestId="valve-dp-input"
                hasError={Boolean(valveError)}
              />
            ) : null}
            {valve.mode !== "cv-kv" ? (
              <UnitInput
                label={isRtl ? "ضریب جریان (K_v)" : "Flow Factor (K_v)"}
                value={valve.kv}
                onChange={(raw) => onValveChange({ ...valve, kv: raw })}
                unit="m³/h"
                placeholder="32"
                inputTestId="valve-kv-input"
                hasError={Boolean(valveError)}
              />
            ) : null}
            <UnitInput
              label={isRtl ? "وزن مخصوص (SG)" : "Specific Gravity (SG)"}
              value={valve.sg}
              onChange={(raw) => onValveChange({ ...valve, sg: raw })}
              placeholder="1.0"
              inputTestId="valve-sg-input"
              hasError={Boolean(valveError)}
            />
          </div>

          {valveError ? (
            <p
              role="alert"
              className="mt-3 text-xs font-medium text-status-danger border border-status-danger/40 bg-status-danger/10 rounded-[var(--radius-control)] px-3 py-2"
            >
              {renderBidiProse(valveError, isRtl)}
            </p>
          ) : null}

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <ReadoutDisplay
              dataTestId="valve-readout-kv"
              label="K_v"
              value={valveResult?.ok ? valveResult.kvFormatted : "—"}
              unit="m³/h"
              status={valveResult?.ok && valve.mode === "cv-kv" ? "nominal" : "idle"}
              className={valveResult?.ok && valve.mode === "cv-kv" ? "border-accent" : ""}
              size="sm"
            />
            <ReadoutDisplay
              dataTestId="valve-readout-cv"
              label="C_v"
              value={valveResult?.ok ? valveResult.cvFormatted : "—"}
              unit="US gpm"
              status={valveResult?.ok && valve.mode === "cv-kv" ? "nominal" : "idle"}
              className={valveResult?.ok && valve.mode === "cv-kv" ? "border-accent" : ""}
              size="sm"
            />
            <ReadoutDisplay
              dataTestId="valve-readout-flow"
              label={isRtl ? "دبی (Q)" : "Flow Rate (Q)"}
              value={valveResult?.ok ? valveResult.flowM3PerHFormatted : "—"}
              unit="m³/h"
              caption={valveResult?.ok ? `${valveResult.flowGpmFormatted} US gpm` : undefined}
              status={valveResult?.ok && valve.mode === "flow" ? "nominal" : "idle"}
              className={valveResult?.ok && valve.mode === "flow" ? "border-accent" : ""}
              size="sm"
            />
            <ReadoutDisplay
              dataTestId="valve-readout-dp"
              label={isRtl ? "افت فشار (ΔP)" : "Differential Pressure (ΔP)"}
              value={valveResult?.ok ? valveResult.deltaPBarFormatted : "—"}
              unit="bar"
              caption={valveResult?.ok ? `${valveResult.deltaPPsiFormatted} psi` : undefined}
              status={valveResult?.ok && valve.mode === "delta-p" ? "nominal" : "idle"}
              className={valveResult?.ok && valve.mode === "delta-p" ? "border-accent" : ""}
              size="sm"
            />
          </div>

          <p className="mt-3 text-[11px] leading-relaxed text-ink-subtle">
            {renderBidiProse(
              isRtl
                ? "نکته مهندسی: این محاسبه برای جریان مایع تک‌فاز بدون کاویتاسیون (non-choked) مطابق IEC 60534-2-1 است."
                : "Note: Valid for non-choked, non-cavitating single-phase liquid flow per IEC 60534-2-1.",
              isRtl,
            )}
          </p>
        </SurfaceCard>
      )}
    </div>
  );
}
