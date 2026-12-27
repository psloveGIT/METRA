import { useI18n } from "@core/i18n/useI18n";
import {
  EngineeringTable,
  type EngineeringTableColumn,
  ReadoutDisplay,
  SegmentedControl,
  StandardBadge,
  SurfaceCard,
  TechValue,
  UnitInput,
} from "@core/ui";
import { SaveToProjectButton } from "@core/workbench";
import { toLatinDigits } from "@metra/engineering-core";
import {
  calculateTapDrill,
  TAP_DRILL_CALC_REF,
  type TapDrillRowEntry,
} from "@metra/engineering-core/reference-wiki";
import {
  METRIC_DRILL_REF,
  UNC_DRILL_REF,
  VALIDATED_METRIC_DRILLS,
  VALIDATED_UNC_DRILLS,
} from "@metra/standards-data/reference-wiki";
import { useMemo } from "react";
import { WIKI_COPY } from "./copy";

export interface WorkshopFormState {
  readonly system: "metric" | "unc";
  readonly majorDia: string;
  readonly pitch: string;
  readonly threadPct: string;
}

export interface WorkshopTabProps {
  readonly form: WorkshopFormState;
  readonly onChange: (patch: Partial<WorkshopFormState>) => void;
  readonly initialQuery?: string;
}

