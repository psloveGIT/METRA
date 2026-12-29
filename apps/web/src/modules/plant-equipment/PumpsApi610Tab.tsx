import { useI18n } from "@core/i18n/useI18n";
import { navigateToRoute } from "@core/router/useHashRoute";
import type { ComparisonCandidate } from "@core/state/ComparisonProvider";
import {
  EngineeringTable,
  type EngineeringTableColumn,
  MicroLedStatus,
  ReadoutDisplay,
  renderBidiProse,
  StandardBadge,
  SurfaceCard,
  TechValue,
  UnitInput,
} from "@core/ui";
import { useUnitProfile } from "@core/units/UnitProfileProvider";
import { SaveToProjectButton } from "@core/workbench";
import { formatEngineering, normalizeNumericInput, tryDec } from "@metra/engineering-core";
import {
  type Api610PumpTypeEntry,
  calculateNpsha,
  calculatePumpAffinity,
  calculatePumpPower,
} from "@metra/engineering-core/plant-equipment";
import { API_610_REF, VALIDATED_API_610_PUMPS } from "@metra/standards-data/plant-equipment";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { PumpSystemCurveSvg } from "./components/PumpSystemCurveSvg";
import { PLANT_COPY } from "./copy";

export interface PumpFormState {
  q1: string;
  h1: string;
  p1: string;
  n1: string;
  n2: string;
  d1: string;
  d2: string;
  densityKgM3: string;
  pumpEffPct: string;
  motorEffPct: string;
  surfacePressureBar: string;
  vaporPressureBar: string;
  staticHeadM: string;
  frictionLossM: string;
  npshrM: string;
  systemStaticHeadM: string;
}

export interface PumpsApi610TabProps {
  readonly form: PumpFormState;
  readonly onChange: (next: PumpFormState) => void;
  readonly initialQuery?: string;
}

function buildPumpCompareItem(row: Api610PumpTypeEntry): ComparisonCandidate {
  return {
    id: row.id,
    moduleId: "plant-equipment",
    code: row.code,
    title: row.title,
    standardRef: API_610_REF,
    properties: [
      { key: "family", label: { fa: "خانواده", en: "Family" }, value: row.family, isCode: true },
      { key: "mounting", label: { fa: "نصب", en: "Mounting" }, value: row.mounting },
      {
        key: "impeller",
        label: { fa: "آرایش پروانه", en: "Impeller" },
        value: row.impellerArrangement,
      },
      {
        key: "service",
        label: { fa: "سرویس متداول", en: "Typical Service" },
        value: row.typicalService,
      },
    ],
  };
}

