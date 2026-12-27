import { useI18n } from "@core/i18n/useI18n";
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
import {
  calculateBoltTorque,
  IMPERIAL_TORQUE_STANDARD_REF,
  METRIC_TORQUE_STANDARD_REF,
  NUT_FACTOR_PRESETS,
  resolveMetricProofStress,
} from "@metra/engineering-core/mechanical";
import {
  IMPERIAL_STUDS_REF,
  METRIC_FASTENERS_REF,
  VALIDATED_IMPERIAL_STUDS,
  VALIDATED_METRIC_FASTENERS,
  VALIDATED_PROPERTY_CLASSES,
  VALIDATED_STUD_MATERIALS,
} from "@metra/standards-data/mechanical";
import { useMemo } from "react";
import { FastenerSchematicSvg } from "./components/FastenerSchematicSvg";
import { MECHANICAL_COPY } from "./copy";

export type FastenerSystem = "metric" | "stud";

export interface FastenersTorqueTabProps {
  readonly system: FastenerSystem;
  readonly onSystemChange: (sys: FastenerSystem) => void;
  readonly selectedMetricSize: string;
  readonly onMetricSizeChange: (size: string) => void;
  readonly selectedPropertyClass: string;
  readonly onPropertyClassChange: (cls: string) => void;
  readonly selectedStudSize: string;
  readonly onStudSizeChange: (size: string) => void;
  readonly selectedStudGrade: string;
  readonly onStudGradeChange: (grade: string) => void;
  readonly utilizationPct: string;
  readonly onUtilizationPctChange: (val: string) => void;
  readonly nutFactorK: string;
  readonly onNutFactorKChange: (val: string) => void;
}

