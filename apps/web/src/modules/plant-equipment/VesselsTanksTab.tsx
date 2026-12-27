import { useI18n } from "@core/i18n/useI18n";
import { navigateToRoute } from "@core/router/useHashRoute";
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
import { EngineeringDecimal } from "@metra/engineering-core";
import {
  type Api650MinPlateEntry,
  calculateApi650Tank,
  calculateAsmeVesselThickness,
  type VesselComponentType,
} from "@metra/engineering-core/plant-equipment";
import {
  API_650_REF,
  ASME_VIII_REF,
  VALIDATED_API_650_MATERIALS,
  VALIDATED_API_650_MIN_PLATES,
  VALIDATED_ASME_JOINT_EFF,
  VALIDATED_ASME_VESSEL_MATERIALS,
} from "@metra/standards-data/plant-equipment";
import { ArrowUpRight } from "lucide-react";
import { useMemo, useState } from "react";
import { VesselTankSchematicSvg } from "./components/VesselTankSchematicSvg";
import { PLANT_COPY } from "./copy";

export interface VesselsFormState {
  componentType: VesselComponentType;
  designPressureMpa: string;
  insideRadiusMm: string;
  allowableStressMpa: string;
  jointEfficiency: string;
  corrosionAllowanceMm: string;
  nominalThicknessMm: string;
  // API 650
  tankDiameterM: string;
  liquidHeightM: string;
  tankSg: string;
  tankSdMpa: string;
  tankStMpa: string;
  tankCaMm: string;
}

export interface VesselsTanksTabProps {
  readonly form: VesselsFormState;
  readonly onChange: (next: VesselsFormState) => void;
}