export function WorkshopTab({ form, onChange, initialQuery }: WorkshopTabProps) {
  const { t, isRtl } = useI18n();
  const errs = WIKI_COPY.errors;
  const { system, majorDia, pitch, threadPct } = form;

  const calc = useMemo(() => {
    if (majorDia.trim() === "" || pitch.trim() === "") {
      return { idle: true as const };
    }
    return {
      idle: false as const,
      res: calculateTapDrill({ majorDiaMm: majorDia, pitchMm: pitch, threadPct }),
    };
  }, [majorDia, pitch, threadPct]);

  const errField = !calc.idle && !calc.res.ok ? calc.res.field : undefined;
  const errMsg =
    !calc.idle && !calc.res.ok
      ? calc.res.error === "pitch-exceeds-dia"
        ? t(errs.pitchExceedsDia)
        : calc.res.error === "out-of-range"
          ? t(errs.outOfRange)
          : calc.res.error === "must-be-positive"
            ? t(errs.mustBePositive)
            : t(errs.invalidNumber)
      : undefined;

  const columns: readonly EngineeringTableColumn<TapDrillRowEntry>[] = useMemo(() => {
    const base: EngineeringTableColumn<TapDrillRowEntry>[] = [
      {
        id: "desig",
        header: isRtl ? "رزوه" : "Thread",
        nowrap: true,
        render: (r) => <TechValue className="font-semibold text-accent">{r.designation}</TechValue>,
      },
      {
        id: "pitch",
        header: system === "metric" ? (isRtl ? "گام (mm)" : "Pitch (mm)") : "TPI",
        nowrap: true,
        render: (r) => <TechValue>{r.pitchOrTpi.replace(/\s*(?:mm|TPI)$/i, "")}</TechValue>,
      },
      {
        id: "tap",
        header: isRtl ? "مته قلاویز ~75% (mm)" : "Tap Drill ~75% (mm)",
        nowrap: true,
        render: (r) => <TechValue className="font-semibold">{r.tapDrillMm}</TechValue>,
      },
    ];
    if (system === "unc") {
      base.push({
        id: "note",
        header: isRtl ? "مته اینچی استاندارد" : "Standard Imperial Drill",
        nowrap: true,
        render: (r) => <TechValue>{r.tapDrillNote}</TechValue>,
      });
    }
    base.push(
      {
        id: "close",
        header: isRtl ? "آزاد دقیق (mm)" : "Close (mm)",
        align: "end",
        nowrap: true,
        render: (r) => <TechValue>{r.clearanceCloseMm}</TechValue>,
      },
      {
        id: "med",
        header: isRtl ? "آزاد متوسط (mm)" : "Medium (mm)",
        align: "end",
        nowrap: true,
        render: (r) => <TechValue>{r.clearanceMediumMm}</TechValue>,
      },
      {
        id: "free",
        header: isRtl ? "آزاد گشاد (mm)" : "Free (mm)",
        align: "end",
        nowrap: true,
        render: (r) => <TechValue>{r.clearanceFreeMm}</TechValue>,
      },
    );
    return base;
  }, [isRtl, system]);

  return (
    <div className="flex flex-col gap-5">
      <SurfaceCard
        code="TAP-CALC"
        title={
          isRtl ? "محاسبه‌گر دقیق مته قلاویز (ISO 261 / ASME B1.1)" : "Custom Tap Drill Calculator"
        }
        subtitle="D_drill = D_major − (%Thread / 100) × 1.2990 × P"
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <StandardBadge refData={TAP_DRILL_CALC_REF} />
            <SaveToProjectButton
              dataTestId="save-calc-tap"
              disabled={calc.idle || !calc.res.ok}
              buildPayload={() => {
                if (calc.idle || !calc.res.ok) return null;
                const cleanDia = toLatinDigits(majorDia.trim());
                const cleanPitch = toLatinDigits(pitch.trim());
                return {
                  moduleId: "reference-wiki",
                  toolTitle: {
                    fa: `محاسبه مته قلاویز M${cleanDia}×${cleanPitch}`,
                    en: `Tap Drill — M${cleanDia}×${cleanPitch}`,
                  },
                  route: "/reference-wiki?tab=workshop",
                  standardRefs: [TAP_DRILL_CALC_REF],
                  inputs: [
                    {
                      label: { fa: "قطر نامی", en: "Major Diameter" },
                      value: majorDia,
                      unit: "mm",
                      isCode: true,
                    },
                    {
                      label: { fa: "گام رزوه", en: "Pitch" },
                      value: pitch,
                      unit: "mm",
                      isCode: true,
                    },
                    {
                      label: { fa: "درصد درگیری", en: "% Thread" },
                      value: threadPct,
                      unit: "%",
                      isCode: true,
                    },
                  ],
                  outputs: [
                    {
                      label: { fa: "قطر مته دقیق (D_drill)", en: "Calculated Drill (D_drill)" },
                      value: calc.res.exactDrillFormatted,
                      unit: "mm",
                      highlight: true,
                      isCode: true,
                    },
                    {
                      label: { fa: "نزدیک‌ترین مته (0.1 mm)", en: "Nearest 0.1 mm" },
                      value: calc.res.nearestTenthFormatted,
                      unit: "mm",
                      isCode: true,
                    },
                  ],
                };
              }}
            />
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <UnitInput
            inputTestId="tap-major-input"
            label={isRtl ? "قطر نامی (D_major)" : "Major Diameter"}
            unit="mm"
            value={majorDia}
            onChange={(v) => onChange({ majorDia: v })}
            error={errField === "majorDia" ? errMsg : undefined}
            placeholder="10"
          />
          <UnitInput
            inputTestId="tap-pitch-input"
            label={isRtl ? "گام رزوه (P)" : "Thread Pitch (P)"}
            unit="mm"
            value={pitch}
            onChange={(v) => onChange({ pitch: v })}
            error={errField === "pitch" ? errMsg : undefined}
            placeholder="1.5"
          />
          <UnitInput
            inputTestId="tap-pct-input"
            label={isRtl ? "درصد درگیری رزوه" : "% Thread Engagement"}
            unit="%"
            value={threadPct}
            onChange={(v) => onChange({ threadPct: v })}
            error={errField === "threadPct" ? errMsg : undefined}
            placeholder="75"
          />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <ReadoutDisplay
            label={isRtl ? "قطر مته محاسبه‌شده (D_drill)" : "Calculated Tap Drill"}
            value={!calc.idle && calc.res.ok ? calc.res.exactDrillFormatted : "—"}
            unit="mm"
            status={!calc.idle && calc.res.ok ? "nominal" : "idle"}
            size="sm"
            dataTestId="tap-readout-drill"
          />
          <ReadoutDisplay
            label={isRtl ? "نزدیک‌ترین مته (0.1 mm)" : "Nearest 0.1 mm Drill"}
            value={!calc.idle && calc.res.ok ? calc.res.nearestTenthFormatted : "—"}
            unit="mm"
            status={!calc.idle && calc.res.ok ? "nominal" : "idle"}
            size="sm"
          />
          <ReadoutDisplay
            label={isRtl ? "قاعده سریع متریک (D − P)" : "ISO Rule (D − P)"}
            value={!calc.idle && calc.res.ok ? calc.res.isoStandardDrillFormatted : "—"}
            unit="mm"
            status={!calc.idle && calc.res.ok ? "nominal" : "idle"}
            size="sm"
            dataTestId="tap-readout-iso"
          />
        </div>
      </SurfaceCard>

      <SurfaceCard
        code="DRILLS"
        title={
          isRtl
            ? "جدول مته قلاویز و سوراخ‌های آزاد (متریک / UNC)"
            : "Tap Drill & Clearance Hole Tables"
        }
        headerAction={
          <StandardBadge refData={system === "metric" ? METRIC_DRILL_REF : UNC_DRILL_REF} />
        }
      >
        <div className="mb-4 max-w-sm">
          <SegmentedControl
            ariaLabel={isRtl ? "سیستم رزوه" : "Thread System"}
            size="sm"
            fullWidth
            value={system}
            onChange={(v) => onChange({ system: v })}
            options={[
              { value: "metric", label: isRtl ? "متریک (M3–M36)" : "Metric (M3–M36)" },
              { value: "unc", label: isRtl ? 'اینچی UNC (#6–1")' : 'Imperial UNC (#6–1")' },
            ]}
            dataTestId="workshop-system-toggle"
          />
        </div>

        <EngineeringTable
          rows={system === "metric" ? VALIDATED_METRIC_DRILLS : VALIDATED_UNC_DRILLS}
          columns={columns}
          initialQuery={initialQuery}
          searchTextForRow={(r) => `${r.designation} ${r.tapDrillMm} ${r.tapDrillNote}`}
        />
      </SurfaceCard>
    </div>
  );
}