export function PumpsApi610Tab({ form, onChange, initialQuery }: PumpsApi610TabProps) {
  const { t, isRtl } = useI18n();
  const { unitProfile } = useUnitProfile();
  const ForwardArrow = isRtl ? ArrowLeft : ArrowRight;
  const [familyFilter, setFamilyFilter] = useState<"ALL" | "OH" | "BB" | "VS">("ALL");

  useEffect(() => {
    if (initialQuery && initialQuery.trim() !== "") {
      setFamilyFilter("ALL");
    }
  }, [initialQuery]);

  const pumpErr = (
    res:
      | ReturnType<typeof calculatePumpAffinity>
      | ReturnType<typeof calculatePumpPower>
      | ReturnType<typeof calculateNpsha>
      | null,
    field: string,
  ): string | undefined => {
    if (!res || res.ok || res.field !== field) return undefined;
    switch (res.error) {
      case "invalid-number":
        return t(PLANT_COPY.common.errorInvalidNumber);
      case "must-be-positive":
        return t(PLANT_COPY.common.errorMustBePositive);
      case "must-be-non-negative":
        return t(PLANT_COPY.common.errorMustBeNonNegative);
      case "invalid-efficiency":
        return isRtl ? "راندمان باید در بازه (0, 100%] باشد." : "Efficiency must be in (0, 100%].";
    }
  };

  const affinityRes = useMemo(() => {
    if (
      !form.q1.trim() ||
      !form.h1.trim() ||
      !form.p1.trim() ||
      !form.n1.trim() ||
      !form.n2.trim()
    ) {
      return null;
    }
    return calculatePumpAffinity({
      q1: form.q1,
      h1: form.h1,
      p1: form.p1,
      n1: form.n1,
      n2: form.n2,
      d1: form.d1,
      d2: form.d2,
    });
  }, [form.q1, form.h1, form.p1, form.n1, form.n2, form.d1, form.d2]);

  const powerRes = useMemo(() => {
    if (!form.q1.trim() || !form.h1.trim() || !form.densityKgM3.trim() || !form.pumpEffPct.trim()) {
      return null;
    }
    return calculatePumpPower({
      flowM3h: form.q1,
      headM: form.h1,
      densityKgM3: form.densityKgM3,
      pumpEffPct: form.pumpEffPct,
      motorEffPct: form.motorEffPct,
    });
  }, [form.q1, form.h1, form.densityKgM3, form.pumpEffPct, form.motorEffPct]);

  const npshaRes = useMemo(() => {
    if (
      !form.surfacePressureBar.trim() ||
      !form.vaporPressureBar.trim() ||
      !form.staticHeadM.trim() ||
      !form.frictionLossM.trim() ||
      !form.densityKgM3.trim()
    ) {
      return null;
    }
    return calculateNpsha({
      surfacePressureBar: form.surfacePressureBar,
      vaporPressureBar: form.vaporPressureBar,
      staticHeadM: form.staticHeadM,
      frictionLossM: form.frictionLossM,
      densityKgM3: form.densityKgM3,
      npshrM: form.npshrM,
    });
  }, [
    form.surfacePressureBar,
    form.vaporPressureBar,
    form.staticHeadM,
    form.frictionLossM,
    form.densityKgM3,
    form.npshrM,
  ]);

  const sysStaticHeadError = useMemo(() => {
    const raw = normalizeNumericInput(form.systemStaticHeadM);
    if (raw === "") return undefined;
    const hSt = tryDec(raw);
    if (!hSt) return t(PLANT_COPY.common.errorInvalidNumber);
    if (hSt.lt(0)) return t(PLANT_COPY.common.errorMustBeNonNegative);
    const h1 = tryDec(normalizeNumericInput(form.h1));
    if (h1?.gt(0) && hSt.gte(h1)) {
      return isRtl
        ? "هد استاتیک سیستم باید کمتر از H₁ باشد."
        : "System static head must be less than H₁.";
    }
    return undefined;
  }, [form.systemStaticHeadM, form.h1, isRtl, t]);

  const filteredPumps = useMemo(
    () =>
      familyFilter === "ALL"
        ? VALIDATED_API_610_PUMPS
        : VALIDATED_API_610_PUMPS.filter((p) => p.family === familyFilter),
    [familyFilter],
  );

  const columns: readonly EngineeringTableColumn<Api610PumpTypeEntry>[] = useMemo(
    () => [
      {
        id: "code",
        header: isRtl ? "کد API 610" : "API Code",
        render: (r) => <TechValue className="font-bold text-accent">{r.code}</TechValue>,
        sortValue: (r) => r.code,
      },
      {
        id: "title",
        header: isRtl ? "نوع پمپ" : "Pump Type",
        render: (r) => renderBidiProse(t(r.title), isRtl),
        widthClass: "min-w-[13rem]",
      },
      {
        id: "mounting",
        header: isRtl ? "نحوه نصب" : "Mounting",
        render: (r) => <span className="text-xs">{renderBidiProse(t(r.mounting), isRtl)}</span>,
      },
      {
        id: "service",
        header: isRtl ? "کاربرد صنعتی" : "Typical Service",
        render: (r) => (
          <span className="text-xs text-ink-muted">
            {renderBidiProse(t(r.typicalService), isRtl)}
          </span>
        ),
      },
    ],
    [isRtl, t],
  );

  return (
    <div className="flex flex-col gap-5">
      <SurfaceCard
        code="AFFINITY"
        title={t(PLANT_COPY.pumps.title)}
        subtitle={t(PLANT_COPY.pumps.subtitle)}
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <StandardBadge refData={API_610_REF} />
            <SaveToProjectButton
              dataTestId="save-calc-pump"
              disabled={!affinityRes?.ok && !powerRes?.ok && !npshaRes?.ok}
              buildPayload={() => {
                if (!affinityRes?.ok && !powerRes?.ok && !npshaRes?.ok) return null;
                return {
                  moduleId: "plant-equipment",
                  toolTitle: {
                    fa: "محاسبات پمپ API 610 (تشابه، توان و NPSHa)",
                    en: "API 610 Pump Sizing (Affinity, Power & NPSHa)",
                  },
                  route: "/plant-equipment?tab=pumps",
                  standardRefs: [API_610_REF],
                  inputs: [
                    ...(affinityRes?.ok || powerRes?.ok
                      ? [
                          {
                            label: { fa: "دبی (Q_1)", en: "Flow (Q_1)" },
                            value: form.q1,
                            unit: "m³/h",
                            isCode: true,
                          },
                          {
                            label: { fa: "هد (H_1)", en: "Head (H_1)" },
                            value: form.h1,
                            unit: "m",
                            isCode: true,
                          },
                        ]
                      : []),
                    ...(affinityRes?.ok
                      ? [
                          {
                            label: { fa: "سرعت (N_1 → N_2)", en: "Speed (N_1 → N_2)" },
                            value: `${form.n1} → ${form.n2}`,
                            unit: "rpm",
                            isCode: true,
                          },
                        ]
                      : []),
                    ...(npshaRes?.ok
                      ? [
                          {
                            label: { fa: "فشار سطح / بخار", en: "Surface / Vapor P" },
                            value: `${form.surfacePressureBar} / ${form.vaporPressureBar}`,
                            unit: "bar",
                            isCode: true,
                          },
                          {
                            label: { fa: "هد استاتیک (H_s)", en: "Static Head (H_s)" },
                            value: form.staticHeadM,
                            unit: "m",
                            isCode: true,
                          },
                        ]
                      : []),
                  ],
                  outputs: [
                    ...(affinityRes?.ok
                      ? [
                          {
                            label: { fa: "دبی جدید (Q_2)", en: "New Flow (Q_2)" },
                            value: affinityRes.q2,
                            unit: "m³/h",
                            highlight: true,
                            isCode: true,
                          },
                        ]
                      : []),
                    ...(powerRes?.ok
                      ? [
                          {
                            label: { fa: "توان شفت (BHP)", en: "Shaft Power" },
                            value: powerRes.shaftPowerKw,
                            unit: "kW",
                            highlight: true,
                            isCode: true,
                          },
                        ]
                      : []),
                    ...(npshaRes?.ok
                      ? [
                          {
                            label: { fa: "NPSHa", en: "NPSHa" },
                            value: npshaRes.npshaM,
                            unit: "m",
                            isCode: true,
                          },
                        ]
                      : []),
                  ],
                };
              }}
            />
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <UnitInput
                inputTestId="pump-q1"
                label="Q_1"
                value={form.q1}
                onChange={(v) => onChange({ ...form, q1: v })}
                unit="m³/h"
                error={pumpErr(affinityRes, "q1") ?? pumpErr(powerRes, "flowM3h")}
              />
              <UnitInput
                inputTestId="pump-h1"
                label="H_1"
                value={form.h1}
                onChange={(v) => onChange({ ...form, h1: v })}
                unit="m"
                error={pumpErr(affinityRes, "h1") ?? pumpErr(powerRes, "headM")}
              />
              <UnitInput
                inputTestId="pump-p1"
                label="P_1"
                value={form.p1}
                onChange={(v) => onChange({ ...form, p1: v })}
                unit="kW"
                error={pumpErr(affinityRes, "p1")}
              />
              <UnitInput
                inputTestId="pump-sys-hst"
                label={isRtl ? "هد استاتیک سیستم H_st" : "System H_st (opt)"}
                value={form.systemStaticHeadM}
                onChange={(v) => onChange({ ...form, systemStaticHeadM: v })}
                unit="m"
                placeholder="0.40×H₁"
                error={sysStaticHeadError}
              />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <UnitInput
                inputTestId="pump-n1"
                label="N_1"
                value={form.n1}
                onChange={(v) => onChange({ ...form, n1: v })}
                unit="rpm"
                error={pumpErr(affinityRes, "n1")}
              />
              <UnitInput
                inputTestId="pump-n2"
                label="N_2"
                value={form.n2}
                onChange={(v) => onChange({ ...form, n2: v })}
                unit="rpm"
                error={pumpErr(affinityRes, "n2")}
              />
              <UnitInput
                inputTestId="pump-d1"
                label="D_1"
                value={form.d1}
                onChange={(v) => onChange({ ...form, d1: v })}
                unit="mm"
                error={pumpErr(affinityRes, "d1")}
              />
              <UnitInput
                inputTestId="pump-d2"
                label="D_2"
                value={form.d2}
                onChange={(v) => onChange({ ...form, d2: v })}
                unit="mm"
                error={pumpErr(affinityRes, "d2")}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <ReadoutDisplay
              label="Q_2"
              value={affinityRes?.ok ? affinityRes.q2 : "—"}
              unit="m³/h"
              status={affinityRes?.ok ? "nominal" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              label="H_2"
              value={affinityRes?.ok ? affinityRes.h2 : "—"}
              unit="m"
              status={affinityRes?.ok ? "nominal" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              label="P_2"
              value={affinityRes?.ok ? affinityRes.p2 : "—"}
              unit="kW"
              status={affinityRes?.ok ? "nominal" : "idle"}
              size="sm"
            />
          </div>

          {affinityRes?.ok && affinityRes.impellerTrimWarning && (
            <div className="metra-border rounded-md border-status-warn bg-surface-elevated px-3 py-2 text-xs text-status-warn">
              {renderBidiProse(t(PLANT_COPY.pumps.trimWarning), isRtl)}
            </div>
          )}

          {affinityRes?.ok && !sysStaticHeadError ? (
            <PumpSystemCurveSvg
              q1={form.q1}
              h1={form.h1}
              n1={form.n1}
              n2={form.n2}
              d1={form.d1}
              d2={form.d2}
              systemStaticHeadM={form.systemStaticHeadM}
            />
          ) : null}

          {unitProfile !== "metric-bar" && (affinityRes?.ok || powerRes?.ok) ? (
            <div
              data-testid="plant-unit-profile-cue"
              className="rounded-[var(--radius-control)] metra-border border-accent/40 bg-accent-soft px-3 py-1.5 text-[11px] text-ink"
            >
              {(() => {
                const qD = tryDec(normalizeNumericInput(form.q1));
                const hD = tryDec(normalizeNumericInput(form.h1));
                const bhpD = powerRes?.ok ? tryDec(powerRes.shaftPowerKw) : null;
                if (!qD || !hD) return null;
                if (unitProfile === "si") {
                  return renderBidiProse(
                    `SI: Q₁ = ${formatEngineering(qD.div("3600"), { decimalPlaces: 4, trimTrailingZeros: true })} m³/s · H₁ = ${hD.toString()} m${bhpD ? ` · Pₛₕ = ${formatEngineering(bhpD.times("1000"), { decimalPlaces: 0 })} W` : ""}`,
                    isRtl,
                  );
                }
                const gpm = formatEngineering(qD.div("0.22712470704"), {
                  decimalPlaces: 1,
                  trimTrailingZeros: true,
                });
                const ft = formatEngineering(hD.div("0.3048"), {
                  decimalPlaces: 1,
                  trimTrailingZeros: true,
                });
                const hp = bhpD
                  ? formatEngineering(bhpD.div("0.74569987158227022"), {
                      decimalPlaces: 2,
                      trimTrailingZeros: true,
                    })
                  : null;
                return renderBidiProse(
                  `US Imperial: Q₁ = ${gpm} US gpm · H₁ = ${ft} ft${hp ? ` · BHP = ${hp} hp` : ""}`,
                  isRtl,
                );
              })()}
            </div>
          ) : null}

          {/* Power & Efficiency */}
          <div className="metra-border-t border-border pt-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <UnitInput
                inputTestId="pump-rho"
                label={isRtl ? "چگالی سیال" : "Density"}
                value={form.densityKgM3}
                onChange={(v) => onChange({ ...form, densityKgM3: v })}
                unit="kg/m³"
                error={pumpErr(powerRes, "densityKgM3") ?? pumpErr(npshaRes, "densityKgM3")}
              />
              <UnitInput
                inputTestId="pump-eff"
                label={isRtl ? "راندمان پمپ" : "Pump Eff."}
                value={form.pumpEffPct}
                onChange={(v) => onChange({ ...form, pumpEffPct: v })}
                unit="%"
                error={pumpErr(powerRes, "pumpEffPct")}
              />
              <UnitInput
                inputTestId="motor-eff"
                label={isRtl ? "راندمان موتور" : "Motor Eff."}
                value={form.motorEffPct}
                onChange={(v) => onChange({ ...form, motorEffPct: v })}
                unit="%"
                error={pumpErr(powerRes, "motorEffPct")}
              />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-3">
              <ReadoutDisplay
                label={isRtl ? "توان هیدرولیکی" : "Hydraulic Power"}
                value={powerRes?.ok ? powerRes.hydraulicPowerKw : "—"}
                unit="kW"
                status={powerRes?.ok ? "nominal" : "idle"}
                size="sm"
              />
              <ReadoutDisplay
                label={isRtl ? "توان شفت (BHP)" : "Shaft Power"}
                value={powerRes?.ok ? powerRes.shaftPowerKw : "—"}
                unit="kW"
                status={powerRes?.ok ? "nominal" : "idle"}
                size="sm"
              />
              <ReadoutDisplay
                label={isRtl ? "توان الکتریکی" : "Electrical Power"}
                value={
                  powerRes?.ok && powerRes.electricalPowerKw ? powerRes.electricalPowerKw : "—"
                }
                unit={powerRes?.ok && powerRes.electricalPowerKw ? "kW" : undefined}
                status={powerRes?.ok && powerRes.electricalPowerKw ? "nominal" : "idle"}
                size="sm"
              />
            </div>
            {powerRes?.ok ? (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="pipeline-mod09-to-mod05"
                  onClick={() =>
                    navigateToRoute(
                      `/electrical?tab=power&kw=${encodeURIComponent(powerRes.shaftPowerKw)}`,
                    )
                  }
                  className="metra-transition metra-control-border border-accent bg-accent text-accent-fg inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-medium cursor-pointer"
                >
                  <span>
                    {renderBidiProse(
                      isRtl
                        ? "ارسال توان شفت به موتور و کابل (MOD-05)"
                        : "Send Shaft Power to Motor & Cable (MOD-05)",
                      isRtl,
                    )}
                  </span>
                  <ForwardArrow className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : null}
          </div>

          {/* NPSHa */}
          <div className="metra-border-t border-border pt-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              <UnitInput
                inputTestId="npsh-ps"
                label={isRtl ? "فشار سطح مخزن" : "Surface P_s"}
                value={form.surfacePressureBar}
                onChange={(v) => onChange({ ...form, surfacePressureBar: v })}
                unit="bar(a)"
                error={pumpErr(npshaRes, "surfacePressureBar")}
              />
              <UnitInput
                inputTestId="npsh-pv"
                label={isRtl ? "فشار بخار سیال" : "Vapor P_v"}
                value={form.vaporPressureBar}
                onChange={(v) => onChange({ ...form, vaporPressureBar: v })}
                unit="bar(a)"
                error={pumpErr(npshaRes, "vaporPressureBar")}
              />
              <UnitInput
                inputTestId="npsh-hz"
                label={isRtl ? "هد استاتیک z_s" : "Static Head z_s"}
                value={form.staticHeadM}
                onChange={(v) => onChange({ ...form, staticHeadM: v })}
                unit="m"
                error={pumpErr(npshaRes, "staticHeadM")}
              />
              <UnitInput
                inputTestId="npsh-hf"
                label={isRtl ? "افت اصطکاک h_f" : "Friction h_f"}
                value={form.frictionLossM}
                onChange={(v) => onChange({ ...form, frictionLossM: v })}
                unit="m"
                error={pumpErr(npshaRes, "frictionLossM")}
              />
              <UnitInput
                inputTestId="npsh-r"
                label="NPSHr"
                value={form.npshrM}
                onChange={(v) => onChange({ ...form, npshrM: v })}
                unit="m"
                error={pumpErr(npshaRes, "npshrM")}
              />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <ReadoutDisplay
                label="NPSHa"
                value={npshaRes?.ok ? npshaRes.npshaM : "—"}
                unit="m"
                status={
                  npshaRes?.ok
                    ? npshaRes.status === "cavitation"
                      ? "limit"
                      : npshaRes.status === "low-margin"
                        ? "warning"
                        : "nominal"
                    : "idle"
                }
                size="sm"
              />
              <ReadoutDisplay
                label={isRtl ? "حاشیه (NPSHa − NPSHr)" : "Margin (NPSHa − NPSHr)"}
                value={npshaRes?.ok && npshaRes.marginM !== null ? npshaRes.marginM : "—"}
                unit={npshaRes?.ok && npshaRes.marginM !== null ? "m" : undefined}
                status={
                  npshaRes?.ok
                    ? npshaRes.status === "cavitation"
                      ? "limit"
                      : npshaRes.status === "low-margin"
                        ? "warning"
                        : "nominal"
                    : "idle"
                }
                size="sm"
              />
              {npshaRes?.ok && (
                <MicroLedStatus
                  status={
                    npshaRes.status === "cavitation"
                      ? "limit"
                      : npshaRes.status === "low-margin"
                        ? "warning"
                        : "nominal"
                  }
                  label={
                    npshaRes.status === "cavitation"
                      ? isRtl
                        ? "خطر کاویتاسیون (NPSHa < NPSHr)"
                        : "Cavitation Risk (NPSHa < NPSHr)"
                      : npshaRes.status === "low-margin"
                        ? isRtl
                          ? "حاشیه کم (< 0.6 m)"
                          : "Low Margin (< 0.6 m)"
                        : isRtl
                          ? "حاشیه ایمن"
                          : "Safe Suction Margin"
                  }
                />
              )}
            </div>
          </div>
        </div>
      </SurfaceCard>

      <SurfaceCard
        code="API 610"
        title={t(PLANT_COPY.pumps.catalogTitle)}
        headerAction={<StandardBadge refData={API_610_REF} />}
      >
        <div className="mb-3 flex flex-wrap gap-2">
          {(["ALL", "OH", "BB", "VS"] as const).map((fam) => (
            <button
              key={fam}
              type="button"
              onClick={() => setFamilyFilter(fam)}
              className={`metra-border rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                familyFilter === fam
                  ? "border-accent bg-accent text-accent-fg"
                  : "border-border bg-surface-elevated text-ink hover:border-border-strong"
              }`}
            >
              <TechValue>{fam}</TechValue>
            </button>
          ))}
        </div>
        <EngineeringTable
          rows={filteredPumps}
          columns={columns}
          searchTextForRow={(r) =>
            `${r.code} ${r.family} ${r.title.fa} ${r.title.en} ${r.typicalService.fa} ${r.typicalService.en}`
          }
          initialQuery={initialQuery ?? ""}
          searchPlaceholder={
            isRtl ? "جستجوی کد یا کاربرد پمپ..." : "Search pump code or service..."
          }
          enableCompare
          getCompareItem={buildPumpCompareItem}
        />
      </SurfaceCard>
    </div>
  );
}
