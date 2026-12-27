import { useI18n } from "@core/i18n/useI18n";
import {
  EngineeringTable,
  type EngineeringTableColumn,
  ReadoutDisplay,
  renderBidiProse,
  StandardBadge,
  SurfaceCard,
  TechValue,
  UnitInput,
} from "@core/ui";
import { SaveToProjectButton } from "@core/workbench";
import type { CableGlandRow } from "@metra/engineering-core/electrical";
import { calculateEarthingPe, EARTHING_STANDARD_REF } from "@metra/engineering-core/electrical";
import {
  GLAND_METRIC_REF,
  GLAND_PG_REF,
  VALIDATED_CABLE_GLANDS,
  VALIDATED_EARTHING_K,
} from "@metra/standards-data/electrical";
import { useMemo } from "react";
import { CableGlandSvg } from "./components/CableGlandSvg";
import { ELECTRICAL_COPY } from "./copy";

export const PHASE_CONDUCTOR_K_OPTIONS = [
  {
    id: "cu-pvc",
    kFactor: "115",
    label: { en: "Cu / PVC 70 °C (k₁=115)", fa: "مس / \u2066PVC 70 °C (k₁=115)\u2069" },
  },
  {
    id: "cu-xlpe",
    kFactor: "143",
    label: { en: "Cu / XLPE 90 °C (k₁=143)", fa: "مس / \u2066XLPE 90 °C (k₁=143)\u2069" },
  },
  {
    id: "al-pvc",
    kFactor: "76",
    label: { en: "Al / PVC 70 °C (k₁=76)", fa: "آلومینیوم / \u2066PVC 70 °C (k₁=76)\u2069" },
  },
  {
    id: "al-xlpe",
    kFactor: "94",
    label: { en: "Al / XLPE 90 °C (k₁=94)", fa: "آلومینیوم / \u2066XLPE 90 °C (k₁=94)\u2069" },
  },
] as const;

export interface EarthingFormState {
  readonly phaseSizeMm2: string;
  readonly faultCurrentKa: string;
  readonly clearingTimeS: string;
  readonly phaseKFactorId: string;
  readonly kFactorId: string;
}

export interface EarthingGlandsTabProps {
  readonly form: EarthingFormState;
  readonly onChange: (patch: Partial<EarthingFormState>) => void;
  readonly initialGlandQuery?: string;
}