export function VesselsTanksTab({ form, onChange }: VesselsTanksTabProps) {
  const { t, isRtl } = useI18n();
  const [selectedVesselMatId, setSelectedVesselMatId] = useState<string | null>(
    () =>
      VALIDATED_ASME_VESSEL_MATERIALS.find(
        (m) => m.allowableStressMpa === form.allowableStressMpa.trim(),
      )?.id ?? null,
  );

  const asmeRes = useMemo(() => {
    if (
      !form.designPressureMpa.trim() ||
      !form.insideRadiusMm.trim() ||
      !form.allowableStressMpa.trim() ||
      !form.jointEfficiency.trim()
    ) {
      return null;
    }
    return calculateAsmeVesselThickness({
      componentType: form.componentType,
      designPressureMpa: form.designPressureMpa,
      insideRadiusMm: form.insideRadiusMm,
      allowableStressMpa: form.allowableStressMpa,
      jointEfficiency: form.jointEfficiency,
      corrosionAllowanceMm: form.corrosionAllowanceMm,
      nominalThicknessMm: form.nominalThicknessMm,
    });
  }, [
    form.componentType,
    form.designPressureMpa,
    form.insideRadiusMm,
    form.allowableStressMpa,
    form.jointEfficiency,
    form.corrosionAllowanceMm,
    form.nominalThicknessMm,
  ]);

  const tankRes = useMemo(() => {
    if (
      !form.tankDiameterM.trim() ||
      !form.liquidHeightM.trim() ||
      !form.tankSg.trim() ||
      !form.tankSdMpa.trim() ||
      !form.tankStMpa.trim()
    ) {
      return null;
    }
    return calculateApi650Tank({
      diameterM: form.tankDiameterM,
      liquidHeightM: form.liquidHeightM,
      specificGravity: form.tankSg,
      sdMpa: form.tankSdMpa,
      stMpa: form.tankStMpa,
      corrosionAllowanceMm: form.tankCaMm,
    });
  }, [
    form.tankDiameterM,
    form.liquidHeightM,
    form.tankSg,
    form.tankSdMpa,
    form.tankStMpa,
    form.tankCaMm,
  ]);

  const asmeErr = (field: string): string | undefined => {
    if (!asmeRes || asmeRes.ok || asmeRes.field !== field) return undefined;
    if (asmeRes.error === "pressure-exceeds-stress-limit") {
      return isRtl ? "فشار بیش از حد مجاز تنش/راندمان جوش است." : "Pressure exceeds stress limit.";
    }
    if (asmeRes.error === "invalid-efficiency") {
      return isRtl ? "راندمان E باید در بازه (0, 1] باشد." : "E must be in (0, 1].";
    }
    return t(
      asmeRes.error === "must-be-positive"
        ? PLANT_COPY.common.errorMustBePositive
        : asmeRes.error === "must-be-non-negative"
          ? PLANT_COPY.common.errorMustBeNonNegative
          : PLANT_COPY.common.errorInvalidNumber,
    );
  };

  const tankErr = (field: string): string | undefined => {
    if (!tankRes || tankRes.ok || tankRes.field !== field) return undefined;
    if (tankRes.error === "diameter-exceeds-1ft-limit") {
      return isRtl
        ? "روش ۱ فوت API 650 محدود به قطر حداکثر 61 m است."
        : "API 650 1-Foot method is limited to D ≤ 61 m.";
    }
    if (tankRes.error === "height-too-low") {
      return isRtl ? "ارتفاع مایع باید بزرگ‌تر از 0.3 m باشد." : "Liquid height must exceed 0.3 m.";
    }
    return t(
      tankRes.error === "must-be-positive"
        ? PLANT_COPY.common.errorMustBePositive
        : tankRes.error === "must-be-non-negative"
          ? PLANT_COPY.common.errorMustBeNonNegative
          : PLANT_COPY.common.errorInvalidNumber,
    );
  };

  const minPlateColumns: readonly EngineeringTableColumn<Api650MinPlateEntry>[] = useMemo(
    () => [
      {
        id: "range",
        header: isRtl ? "بازه قطر مخزن" : "Tank Diameter",
        render: (r) => <TechValue>{r.diameterRangeM}</TechValue>,
      },
      {
        id: "min",
        header: isRtl ? "حداقل ضخامت ورق (mm)" : "Min Plate Thickness (mm)",
        render: (r) => (
          <TechValue className="font-semibold text-accent">{r.minThicknessMm}</TechValue>
        ),
        sortValue: (r) => Number(r.minThicknessMm),
      },
      {
        id: "notes",
        header: isRtl ? "توضیحات" : "Notes",
        render: (r) => (
          <span className="text-xs text-ink-muted">{renderBidiProse(t(r.notes), isRtl)}</span>
        ),
      },
    ],
    [isRtl, t],
  );

  return (
    <div className="flex flex-col gap-5">
      {/* ASME BPVC Section VIII Div. 1 */}
      <SurfaceCard
        code="ASME VIII"
        title={t(PLANT_COPY.vessels.title)}
        subtitle={t(PLANT_COPY.vessels.subtitle)}
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <StandardBadge refData={ASME_VIII_REF} />
            <SaveToProjectButton
              dataTestId="save-calc-vessel"
              disabled={!asmeRes?.ok}
              buildPayload={() => {
                if (!asmeRes?.ok) return null;
                return {
                  moduleId: "plant-equipment",
                  toolTitle: {
                    fa: `مخزن تحت فشار ASME VIII (${asmeRes.codeClause})`,
                    en: `ASME VIII Pressure Vessel (${asmeRes.codeClause})`,
                  },
                  route: "/plant-equipment?tab=vessels",
                  standardRefs: [ASME_VIII_REF],
                  inputs: [
                    {
                      label: { fa: "فشار طراحی (P)", en: "Design P" },
                      value: form.designPressureMpa,
                      unit: "MPa",
                      isCode: true,
                    },
                    {
                      label: { fa: "شعاع داخلی (R)", en: "Inside Radius" },
                      value: form.insideRadiusMm,
                      unit: "mm",
                      isCode: true,
                    },
                    {
                      label: { fa: "تنش مجاز (S)", en: "Allowable S" },
                      value: form.allowableStressMpa,
                      unit: "MPa",
                      isCode: true,
                    },
                  ],
                  outputs: [
                    {
                      label: { fa: "ضخامت لازم (+CA)", en: "Required t (+CA)" },
                      value: asmeRes.requiredThicknessMm,
                      unit: "mm",
                      highlight: true,
                      isCode: true,
                    },
                    {
                      label: { fa: "MAWP", en: "MAWP" },
                      value: asmeRes.mawpMpa,
                      unit: "MPa",
                      highlight: true,
                      isCode: true,
                    },
                  ],
                  verdict:
                    asmeRes.thickWallWarning || asmeRes.thinHeadBucklingWarning
                      ? {
                          status: "warning",
                          label: {
                            fa: "بررسی تکمیلی Appendix 1-4 الزامی",
                            en: "Verify Mandatory Appendix 1-4",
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
          <div className="metra-border flex flex-wrap items-center justify-between gap-2 rounded-lg border-border bg-surface-elevated px-3 py-2 text-xs text-ink-muted">
            <span>{renderBidiProse(t(PLANT_COPY.vessels.steamCrossLink), isRtl)}</span>
            <button
              type="button"
              onClick={() => navigateToRoute("/mechanical?tab=steam")}
              className="metra-border inline-flex items-center gap-1 rounded-md border-accent bg-surface px-2.5 py-1 text-xs font-medium text-accent hover:bg-accent hover:text-accent-fg"
            >
              <span>{t(PLANT_COPY.vessels.openSteamBtn)}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <SegmentedControl
            ariaLabel={isRtl ? "هندسه مخزن تحت فشار" : "Pressure Vessel Component"}
            value={form.componentType}
            onChange={(v) => onChange({ ...form, componentType: v as VesselComponentType })}
            options={[
              {
                value: "cylindrical-shell",
                label: isRtl ? "پوسته استوانه‌ای (UG-27)" : "Shell (UG-27)",
              },
              {
                value: "ellipsoidal-head",
                label: isRtl ? "عدسی بیضوی ۲:۱ (UG-32d)" : "2:1 Ellip. (UG-32d)",
              },
              {
                value: "hemispherical-head",
                label: isRtl ? "عدسی نیم‌کره (UG-32f)" : "Hemi Head (UG-32f)",
              },
            ]}
          />

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-ink-muted">
              {isRtl ? "متریال مرجع:" : "Material Preset:"}
            </span>
            {VALIDATED_ASME_VESSEL_MATERIALS.map((mat) => {
              const isActive =
                selectedVesselMatId === mat.id &&
                form.allowableStressMpa.trim() === mat.allowableStressMpa;
              return (
                <button
                  key={mat.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    setSelectedVesselMatId(mat.id);
                    onChange({ ...form, allowableStressMpa: mat.allowableStressMpa });
                  }}
                  className={`metra-border rounded-md px-2.5 py-1 text-xs cursor-pointer ${
                    isActive
                      ? "border-accent bg-accent text-accent-fg"
                      : "border-border bg-surface-elevated text-ink hover:border-accent"
                  }`}
                >
                  <TechValue>{`${mat.grade} (${mat.allowableStressMpa} MPa)`}</TechValue>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-ink-muted">
              {isRtl ? "راندمان جوش UW-12:" : "Weld Joint E:"}
            </span>
            {VALIDATED_ASME_JOINT_EFF.map((je) => {
              const isActive = form.jointEfficiency === je.efficiency;
              return (
                <button
                  key={je.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onChange({ ...form, jointEfficiency: je.efficiency })}
                  className={`metra-border rounded-md px-2.5 py-1 text-xs cursor-pointer ${
                    isActive
                      ? "border-accent bg-accent text-accent-fg"
                      : "border-border bg-surface-elevated text-ink hover:border-accent"
                  }`}
                >
                  <TechValue>{`${je.code}: ${je.efficiency}`}</TechValue>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <UnitInput
              inputTestId="v-p"
              label={isRtl ? "فشار طراحی (P)" : "Design P"}
              value={form.designPressureMpa}
              onChange={(v) => onChange({ ...form, designPressureMpa: v })}
              unit="MPa"
              error={asmeErr("designPressureMpa")}
            />
            <UnitInput
              inputTestId="v-r"
              label={isRtl ? "شعاع داخلی (R)" : "Inside Radius R"}
              value={form.insideRadiusMm}
              onChange={(v) => onChange({ ...form, insideRadiusMm: v })}
              unit="mm"
              error={asmeErr("insideRadiusMm")}
            />
            <UnitInput
              inputTestId="v-s"
              label={isRtl ? "تنش مجاز (S)" : "Allowable S"}
              value={form.allowableStressMpa}
              onChange={(v) => {
                const selectedMat = VALIDATED_ASME_VESSEL_MATERIALS.find(
                  (m) => m.id === selectedVesselMatId,
                );
                if (selectedMat && v.trim() !== selectedMat.allowableStressMpa) {
                  setSelectedVesselMatId(null);
                }
                onChange({ ...form, allowableStressMpa: v });
              }}
              unit="MPa"
              error={asmeErr("allowableStressMpa")}
            />
            <UnitInput
              inputTestId="v-e"
              label={isRtl ? "راندمان جوش (E)" : "Efficiency E"}
              value={form.jointEfficiency}
              onChange={(v) => onChange({ ...form, jointEfficiency: v })}
              error={asmeErr("jointEfficiency")}
            />
            <UnitInput
              inputTestId="v-ca"
              label={isRtl ? "خوردگی مجاز (CA)" : "Corrosion CA"}
              value={form.corrosionAllowanceMm}
              onChange={(v) => onChange({ ...form, corrosionAllowanceMm: v })}
              unit="mm"
              error={asmeErr("corrosionAllowanceMm")}
            />
            <UnitInput
              inputTestId="v-nom"
              label={isRtl ? "ضخامت اسمی (اختیاری)" : "Nominal t (opt)"}
              value={form.nominalThicknessMm}
              onChange={(v) => onChange({ ...form, nominalThicknessMm: v })}
              unit="mm"
              error={asmeErr("nominalThicknessMm")}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <ReadoutDisplay
              label={isRtl ? "حداقل ضخامت بدون CA" : "Min t (excl. CA)"}
              value={asmeRes?.ok ? asmeRes.minCorrodedThicknessMm : "—"}
              unit="mm"
              status={asmeRes?.ok ? "nominal" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              label={isRtl ? "ضخامت لازم با CA" : "Required t (+CA)"}
              value={asmeRes?.ok ? asmeRes.requiredThicknessMm : "—"}
              unit="mm"
              status={asmeRes?.ok ? "nominal" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              label={isRtl ? "ضخامت اسمی مبنا" : "Nominal Thickness"}
              value={asmeRes?.ok ? asmeRes.nominalThicknessMm : "—"}
              unit="mm"
              status={asmeRes?.ok ? "nominal" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              label="MAWP"
              value={asmeRes?.ok ? asmeRes.mawpMpa : "—"}
              unit="MPa"
              status={asmeRes?.ok ? (asmeRes.thickWallWarning ? "warning" : "nominal") : "idle"}
              size="sm"
            />
          </div>

          {asmeRes?.ok && asmeRes.thickWallWarning && (
            <div className="metra-border rounded-md border-status-warn bg-surface-elevated px-3 py-2 text-xs text-status-warn">
              {renderBidiProse(
                isRtl
                  ? asmeRes.codeClause === "UG-32(d)"
                    ? "هشدار جدار ضخیم UG-32(d): نسبت t/D > 0.08 یا P > 0.16·S·E است؛ صحت عدسی بیضوی ۲:۱ مطابق Mandatory Appendix 1-4 بررسی شود."
                    : "هشدار جدار ضخیم: نسبت فشار یا ضخامت خارج از بازه جدار نازک UG-27/32 است؛ روابط Mandatory Appendix 1-2 بررسی شود."
                  : asmeRes.codeClause === "UG-32(d)"
                    ? "Thick-head warning (UG-32(d)): t/D > 0.08 or P > 0.16·S·E; verify 2:1 ellipsoidal head under Mandatory Appendix 1-4."
                    : "Thick-wall warning: check ASME VIII Mandatory Appendix 1-2 formulas.",
                isRtl,
              )}
            </div>
          )}

          {asmeRes?.ok && asmeRes.thinHeadBucklingWarning && (
            <div
              role="alert"
              data-testid="vessel-buckling-warning"
              className="metra-border rounded-md border-status-warn bg-surface-elevated px-3 py-2 text-xs text-status-warn"
            >
              {renderBidiProse(
                isRtl
                  ? "هشدار کمانش زانویی عدسی نازک (ASME VIII Div. 1 Mandatory Appendix 1-4(f)): نسبت t_s / L < 0.002 (با L = 0.90·D) است؛ کنترل کمانش داخلی الزامی است."
                  : "Thin-head knuckle buckling warning (ASME VIII Div. 1 Mandatory Appendix 1-4(f)): t_s / L < 0.002 (with L = 0.90·D); check internal-pressure buckling.",
                isRtl,
              )}
            </div>
          )}

          <VesselTankSchematicSvg
            mode="asme-vessel"
            componentType={form.componentType}
            pressureMpa={form.designPressureMpa}
            radiusMm={form.insideRadiusMm}
            requiredTMm={asmeRes?.ok ? asmeRes.requiredThicknessMm : undefined}
            mawpMpa={asmeRes?.ok ? asmeRes.mawpMpa : undefined}
          />
        </div>
      </SurfaceCard>

      {/* API 650 1-Foot Method */}
      <SurfaceCard
        code="API 650"
        title={
          isRtl
            ? "مخزن ذخیره اتمسفریک — روش ۱ فوت (API 650 13th Ed.)"
            : "Atmospheric Storage Tank — 1-Foot Method (API 650 13th Ed.)"
        }
        subtitle={
          isRtl
            ? "محاسبه ضخامت طراحی t_d، هیدروتست t_t و حداقل ورق جدول 5.6.1.1"
            : "Computes design t_d, hydrotest t_t, and Table 5.6.1.1 minimum plate"
        }
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <StandardBadge refData={API_650_REF} />
            <SaveToProjectButton
              dataTestId="save-calc-tank"
              disabled={!tankRes?.ok}
              buildPayload={() => {
                if (!tankRes?.ok) return null;
                return {
                  moduleId: "plant-equipment",
                  toolTitle: {
                    fa: "مخزن ذخیره اتمسفریک API 650 (روش ۱ فوت)",
                    en: "API 650 Storage Tank (1-Foot Method)",
                  },
                  route: "/plant-equipment?tab=vessels",
                  standardRefs: [API_650_REF],
                  inputs: [
                    {
                      label: { fa: "قطر (D)", en: "Diameter (D)" },
                      value: form.tankDiameterM,
                      unit: "m",
                      isCode: true,
                    },
                    {
                      label: { fa: "ارتفاع مایع (H)", en: "Height (H)" },
                      value: form.liquidHeightM,
                      unit: "m",
                      isCode: true,
                    },
                  ],
                  outputs: [
                    {
                      label: { fa: "ضخامت حاکم", en: "Governing t" },
                      value: tankRes.requiredThicknessMm,
                      unit: "mm",
                      highlight: true,
                      isCode: true,
                    },
                    {
                      label: { fa: "حجم اسمی", en: "Nominal Volume" },
                      value: tankRes.nominalVolumeM3,
                      unit: "m³",
                      isCode: true,
                    },
                  ],
                };
              }}
            />
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-ink-muted">
              {isRtl ? "ورق جدول 5.2a:" : "Table 5.2a Plate:"}
            </span>
            {VALIDATED_API_650_MATERIALS.map((mat) => {
              const isActive =
                form.tankSdMpa.trim() === mat.sdMpa && form.tankStMpa.trim() === mat.stMpa;
              return (
                <button
                  key={mat.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onChange({ ...form, tankSdMpa: mat.sdMpa, tankStMpa: mat.stMpa })}
                  className={`metra-border rounded-md px-2.5 py-1 text-xs cursor-pointer ${
                    isActive
                      ? "border-accent bg-accent text-accent-fg"
                      : "border-border bg-surface-elevated text-ink hover:border-accent"
                  }`}
                >
                  <TechValue>{`${mat.grade} (${mat.sdMpa}/${mat.stMpa})`}</TechValue>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <UnitInput
              inputTestId="tank-d"
              label={isRtl ? "قطر مخزن (D)" : "Diameter D"}
              value={form.tankDiameterM}
              onChange={(v) => onChange({ ...form, tankDiameterM: v })}
              unit="m"
              error={tankErr("diameterM")}
            />
            <UnitInput
              inputTestId="tank-h"
              label={isRtl ? "ارتفاع مایع (H)" : "Height H"}
              value={form.liquidHeightM}
              onChange={(v) => onChange({ ...form, liquidHeightM: v })}
              unit="m"
              error={tankErr("liquidHeightM")}
            />
            <UnitInput
              inputTestId="tank-sg"
              label={isRtl ? "وزن مخصوص (G)" : "Specific Gravity G"}
              value={form.tankSg}
              onChange={(v) => onChange({ ...form, tankSg: v })}
              error={tankErr("specificGravity")}
            />
            <UnitInput
              inputTestId="tank-sd"
              label={isRtl ? "تنش طراحی S_d" : "Design S_d"}
              value={form.tankSdMpa}
              onChange={(v) => onChange({ ...form, tankSdMpa: v })}
              unit="MPa"
              error={tankErr("sdMpa")}
            />
            <UnitInput
              inputTestId="tank-st"
              label={isRtl ? "تنش تست S_t" : "Hydrotest S_t"}
              value={form.tankStMpa}
              onChange={(v) => onChange({ ...form, tankStMpa: v })}
              unit="MPa"
              error={tankErr("stMpa")}
            />
            <UnitInput
              inputTestId="tank-ca"
              label={isRtl ? "خوردگی مجاز (CA)" : "Corrosion CA"}
              value={form.tankCaMm}
              onChange={(v) => onChange({ ...form, tankCaMm: v })}
              unit="mm"
              error={tankErr("corrosionAllowanceMm")}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <ReadoutDisplay
              label="t_d"
              value={tankRes?.ok ? tankRes.tdDesignMm : "—"}
              unit="mm"
              status={tankRes?.ok ? "nominal" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              label="t_t"
              value={tankRes?.ok ? tankRes.ttHydrotestMm : "—"}
              unit="mm"
              status={tankRes?.ok ? "nominal" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              label={isRtl ? "حداقل ورق" : "Min Plate"}
              value={tankRes?.ok ? tankRes.minPlateThicknessMm : "—"}
              unit="mm"
              status={tankRes?.ok ? "nominal" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              label={isRtl ? "ضخامت حاکم" : "Governing t"}
              value={tankRes?.ok ? tankRes.requiredThicknessMm : "—"}
              unit="mm"
              caption={
                tankRes?.ok
                  ? tankRes.governingCriterion === "design"
                    ? isRtl
                      ? "کنترل‌کننده: طراحی"
                      : "Governing: Design"
                    : tankRes.governingCriterion === "hydrotest"
                      ? isRtl
                        ? "کنترل‌کننده: هیدروتست"
                        : "Governing: Hydrotest"
                      : isRtl
                        ? "کنترل‌کننده: حداقل ورق"
                        : "Governing: Min Plate"
                  : undefined
              }
              status={tankRes?.ok ? "nominal" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              label={isRtl ? "حجم اسمی" : "Nominal Volume"}
              value={tankRes?.ok ? tankRes.nominalVolumeM3 : "—"}
              unit="m³"
              caption={tankRes?.ok ? `${tankRes.nominalVolumeBbl} bbl` : undefined}
              status={tankRes?.ok ? "nominal" : "idle"}
              size="sm"
            />
            <ReadoutDisplay
              label={isRtl ? "فشار هیدرواستاتیک کف" : "Base Hydrostatic P"}
              value={tankRes?.ok ? tankRes.baseDesignPressureKpa : "—"}
              unit="kPa"
              caption={
                tankRes?.ok
                  ? (() => {
                      const designBar = new EngineeringDecimal(tankRes.baseDesignPressureKpa)
                        .div("100")
                        .toDecimalPlaces(2)
                        .toString();
                      return isRtl
                        ? `طراحی: ${designBar} bar · هیدروتست: ${tankRes.baseHydroPressureKpa} kPa`
                        : `Design: ${designBar} bar · Hydro: ${tankRes.baseHydroPressureKpa} kPa`;
                    })()
                  : undefined
              }
              status={tankRes?.ok ? "nominal" : "idle"}
              size="sm"
            />
          </div>

          <VesselTankSchematicSvg
            mode="api-tank"
            diameterM={form.tankDiameterM}
            liquidHeightM={form.liquidHeightM}
            governingTMm={tankRes?.ok ? tankRes.requiredThicknessMm : undefined}
            basePressureKpa={tankRes?.ok ? tankRes.baseDesignPressureKpa : undefined}
          />

          <EngineeringTable
            rows={VALIDATED_API_650_MIN_PLATES}
            columns={minPlateColumns}
            searchTextForRow={(r) =>
              `${r.diameterRangeM} ${r.minThicknessMm} ${r.notes.fa} ${r.notes.en}`
            }
            searchPlaceholder={isRtl ? "جستجو..." : "Filter..."}
          />
        </div>
      </SurfaceCard>
    </div>
  );
}
