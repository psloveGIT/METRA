import { useI18n } from "@core/i18n/useI18n";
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
  type AsmeB309SlingAngleEntry,
  calculateSlingRigging,
  type SlingConfiguration,
} from "@metra/engineering-core/plant-equipment";
import { ASME_B309_REF, VALIDATED_ASME_B309_ANGLES } from "@metra/standards-data/plant-equipment";
import { useMemo } from "react";
import { PLANT_COPY } from "./copy";
import { SlingAngleSvg } from "./SlingAngleSvg";

export interface RiggingFormState {
  loadMassKg: string;
  configuration: SlingConfiguration;
  angleDeg: string;
}

export interface RiggingSlingTabProps {
  readonly form: RiggingFormState;
  readonly onChange: (next: RiggingFormState) => void;
}

export function RiggingSlingTab({ form, onChange }: RiggingSlingTabProps) {
  const { t, isRtl } = useI18n();

  const res = useMemo(() => {
    if (!form.loadMassKg.trim()) return null;
    if (form.configuration !== "1-vertical" && !form.angleDeg.trim()) return null;
    return calculateSlingRigging({
      loadMassKg: form.loadMassKg,
      configuration: form.configuration,
      angleDeg: form.angleDeg,
    });
  }, [form]);

  const columns: readonly EngineeringTableColumn<AsmeB309SlingAngleEntry>[] = useMemo(
    () => [
      {
        id: "angle",
        header: isRtl ? "زاویه از افق" : "Angle (Horizontal)",
        render: (r) => <TechValue className="font-semibold">{`${r.angleDeg}°`}</TechValue>,
        sortValue: (r) => Number(r.angleDeg),
      },
      {
        id: "mult",
        header: isRtl ? "ضریب کشش (1/sin θ)" : "Multiplier (1/sin θ)",
        render: (r) => <TechValue className="text-accent">{r.tensionFactorLabel}</TechValue>,
        sortValue: (r) => Number(r.multiplier),
      },
      {
        id: "cap",
        header: isRtl ? "ظرفیت مؤثر sin(θ)" : "Capacity sin(θ)",
        render: (r) => <TechValue>{`${r.capacityPct}%`}</TechValue>,
        sortValue: (r) => Number(r.capacityPct),
      },
      {
        id: "status",
        header: isRtl ? "وضعیت ASME B30.9" : "ASME B30.9 Status",
        render: (r) => (
          <MicroLedStatus
            status={r.status === "safe" ? "nominal" : r.status === "caution" ? "warning" : "limit"}
            label={
              r.status === "safe"
                ? isRtl
                  ? "ایمن"
                  : "Safe"
                : r.status === "caution"
                  ? isRtl
                    ? "احتیاط"
                    : "Caution"
                  : isRtl
                    ? "ممنوع"
                    : "Prohibited"
            }
          />
        ),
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
        code="ASME B30.9"
        title={t(PLANT_COPY.rigging.title)}
        subtitle={t(PLANT_COPY.rigging.subtitle)}
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <StandardBadge refData={ASME_B309_REF} />
            <SaveToProjectButton
              dataTestId="save-calc-rigging"
              disabled={!res?.ok}
              buildPayload={() => {
                if (!res?.ok) return null;
                return {
                  moduleId: "plant-equipment",
                  toolTitle: {
                    fa: "باربرداری و زاویه اسلینگ (ASME B30.9)",
                    en: "Sling Rigging Calculation (ASME B30.9)",
                  },
                  route: `/plant-equipment?tab=rigging&angle=${encodeURIComponent(res.appliedAngleDeg)}`,
                  standardRefs: [ASME_B309_REF],
                  inputs: [
                    {
                      label: { fa: "جرم بار", en: "Load Mass" },
                      value: form.loadMassKg,
                      unit: "kg",
                      isCode: true,
                    },
                    {
                      label: { fa: "زاویه از افق", en: "Sling Angle" },
                      value: res.appliedAngleDeg,
                      unit: "°",
                      isCode: true,
                    },
                  ],
                  outputs: [
                    {
                      label: { fa: "کشش هر رشته", en: "Tension / Leg" },
                      value: res.tensionPerLegKgf,
                      unit: "kgf",
                      highlight: true,
                      isCode: true,
                    },
                    {
                      label: { fa: "حداقل WLL", en: "Min WLL / Leg" },
                      value: res.minRequiredWllKgf,
                      unit: "kgf",
                      highlight: true,
                      isCode: true,
                    },
                    {
                      label: { fa: "ضریب زاویه", en: "Angle Multiplier" },
                      value: `${res.angleMultiplier}×`,
                      isCode: true,
                    },
                  ],
                  verdict: {
                    status:
                      res.status === "safe"
                        ? "nominal"
                        : res.status === "caution"
                          ? "warning"
                          : "limit",
                    label: {
                      fa:
                        res.status === "prohibited"
                          ? "ممنوع (< 30°)"
                          : res.status === "caution"
                            ? "احتیاط (30°–45°)"
                            : "ایمن",
                      en:
                        res.status === "prohibited"
                          ? "Prohibited (< 30°)"
                          : res.status === "caution"
                            ? "Caution (30°–45°)"
                            : "Safe",
                    },
                  },
                };
              }}
            />
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          <SegmentedControl
            ariaLabel={isRtl ? "آرایش اسلینگ" : "Sling Configuration"}
            value={form.configuration}
            onChange={(v) => onChange({ ...form, configuration: v as SlingConfiguration })}
            options={[
              { value: "1-vertical", label: isRtl ? "۱ رشته عمودی" : "1-Leg Vertical" },
              { value: "2-leg", label: isRtl ? "۲ رشته (Bridle)" : "2-Leg Bridle" },
              { value: "3-4-rigid", label: isRtl ? "۳/۴ رشته بار صلب" : "3/4-Leg Rigid" },
              { value: "2-choker", label: isRtl ? "۲ رشته خفه (Choker)" : "2-Leg Choker" },
            ]}
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <UnitInput
              inputTestId="sling-mass"
              label={isRtl ? "جرم بار (Mass)" : "Load Mass"}
              value={form.loadMassKg}
              onChange={(v) => onChange({ ...form, loadMassKg: v })}
              unit="kg"
              error={
                res && !res.ok && res.field === "loadMassKg"
                  ? t(
                      res.error === "must-be-positive"
                        ? PLANT_COPY.common.errorMustBePositive
                        : PLANT_COPY.common.errorInvalidNumber,
                    )
                  : undefined
              }
            />
            <UnitInput
              inputTestId="sling-angle"
              label={isRtl ? "زاویه از سطح افق (θ)" : "Angle from Horizontal (θ)"}
              value={form.configuration === "1-vertical" ? "90" : form.angleDeg}
              onChange={(v) => onChange({ ...form, angleDeg: v })}
              unit="°"
              disabled={form.configuration === "1-vertical"}
              error={
                res && !res.ok && res.field === "angleDeg"
                  ? isRtl
                    ? "زاویه باید در بازه (0, 90] درجه باشد."
                    : "Angle must be in (0, 90] degrees."
                  : undefined
              }
            />
          </div>

          <SlingAngleSvg
            angleDeg={res?.ok ? Number(res.appliedAngleDeg) : Number(form.angleDeg) || 60}
            multiplier={res?.ok ? res.angleMultiplier : "—"}
            tensionLabel={res?.ok ? `${res.tensionPerLegKgf} kgf` : "—"}
            isVertical={form.configuration === "1-vertical"}
            status={res?.ok ? res.status : "safe"}
          />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <ReadoutDisplay
              label={isRtl ? "تعداد رشته مؤثر" : "Effective Legs"}
              value={res?.ok ? String(res.effectiveLegs) : "—"}
              status={res?.ok ? "nominal" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              label={isRtl ? "ضریب زاویه (1/sin θ)" : "Angle Multiplier"}
              value={res?.ok ? `${res.angleMultiplier}×` : "—"}
              status={
                res?.ok
                  ? res.status === "prohibited"
                    ? "limit"
                    : res.status === "caution"
                      ? "warning"
                      : "nominal"
                  : "idle"
              }
              size="sm"
            />
            <ReadoutDisplay
              label={isRtl ? "کشش هر رشته" : "Tension / Leg"}
              value={res?.ok ? res.tensionPerLegKgf : "—"}
              unit="kgf"
              caption={res?.ok ? `${res.tensionPerLegKn} kN` : undefined}
              status={
                res?.ok
                  ? res.status === "prohibited"
                    ? "limit"
                    : res.status === "caution"
                      ? "warning"
                      : "nominal"
                  : "idle"
              }
              size="sm"
            />
            <ReadoutDisplay
              label={isRtl ? "نیروی فشاری افقی" : "Inward Force / Leg"}
              value={res?.ok ? res.horizontalForceKn : "—"}
              unit="kN"
              status={res?.ok ? "nominal" : "idle"}
              size="sm"
              dataTestId="sling-horizontal-force"
            />
            <ReadoutDisplay
              label={isRtl ? "حداقل WLL لازم هر رشته" : "Min WLL / Leg"}
              value={res?.ok ? res.minRequiredWllKgf : "—"}
              unit="kgf"
              caption={
                res?.ok && res.chokerFactorApplied
                  ? isRtl
                    ? "با ضریب خفه 0.80"
                    : "Incl. 0.80 choker factor"
                  : undefined
              }
              status={res?.ok ? "nominal" : "idle"}
              size="sm"
            />
          </div>

          {res?.ok && res.status === "prohibited" && (
            <div
              role="alert"
              data-testid="sling-prohibited-alert"
              className="metra-border rounded-md border-status-danger bg-surface-elevated px-3 py-2 text-xs font-semibold text-status-danger"
            >
              {renderBidiProse(
                isRtl
                  ? "ممنوع طبق ASME B30.9: زاویه کمتر از 30° از افق باعث افزایش بیش از ۲ برابری کشش اسلینگ و خطر پارگی می‌شود!"
                  : "PROHIBITED per ASME B30.9: sling angles below 30° from horizontal exceed 2× load tension!",
                isRtl,
              )}
            </div>
          )}
          {res?.ok && res.status === "caution" && (
            <div className="metra-border rounded-md border-status-warn bg-surface-elevated px-3 py-2 text-xs text-status-warn">
              {renderBidiProse(
                isRtl
                  ? "احتیاط: زاویه در بازه 30°–45° است؛ در صورت امکان از اسلینگ بلندتر یا تیر پخش‌کن (Spreader Beam) استفاده کنید."
                  : "Caution: angle is between 30° and 45°; consider longer slings or a spreader beam.",
                isRtl,
              )}
            </div>
          )}

          {form.configuration === "3-4-rigid" && (
            <p className="text-xs text-ink-muted">
              {renderBidiProse(
                isRtl
                  ? "قانون بار صلب ASME B30.9: در بلند کردن اجسام صلب با ۳ یا ۴ رشته، فرض می‌شود تنها ۲ رشته بار را تحمل می‌کنند."
                  : "ASME B30.9 rigid-load rule: for 3- or 4-leg slings lifting rigid loads, only 2 legs are assumed to share the weight.",
                isRtl,
              )}
            </p>
          )}

          <EngineeringTable
            rows={VALIDATED_ASME_B309_ANGLES}
            columns={columns}
            searchTextForRow={(r) =>
              `${r.angleDeg} ${r.multiplier} ${r.capacityPct} ${r.status} ${r.notes.fa} ${r.notes.en}`
            }
            searchPlaceholder={isRtl ? "جستجو..." : "Filter..."}
          />
        </div>
      </SurfaceCard>
    </div>
  );
}