export function EarthingGlandsTab({ form, onChange, initialGlandQuery }: EarthingGlandsTabProps) {
  const { t, isRtl } = useI18n();
  const errs = ELECTRICAL_COPY.errors;

  const selectedPhaseK =
    PHASE_CONDUCTOR_K_OPTIONS.find((k) => k.id === form.phaseKFactorId) ??
    PHASE_CONDUCTOR_K_OPTIONS[0];
  const selectedK =
    VALIDATED_EARTHING_K.find((k) => k.id === form.kFactorId) ?? VALIDATED_EARTHING_K[0];

  const calc = useMemo(() => {
    if (form.phaseSizeMm2.trim() === "") return { idle: true as const };
    const res = calculateEarthingPe({
      phaseSizeMm2: form.phaseSizeMm2,
      faultCurrentKa: form.faultCurrentKa,
      clearingTimeS: form.clearingTimeS,
      phaseKFactor: selectedPhaseK?.kFactor ?? "115",
      kFactor: selectedK?.kFactor ?? "115",
    });
    return { idle: false as const, res };
  }, [form.phaseSizeMm2, form.faultCurrentKa, form.clearingTimeS, selectedPhaseK, selectedK]);

  const errorMsg =
    !calc.idle && !calc.res.ok
      ? calc.res.error === "must-be-positive"
        ? t(errs.mustBePositive)
        : t(errs.invalidNumber)
      : undefined;
  const errorField = !calc.idle && !calc.res.ok ? calc.res.field : undefined;

  const glandColumns: readonly EngineeringTableColumn<CableGlandRow>[] = useMemo(
    () => [
      {
        id: "thread",
        header: isRtl ? "رزوه" : "Thread",
        nowrap: true,
        sortValue: (r) => r.thread,
        render: (r) => <TechValue className="font-semibold text-accent">{r.thread}</TechValue>,
      },
      {
        id: "standard",
        header: isRtl ? "استاندارد" : "Standard",
        nowrap: true,
        render: (r) => <TechValue>{r.standard}</TechValue>,
      },
      {
        id: "hole",
        header: isRtl ? "سوراخ پنل (mm)" : "Clearance Hole (mm)",
        align: "end",
        nowrap: true,
        render: (r) => <TechValue>{r.clearanceHoleMm}</TechValue>,
      },
      {
        id: "af",
        header: isRtl ? "سایز آچار (mm)" : "Wrench AF (mm)",
        align: "end",
        nowrap: true,
        render: (r) => <TechValue>{r.wrenchAfMm}</TechValue>,
      },
      {
        id: "od",
        header: isRtl ? "بازه قطر کابل (mm)" : "Cable OD Range (mm)",
        align: "end",
        nowrap: true,
        render: (r) => <TechValue className="font-semibold">{r.cableOdRangeMm}</TechValue>,
      },
    ],
    [isRtl],
  );

  return (
    <div className="flex flex-col gap-5">
      <SurfaceCard
        code="IEC 60364-5-54"
        title={isRtl ? "سایزینگ هادی حفاظتی (PE)" : "Protective Earthing (PE) Conductor Sizing"}
        subtitle={
          isRtl
            ? "حداکثر مقدار بین جدول Table 54.2 و معادله آدیاباتیک S = I·√t / k"
            : "Governing minimum of Table 54.2 and adiabatic equation S = I·√t / k"
        }
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <StandardBadge refData={EARTHING_STANDARD_REF} />
            <SaveToProjectButton
              dataTestId="save-calc-earthing"
              disabled={calc.idle || !calc.res.ok}
              buildPayload={() => {
                if (calc.idle || !calc.res.ok) return null;
                return {
                  moduleId: "electrical",
                  toolTitle: {
                    fa: "سایزینگ هادی حفاظتی (PE)",
                    en: "Protective Earthing (PE) Sizing",
                  },
                  route: "/electrical?tab=earthing",
                  standardRefs: [EARTHING_STANDARD_REF],
                  inputs: [
                    {
                      label: { fa: "مقطع فاز", en: "Phase Size" },
                      value: form.phaseSizeMm2,
                      unit: "mm²",
                      isCode: true,
                    },
                    {
                      label: { fa: "جریان خطا", en: "Fault Current" },
                      value: form.faultCurrentKa,
                      unit: "kA",
                      isCode: true,
                    },
                    {
                      label: { fa: "زمان قطع", en: "Clearing Time" },
                      value: form.clearingTimeS,
                      unit: "s",
                      isCode: true,
                    },
                  ],
                  outputs: [
                    {
                      label: { fa: "Table 54.2 Min", en: "Table 54.2 Min" },
                      value: calc.res.table542Formatted,
                      unit: "mm²",
                      isCode: true,
                    },
                    {
                      label: { fa: "مقدار حاکم", en: "Governing Min" },
                      value: calc.res.governingFormatted,
                      unit: "mm²",
                      highlight: true,
                      isCode: true,
                    },
                    {
                      label: { fa: "سایز استاندارد پیشنهادی", en: "Standard PE Size" },
                      value: calc.res.recommendedStandardMm2 ?? "—",
                      unit: calc.res.recommendedStandardMm2 ? "mm²" : undefined,
                      highlight: true,
                      isCode: true,
                    },
                  ],
                };
              }}
            />
          </div>
        }
      >
        <div data-testid="pe-numeric-row" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <UnitInput
            inputTestId="pe-phase-input"
            label={isRtl ? "مقطع فاز (mm²)" : "Phase Size (mm²)"}
            unit="mm²"
            value={form.phaseSizeMm2}
            onChange={(v) => onChange({ phaseSizeMm2: v })}
            error={errorField === "phase" ? errorMsg : undefined}
            placeholder="50"
          />
          <UnitInput
            inputTestId="pe-fault-input"
            label={isRtl ? "جریان خطا (kA)" : "Fault Current (kA)"}
            unit="kA"
            value={form.faultCurrentKa}
            onChange={(v) => onChange({ faultCurrentKa: v })}
            error={errorField === "fault" ? errorMsg : undefined}
            placeholder="10"
          />
          <UnitInput
            inputTestId="pe-time-input"
            label={isRtl ? "زمان قطع (s)" : "Clearing Time (s)"}
            unit="s"
            value={form.clearingTimeS}
            onChange={(v) => onChange({ clearingTimeS: v })}
            error={errorField === "time" ? errorMsg : undefined}
            placeholder="0.4"
          />
        </div>

        <div data-testid="pe-conductor-row" className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-medium text-ink-muted">
              {renderBidiProse(isRtl ? "هادی فاز (k_1)" : "Phase Conductor (k_1)", isRtl)}
            </span>
            <select
              value={form.phaseKFactorId}
              onChange={(e) => onChange({ phaseKFactorId: e.target.value })}
              data-testid="pe-phase-k-select"
              className="metra-control-border border-border bg-surface-recessed rounded-[var(--radius-control)] px-2.5 py-2 text-xs text-ink"
            >
              {PHASE_CONDUCTOR_K_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {t(opt.label)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-medium text-ink-muted">
              {renderBidiProse(isRtl ? "هادی حفاظتی PE (k_2)" : "PE Conductor (k_2)", isRtl)}
            </span>
            <select
              value={form.kFactorId}
              onChange={(e) => onChange({ kFactorId: e.target.value })}
              data-testid="pe-k-select"
              className="metra-control-border border-border bg-surface-recessed rounded-[var(--radius-control)] px-2.5 py-2 text-xs text-ink"
            >
              {VALIDATED_EARTHING_K.map((k) => (
                <option key={k.id} value={k.id}>
                  {isRtl
                    ? `${t(k.label).replace(/\(([^)]+)\)/g, "\u2066($1)\u2069")} \u2066(k=${k.kFactor})\u2069`
                    : `${t(k.label)} (k=${k.kFactor})`}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <ReadoutDisplay
            label={isRtl ? "حداقل Table 54.2" : "Table 54.2 Min"}
            value={!calc.idle && calc.res.ok ? calc.res.table542Formatted : "—"}
            unit="mm²"
            status={!calc.idle && calc.res.ok ? "nominal" : "idle"}
            size="sm"
          />
          <ReadoutDisplay
            label={isRtl ? "حداقل آدیاباتیک" : "Adiabatic Min"}
            value={!calc.idle && calc.res.ok ? (calc.res.adiabaticFormatted ?? "—") : "—"}
            unit={!calc.idle && calc.res.ok && calc.res.adiabaticFormatted ? "mm²" : undefined}
            status={!calc.idle && calc.res.ok && calc.res.adiabaticFormatted ? "nominal" : "idle"}
            size="sm"
            dataTestId="pe-readout-adiabatic"
          />
          <ReadoutDisplay
            label={isRtl ? "مقدار حاکم (Governing)" : "Governing Min"}
            value={!calc.idle && calc.res.ok ? calc.res.governingFormatted : "—"}
            unit="mm²"
            status={!calc.idle && calc.res.ok ? "nominal" : "idle"}
            size="sm"
          />
          <ReadoutDisplay
            label={isRtl ? "سایز استاندارد پیشنهادی" : "Standard PE Size"}
            value={!calc.idle && calc.res.ok ? (calc.res.recommendedStandardMm2 ?? "—") : "—"}
            unit={!calc.idle && calc.res.ok && calc.res.recommendedStandardMm2 ? "mm²" : undefined}
            status={
              !calc.idle && calc.res.ok
                ? calc.res.recommendedStandardMm2
                  ? "nominal"
                  : "warning"
                : "idle"
            }
            size="sm"
            dataTestId="pe-readout-recommended"
          />
        </div>

        {!calc.idle && calc.res.ok && calc.res.dissimilarMaterial ? (
          <p className="mt-3 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-2.5 text-[11px] leading-relaxed text-ink-muted">
            {renderBidiProse(
              isRtl
                ? `مطابق بند 543.1.1 استاندارد IEC 60364-5-54 به دلیل متفاوت بودن جنس/عایق هادی فاز و PE، مقدار Table 54.2 در نسبت k_1/k_2 = ${calc.res.kRatioFormatted} ضرب شد.`
                : `Per IEC 60364-5-54 Clause 543.1.1 (dissimilar materials), Table 54.2 is scaled by k_1/k_2 = ${calc.res.kRatioFormatted}.`,
              isRtl,
            )}
          </p>
        ) : null}

        {selectedK ? (
          <p className="mt-3 text-[11px] text-ink-subtle">
            {renderBidiProse(t(selectedK.installation), isRtl)}
          </p>
        ) : null}
      </SurfaceCard>

      <SurfaceCard
        code="M / PG"
        title={
          isRtl
            ? "جدول سایزینگ گلند کابل متریک و PG"
            : "Metric (EN 62444) & PG (DIN 40430) Cable Glands"
        }
        headerAction={
          <div className="flex flex-wrap items-center gap-1.5">
            <StandardBadge refData={GLAND_METRIC_REF} />
            <StandardBadge refData={GLAND_PG_REF} />
          </div>
        }
      >
        <CableGlandSvg />
        <EngineeringTable
          rows={VALIDATED_CABLE_GLANDS}
          columns={glandColumns}
          initialQuery={initialGlandQuery}
          searchTextForRow={(r) => `${r.thread} ${r.standard} ${r.cableOdRangeMm}`}
        />
      </SurfaceCard>
    </div>
  );
}