export function FastenersTorqueTab({
  system,
  onSystemChange,
  selectedMetricSize,
  onMetricSizeChange,
  selectedPropertyClass,
  onPropertyClassChange,
  selectedStudSize,
  onStudSizeChange,
  selectedStudGrade,
  onStudGradeChange,
  utilizationPct,
  onUtilizationPctChange,
  nutFactorK,
  onNutFactorKChange,
}: FastenersTorqueTabProps) {
  const { t, isRtl } = useI18n();
  const activeTorqueRef =
    system === "metric" ? METRIC_TORQUE_STANDARD_REF : IMPERIAL_TORQUE_STANDARD_REF;

  const metricBolt = VALIDATED_METRIC_FASTENERS.find((b) => b.size === selectedMetricSize);
  const propClass = VALIDATED_PROPERTY_CLASSES.find(
    (c) => c.propertyClass === selectedPropertyClass,
  );
  const studBolt = VALIDATED_IMPERIAL_STUDS.find((s) => s.sizeIn === selectedStudSize);
  const studMat = VALIDATED_STUD_MATERIALS.find((m) => m.grade === selectedStudGrade);

  const effectiveSp =
    metricBolt && propClass
      ? resolveMetricProofStress(propClass, metricBolt.diameterMm)
      : (propClass?.proofStressMpa ?? "");

  const isEmpty = utilizationPct.trim() === "" || nutFactorK.trim() === "";

  const torqueResult = useMemo(() => {
    if (isEmpty) return null;
    if (system === "metric" && metricBolt && propClass) {
      return calculateBoltTorque({
        diameterMm: metricBolt.diameterMm,
        stressAreaMm2: metricBolt.stressAreaMm2,
        proofStressMpa: effectiveSp,
        utilizationPct,
        nutFactorK,
      });
    }
    if (system === "stud" && studBolt && studMat) {
      return calculateBoltTorque({
        diameterMm: studBolt.diameterMm,
        stressAreaMm2: studBolt.stressAreaMm2,
        proofStressMpa: studMat.proofStressMpa,
        utilizationPct,
        nutFactorK,
      });
    }
    return null;
  }, [
    isEmpty,
    system,
    metricBolt,
    propClass,
    effectiveSp,
    studBolt,
    studMat,
    utilizationPct,
    nutFactorK,
  ]);

  const errorMessage =
    torqueResult && !torqueResult.ok
      ? torqueResult.error === "invalid-utilization"
        ? isRtl
          ? "درصد بهره‌برداری باید بین 1 تا 100 باشد."
          : "Proof utilization must be between 1% and 100%."
        : t(MECHANICAL_COPY.mustBePositive)
      : undefined;

  const metricRows = useMemo(
    () => VALIDATED_METRIC_FASTENERS.map((r) => ({ id: r.size, ...r })),
    [],
  );

  const metricColumns = useMemo<readonly EngineeringTableColumn<(typeof metricRows)[number]>[]>(
    () => [
      {
        id: "size",
        header: isRtl ? "سایز" : "Size",
        nowrap: true,
        align: "center",
        widthClass: "w-1/4",
        render: (r) => <TechValue className="font-semibold text-accent">{r.size}</TechValue>,
      },
      {
        id: "p",
        header: isRtl ? "گام (mm)" : "Pitch (mm)",
        nowrap: true,
        align: "center",
        widthClass: "w-1/4",
        render: (r) => <TechValue>{r.pitchMm}</TechValue>,
      },
      {
        id: "as",
        header: "A_s (mm²)",
        nowrap: true,
        align: "center",
        widthClass: "w-1/4",
        render: (r) => <TechValue>{r.stressAreaMm2}</TechValue>,
      },
      {
        id: "af",
        header: isRtl ? "آچارخور s (mm)" : "Hex AF s (mm)",
        nowrap: true,
        align: "center",
        widthClass: "w-1/4",
        render: (r) => <TechValue>{r.acrossFlatsMm}</TechValue>,
      },
    ],
    [isRtl],
  );

  const studRows = useMemo(() => VALIDATED_IMPERIAL_STUDS.map((r) => ({ id: r.sizeIn, ...r })), []);

  const studColumns = useMemo<readonly EngineeringTableColumn<(typeof studRows)[number]>[]>(
    () => [
      {
        id: "size",
        header: isRtl ? "سایز (in)" : "Size (in)",
        nowrap: true,
        align: "center",
        widthClass: "w-1/4",
        render: (r) => <TechValue className="font-semibold text-accent">{r.sizeIn}</TechValue>,
      },
      {
        id: "series",
        header: isRtl ? "سری رزوه" : "Series",
        nowrap: true,
        align: "center",
        widthClass: "w-1/4",
        render: (r) => (
          <TechValue>
            {r.threadSeries} ({r.tpi} TPI)
          </TechValue>
        ),
      },
      {
        id: "dmm",
        header: "d (mm)",
        nowrap: true,
        align: "center",
        widthClass: "w-1/4",
        render: (r) => <TechValue>{r.diameterMm}</TechValue>,
      },
      {
        id: "as",
        header: "A_s (mm²)",
        nowrap: true,
        align: "center",
        widthClass: "w-1/4",
        render: (r) => <TechValue>{r.stressAreaMm2}</TechValue>,
      },
    ],
    [isRtl],
  );

  return (
    <div className="flex flex-col gap-4">
      <SurfaceCard
        code={system === "metric" ? "ISO 898-1" : "ASME PCC-1"}
        title={
          isRtl
            ? "محاسبه‌گر پیش‌بار و گشتاور بستن پیچ و استادبولت"
            : "Bolt Preload & Tightening Torque Calculator"
        }
        subtitle={
          isRtl
            ? "T = K · F_p · d • توجه: مطابق ASME PCC-1 اصطکاک رزوه می‌تواند گشتاور واقعی را ±25–35% تغییر دهد."
            : "T = K · F_p · d • Advisory: actual preload varies ±25–35% with friction per ASME PCC-1."
        }
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <StandardBadge refData={activeTorqueRef} />
            <SaveToProjectButton
              dataTestId="save-calc-torque"
              disabled={!torqueResult?.ok}
              buildPayload={() => {
                if (!torqueResult?.ok) return null;
                const sizeLabel = system === "metric" ? selectedMetricSize : selectedStudSize;
                const gradeLabel = system === "metric" ? selectedPropertyClass : selectedStudGrade;
                return {
                  moduleId: "mechanical",
                  toolTitle: {
                    fa: `گشتاور بستن پیچ ${sizeLabel} (${gradeLabel})`,
                    en: `Bolt Torque — ${sizeLabel} (${gradeLabel})`,
                  },
                  route: `/mechanical?tab=fasteners`,
                  standardRefs: [activeTorqueRef],
                  inputs: [
                    {
                      label: { fa: "سایز / کلاس", en: "Size / Class" },
                      value: `${sizeLabel} · ${gradeLabel}`,
                      isCode: true,
                    },
                    {
                      label: { fa: "بهره‌برداری تنش آزمون", en: "Proof Utilization" },
                      value: utilizationPct,
                      unit: "%",
                      isCode: true,
                    },
                    {
                      label: { fa: "ضریب K", en: "Nut Factor K" },
                      value: nutFactorK,
                      isCode: true,
                    },
                  ],
                  outputs: [
                    {
                      label: { fa: "گشتاور بستن (T)", en: "Tightening Torque (T)" },
                      value: torqueResult.torqueNmFormatted,
                      unit: "N·m",
                      highlight: true,
                      isCode: true,
                    },
                    {
                      label: { fa: "نیروی پیش‌بار (F_p)", en: "Bolt Preload (F_p)" },
                      value: torqueResult.preloadKnFormatted,
                      unit: "kN",
                      isCode: true,
                    },
                    {
                      label: { fa: "گشتاور (lbf·ft)", en: "Torque (lbf·ft)" },
                      value: torqueResult.torqueLbfFtFormatted,
                      unit: "lbf·ft",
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
          <SegmentedControl<FastenerSystem>
            ariaLabel={isRtl ? "سیستم پیچ" : "Fastener system"}
            value={system}
            onChange={onSystemChange}
            size="sm"
            options={[
              {
                value: "metric",
                label: isRtl ? "متریک (ISO 261 / 898-1)" : "Metric (ISO 261 / 898-1)",
              },
              {
                value: "stud",
                label: isRtl ? "استادبولت (ASME B1.1 / A193)" : "Stud (ASME B1.1 / A193)",
              },
            ]}
          />
        </div>

        <div className="mb-3 flex flex-wrap items-center gap-1.5">
          {NUT_FACTOR_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onNutFactorKChange(preset.k)}
              className={`metra-control-border rounded-[var(--radius-control)] px-2.5 py-1 text-[11px] font-medium metra-transition ${
                nutFactorK === preset.k
                  ? "bg-accent text-accent-fg border-accent"
                  : "bg-surface-recessed text-ink border-border hover:border-border-strong"
              }`}
            >
              {renderBidiProse(isRtl ? preset.labelFa : preset.labelEn, isRtl)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 md:items-start">
          {system === "metric" ? (
            <>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="bolt-metric-size" className="text-xs font-medium text-ink-muted">
                  {isRtl ? "سایز متریک" : "Metric Size"}
                </label>
                <select
                  id="bolt-metric-size"
                  data-testid="bolt-metric-size"
                  dir="ltr"
                  value={selectedMetricSize}
                  onChange={(e) => onMetricSizeChange(e.target.value)}
                  className="metra-control-border border-border bg-surface text-ink h-10 rounded-[var(--radius-control)] px-3 text-left text-sm font-mono focus:border-accent focus:outline-none"
                >
                  {VALIDATED_METRIC_FASTENERS.map((b) => (
                    <option key={b.size} value={b.size}>
                      {`\u2066${b.size} (As=${b.stressAreaMm2} mm²)\u2069`}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="bolt-prop-class" className="text-xs font-medium text-ink-muted">
                  {isRtl ? "کلاس مقاومتی (ISO 898-1)" : "Property Class (ISO 898-1)"}
                </label>
                <select
                  id="bolt-prop-class"
                  data-testid="bolt-prop-class"
                  dir="ltr"
                  value={selectedPropertyClass}
                  onChange={(e) => onPropertyClassChange(e.target.value)}
                  className="metra-control-border border-border bg-surface text-ink h-10 rounded-[var(--radius-control)] px-3 text-left text-sm font-mono focus:border-accent focus:outline-none"
                >
                  {VALIDATED_PROPERTY_CLASSES.map((c) => {
                    const sp = metricBolt
                      ? resolveMetricProofStress(c, metricBolt.diameterMm)
                      : c.proofStressMpa;
                    const suffix =
                      c.proofStressOver16Mpa && metricBolt
                        ? Number(metricBolt.diameterMm) > 16
                          ? " >M16"
                          : " ≤M16"
                        : "";
                    return (
                      <option key={c.propertyClass} value={c.propertyClass}>
                        {`\u2066${c.propertyClass} (Sp=${sp} MPa${suffix})\u2069`}
                      </option>
                    );
                  })}
                </select>
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="stud-size" className="text-xs font-medium text-ink-muted">
                  {isRtl ? "سایز استادبولت" : "Stud Size"}
                </label>
                <select
                  id="stud-size"
                  data-testid="stud-size"
                  dir="ltr"
                  value={selectedStudSize}
                  onChange={(e) => onStudSizeChange(e.target.value)}
                  className="metra-control-border border-border bg-surface text-ink h-10 rounded-[var(--radius-control)] px-3 text-left text-sm font-mono focus:border-accent focus:outline-none"
                >
                  {VALIDATED_IMPERIAL_STUDS.map((s) => (
                    <option key={s.sizeIn} value={s.sizeIn}>
                      {`\u2066${s.sizeIn} ${s.threadSeries} (As=${s.stressAreaMm2} mm²)\u2069`}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="stud-grade" className="text-xs font-medium text-ink-muted">
                  {isRtl ? "جنس استادبولت" : "Stud Grade"}
                </label>
                <select
                  id="stud-grade"
                  data-testid="stud-grade"
                  dir="ltr"
                  value={selectedStudGrade}
                  onChange={(e) => onStudGradeChange(e.target.value)}
                  className="metra-control-border border-border bg-surface text-ink h-10 rounded-[var(--radius-control)] px-3 text-left text-sm font-mono focus:border-accent focus:outline-none"
                >
                  {VALIDATED_STUD_MATERIALS.map((m) => (
                    <option key={m.grade} value={m.grade}>
                      {`\u2066${m.grade}\u2069`}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          <UnitInput
            label={isRtl ? "درصد تنش آزمون (Proof %)" : "Proof Utilization (%)"}
            value={utilizationPct}
            onChange={(raw) => onUtilizationPctChange(raw)}
            unit="%"
            placeholder="75"
            inputTestId="bolt-util-input"
            hasError={Boolean(errorMessage)}
          />
          <UnitInput
            label={isRtl ? "ضریب اصطکاک مهره (K)" : "Nut Factor (K)"}
            value={nutFactorK}
            onChange={(raw) => onNutFactorKChange(raw)}
            placeholder="0.20"
            inputTestId="bolt-k-input"
            hasError={Boolean(errorMessage)}
          />
        </div>

        {errorMessage ? (
          <p
            role="alert"
            className="mt-3 text-xs font-medium text-status-danger border border-status-danger/40 bg-status-danger/10 rounded-[var(--radius-control)] px-3 py-2"
          >
            {renderBidiProse(errorMessage, isRtl)}
          </p>
        ) : null}

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <ReadoutDisplay
            label={isRtl ? "گشتاور بستن (T)" : "Tightening Torque (T)"}
            value={torqueResult?.ok ? torqueResult.torqueNmFormatted : "—"}
            unit="N·m"
            caption={
              torqueResult?.ok
                ? `${torqueResult.torqueLbfFtFormatted} lbf·ft`
                : t(MECHANICAL_COPY.emptyHint)
            }
            status={torqueResult?.ok ? "nominal" : "idle"}
            size="sm"
          />
          <ReadoutDisplay
            label={isRtl ? "نیروی پیش‌بار (F_p)" : "Bolt Preload (F_p)"}
            value={torqueResult?.ok ? torqueResult.preloadKnFormatted : "—"}
            unit="kN"
            caption={torqueResult?.ok ? `${torqueResult.preloadLbfFormatted} lbf` : undefined}
            status={torqueResult?.ok ? "nominal" : "idle"}
            size="sm"
          />
          <ReadoutDisplay
            label={isRtl ? "تنش کششی هدف" : "Target Tensile Stress"}
            value={torqueResult?.ok ? torqueResult.tensileStressFormatted : "—"}
            unit="MPa"
            caption={
              system === "stud" && studMat
                ? t(studMat.diameterNote)
                : propClass
                  ? `S_p = ${effectiveSp} MPa • ${t(propClass.note)}`
                  : undefined
            }
            size="sm"
          />
        </div>

        <FastenerSchematicSvg
          system={system}
          sizeLabel={system === "metric" ? selectedMetricSize : selectedStudSize}
          diameterMm={
            system === "metric" ? (metricBolt?.diameterMm ?? "—") : (studBolt?.diameterMm ?? "—")
          }
          pitchOrTpi={
            system === "metric"
              ? `P=${metricBolt?.pitchMm ?? "—"} mm`
              : `${studBolt?.tpi ?? "—"} TPI`
          }
          stressAreaMm2={
            system === "metric"
              ? (metricBolt?.stressAreaMm2 ?? "—")
              : (studBolt?.stressAreaMm2 ?? "—")
          }
          acrossFlatsMm={system === "metric" ? metricBolt?.acrossFlatsMm : undefined}
          preloadKn={torqueResult?.ok ? torqueResult.preloadKnFormatted : undefined}
          torqueNm={torqueResult?.ok ? torqueResult.torqueNmFormatted : undefined}
        />
      </SurfaceCard>

      <SurfaceCard
        code={system === "metric" ? "ISO 261" : "ASME B1.1"}
        title={
          system === "metric"
            ? isRtl
              ? "جدول پیچ‌های متریک درشت (M6–M48)"
              : "Metric Coarse Thread Table (M6–M48)"
            : isRtl
              ? "جدول استادبولت‌های اینچی (UNC / 8-UN)"
              : "Imperial Stud Bolt Table (UNC / 8-UN)"
        }
      >
        {system === "metric" ? (
          <EngineeringTable
            rows={metricRows}
            columns={metricColumns}
            standardRef={METRIC_FASTENERS_REF}
            searchPlaceholder={isRtl ? "فیلتر سایز (مثلاً M16)..." : "Filter size (e.g. M16)..."}
            searchTextForRow={(r) => `${r.size} ${r.acrossFlatsMm}`}
          />
        ) : (
          <EngineeringTable
            rows={studRows}
            columns={studColumns}
            standardRef={IMPERIAL_STUDS_REF}
            searchPlaceholder={isRtl ? "فیلتر سایز (مثلاً 3/4)..." : "Filter size (e.g. 3/4)..."}
            searchTextForRow={(r) => `${r.sizeIn} ${r.threadSeries}`}
          />
        )}
      </SurfaceCard>
    </div>
  );
}
