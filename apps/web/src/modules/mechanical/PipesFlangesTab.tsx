import { useI18n } from "@core/i18n/useI18n";
import type { ComparisonCandidate } from "@core/state/ComparisonProvider";
import {
  AppModal,
  EngineeringTable,
  type EngineeringTableColumn,
  renderBidiProse,
  renderScientificSymbol,
  SegmentedControl,
  StandardBadge,
  SurfaceCard,
  TechValue,
} from "@core/ui";
import {
  derivePipeGeometry,
  type FlangeClass,
  type FlangeEntry,
  PIPE_SCHEDULE_KEYS,
  type PipeEntry,
  type PipeScheduleKey,
  type TubeGaugeEntry,
} from "@metra/engineering-core/mechanical";
import {
  ASME_B3619_REF,
  FITTINGS_B169_REF,
  FLANGES_REF,
  findGasketByNpsAndClass,
  MSS_SP44_NOTE,
  MSS_SP97_REF,
  PIPES_REF,
  TUBE_GAUGES_REF,
  VALIDATED_BRANCH_OUTLETS,
  VALIDATED_FITTINGS,
  VALIDATED_FLANGES,
  VALIDATED_PIPES,
  VALIDATED_TUBE_GAUGES,
} from "@metra/standards-data/mechanical";
import { Eye } from "lucide-react";
import { useMemo, useState } from "react";
import { FittingsOletsSvg } from "./components/FittingsOletsSvg";
import { MECHANICAL_COPY } from "./copy";
import { FlangeBoltCircleSvg } from "./FlangeBoltCircleSvg";
import { PipeSectionSvg } from "./PipeSectionSvg";

export type PipeSubTab = "schedules" | "flanges" | "fittings" | "gauges";

export interface PipesFlangesTabProps {
  readonly subTab: PipeSubTab;
  readonly onSubTabChange: (sub: PipeSubTab) => void;
  readonly selectedSchedule: PipeScheduleKey;
  readonly onScheduleChange: (sch: PipeScheduleKey) => void;
  readonly selectedFlangeClass: FlangeClass;
  readonly onFlangeClassChange: (cls: FlangeClass) => void;
  readonly initialPipeQuery?: string;
  readonly onSendIdToHydraulics: (idMm: string, label: string) => void;
}

interface DerivedPipeRow {
  readonly id: string;
  readonly nps: string;
  readonly dn: number;
  readonly odMm: string;
  readonly odIn: string;
  readonly wallMm: string;
  readonly idMm: string;
  readonly steelAreaCm2: string;
  readonly flowAreaCm2: string;
  readonly massKgPerM: string;
  readonly waterMassKgPerM: string;
  readonly raw: PipeEntry;
  readonly schedule: PipeScheduleKey;
}

type FlangeWithGasket = FlangeEntry & {
  readonly gasket: ReturnType<typeof findGasketByNpsAndClass>;
};

function buildPipeCompareItem(row: DerivedPipeRow): ComparisonCandidate {
  return {
    id: `pipe-${row.raw.id}-${row.schedule}`,
    moduleId: "mechanical",
    code: `NPS ${row.nps} SCH ${row.schedule}`,
    title: {
      fa: `لوله NPS ${row.nps} (DN ${row.dn}) رده ${row.schedule}`,
      en: `Pipe NPS ${row.nps} (DN ${row.dn}) Sch ${row.schedule}`,
    },
    standardRef: row.raw.standardRef,
    properties: [
      { key: "dn", label: { fa: "قطر اسمی (DN)", en: "DN" }, value: `DN ${row.dn}`, isCode: true },
      { key: "od", label: { fa: "قطر خارجی (mm)", en: "OD (mm)" }, value: row.odMm, isCode: true },
      {
        key: "wt",
        label: { fa: "ضخامت جداره (mm)", en: "Wall (mm)" },
        value: row.wallMm,
        isCode: true,
      },
      { key: "id", label: { fa: "قطر داخلی (mm)", en: "ID (mm)" }, value: row.idMm, isCode: true },
      {
        key: "flowArea",
        label: { fa: "سطح مقطع جریان (cm²)", en: "Flow Area (cm²)" },
        value: row.flowAreaCm2,
        isCode: true,
      },
      {
        key: "steelMass",
        label: { fa: "وزن فولاد (kg/m)", en: "Steel Mass (kg/m)" },
        value: row.massKgPerM,
        isCode: true,
      },
      {
        key: "waterMass",
        label: { fa: "وزن آب داخل (kg/m)", en: "Water Mass (kg/m)" },
        value: row.waterMassKgPerM,
        isCode: true,
      },
    ],
  };
}

function buildFlangeCompareItem(row: FlangeWithGasket): ComparisonCandidate {
  return {
    id: `flange-${row.id}`,
    moduleId: "mechanical",
    code: `NPS ${row.nps} CL ${row.pressureClass}`,
    title: {
      fa: `فلنج RF سایز NPS ${row.nps} کلاس ${row.pressureClass}`,
      en: `RF Flange NPS ${row.nps} Class ${row.pressureClass}`,
    },
    standardRef: FLANGES_REF,
    properties: [
      {
        key: "pressureClass",
        label: { fa: "کلاس فشاری", en: "Pressure Class" },
        value: `Class ${row.pressureClass}`,
        isCode: true,
      },
      { key: "od", label: { fa: "قطر خارجی (mm)", en: "OD (mm)" }, value: row.odMm, isCode: true },
      {
        key: "bcd",
        label: { fa: "قطر دایره پیچ (BCD, mm)", en: "Bolt Circle BCD (mm)" },
        value: row.bcdMm,
        isCode: true,
      },
      {
        key: "rf",
        label: { fa: "قطر RF (mm)", en: "Raised Face RF (mm)" },
        value: row.rfDiameterMm,
        isCode: true,
      },
      {
        key: "tf",
        label: { fa: "ضخامت بدون RF (t_f, mm)", en: "Thickness excl. RF (t_f, mm)" },
        value: row.thicknessMm,
        isCode: true,
      },
      {
        key: "bolts",
        label: { fa: "پیچ‌ها (تعداد × سایز)", en: "Bolts (Qty × Size)" },
        value: `${row.boltCount} × ${row.boltSizeIn}`,
        isCode: true,
      },
      {
        key: "boltHole",
        label: { fa: "قطر سوراخ پیچ (mm)", en: "Bolt Hole (mm)" },
        value: row.boltHoleMm,
        isCode: true,
      },
      {
        key: "gasket",
        label: { fa: "گسکت B16.20 OD/ID (mm)", en: "B16.20 Gasket OD/ID (mm)" },
        value: row.gasket
          ? `${row.gasket.swCenteringRingOdMm} / ${row.gasket.swInnerRingIdMm}`
          : "—",
        isCode: true,
      },
    ],
  };
}

export function PipesFlangesTab({
  subTab,
  onSubTabChange,
  selectedSchedule,
  onScheduleChange,
  selectedFlangeClass,
  onFlangeClassChange,
  initialPipeQuery,
  onSendIdToHydraulics,
}: PipesFlangesTabProps) {
  const { t, isRtl } = useI18n();
  const [inspectedPipe, setInspectedPipe] = useState<DerivedPipeRow | null>(null);
  const [inspectedFlange, setInspectedFlange] = useState<FlangeWithGasket | null>(null);

  const pipeRows = useMemo<DerivedPipeRow[]>(() => {
    const out: DerivedPipeRow[] = [];
    for (const pipe of VALIDATED_PIPES) {
      const wt = pipe.schedulesMm[selectedSchedule];
      if (!wt) continue;
      const geom = derivePipeGeometry(pipe.odMm, wt);
      out.push({
        id: `${pipe.id}-${selectedSchedule}`,
        nps: pipe.nps,
        dn: pipe.dn,
        odMm: pipe.odMm,
        odIn: pipe.odIn,
        wallMm: wt,
        idMm: geom.idMmFormatted,
        steelAreaCm2: geom.steelAreaCm2Formatted,
        flowAreaCm2: geom.flowAreaCm2Formatted,
        massKgPerM: geom.carbonSteelMassFormatted,
        waterMassKgPerM: geom.waterMassFormatted,
        raw: pipe,
        schedule: selectedSchedule,
      });
    }
    return out;
  }, [selectedSchedule]);

  const pipeColumns = useMemo<readonly EngineeringTableColumn<DerivedPipeRow>[]>(
    () => [
      {
        id: "nps",
        header: "NPS",
        nowrap: true,
        sortValue: (r) => r.dn,
        render: (r) => <TechValue className="font-semibold">{r.nps}</TechValue>,
      },
      {
        id: "dn",
        header: "DN",
        nowrap: true,
        sortValue: (r) => r.dn,
        render: (r) => <TechValue>{r.dn}</TechValue>,
      },
      {
        id: "od",
        header: "OD (mm)",
        nowrap: true,
        align: "end",
        sortValue: (r) => r.odMm,
        render: (r) => <TechValue>{r.odMm}</TechValue>,
      },
      {
        id: "wt",
        header: isRtl ? "ضخامت (mm)" : "WT (mm)",
        nowrap: true,
        align: "end",
        sortValue: (r) => r.wallMm,
        render: (r) => <TechValue className="font-semibold text-accent">{r.wallMm}</TechValue>,
      },
      {
        id: "id",
        header: "ID (mm)",
        nowrap: true,
        align: "end",
        sortValue: (r) => r.idMm,
        render: (r) => <TechValue>{r.idMm}</TechValue>,
      },
      {
        id: "mass",
        header: isRtl ? "وزن فولاد (kg/m)" : "Mass (kg/m)",
        nowrap: true,
        align: "end",
        sortValue: (r) => r.massKgPerM,
        render: (r) => <TechValue>{r.massKgPerM}</TechValue>,
      },
      {
        id: "water",
        header: isRtl ? "وزن آب (kg/m)" : "Water (kg/m)",
        nowrap: true,
        align: "end",
        sortValue: (r) => r.waterMassKgPerM,
        render: (r) => <TechValue>{r.waterMassKgPerM}</TechValue>,
      },
      {
        id: "inspect",
        header: isRtl ? "مقطع" : "Detail",
        align: "center",
        nowrap: true,
        render: (r) => (
          <button
            type="button"
            data-testid={`inspect-pipe-${r.raw.id}`}
            onClick={() => setInspectedPipe(r)}
            className="metra-control-border border-border bg-surface hover:border-accent hover:text-accent inline-flex items-center gap-1 rounded-[var(--radius-control)] px-2 py-1 text-[11px] font-medium metra-transition whitespace-nowrap"
          >
            <Eye className="h-3 w-3" />
            <span>{isRtl ? "جزئیات" : "View"}</span>
          </button>
        ),
      },
      {
        id: "action",
        header: isRtl ? "هیدرولیک" : "Hydraulics",
        align: "center",
        nowrap: true,
        render: (r) => (
          <button
            type="button"
            data-testid={`send-pipe-id-${r.raw.id}`}
            onClick={() => onSendIdToHydraulics(r.idMm, `NPS ${r.nps} Sch ${r.schedule}`)}
            className="metra-control-border border-border bg-surface hover:border-accent hover:text-accent inline-flex items-center gap-1 rounded-[var(--radius-control)] px-2 py-1 text-[11px] font-medium metra-transition whitespace-nowrap cursor-pointer"
          >
            <span>{isRtl ? "هیدرولیک ←" : "→ Hydraulics"}</span>
          </button>
        ),
      },
    ],
    [isRtl, onSendIdToHydraulics],
  );

  const flangeRows = useMemo<FlangeWithGasket[]>(
    () =>
      VALIDATED_FLANGES.filter((f) => f.pressureClass === selectedFlangeClass).map((f) => ({
        ...f,
        gasket: findGasketByNpsAndClass(f.dn, f.pressureClass),
      })),
    [selectedFlangeClass],
  );

  const flangeColumns = useMemo<readonly EngineeringTableColumn<FlangeWithGasket>[]>(
    () => [
      {
        id: "nps",
        header: "NPS",
        nowrap: true,
        sortValue: (r) => r.dn,
        render: (r) => <TechValue className="font-semibold">{r.nps}</TechValue>,
      },
      {
        id: "od",
        header: "OD (mm)",
        nowrap: true,
        align: "end",
        sortValue: (r) => r.odMm,
        render: (r) => <TechValue>{r.odMm}</TechValue>,
      },
      {
        id: "bcd",
        header: "BCD (mm)",
        nowrap: true,
        align: "end",
        sortValue: (r) => r.bcdMm,
        render: (r) => <TechValue>{r.bcdMm}</TechValue>,
      },
      {
        id: "rf",
        header: "RF (mm)",
        nowrap: true,
        align: "end",
        sortValue: (r) => r.rfDiameterMm,
        render: (r) => <TechValue>{r.rfDiameterMm}</TechValue>,
      },
      {
        id: "tf",
        header: isRtl ? "t_f بدون RF (mm)" : "t_f (excl. RF, mm)",
        nowrap: true,
        align: "end",
        sortValue: (r) => r.thicknessMm,
        render: (r) => <TechValue>{r.thicknessMm}</TechValue>,
      },
      {
        id: "bolts",
        header: isRtl ? "پیچ‌ها (تعداد × سایز)" : "Bolts (Qty × Size)",
        nowrap: true,
        align: "center",
        render: (r) => (
          <TechValue>
            {r.boltCount} × {r.boltSizeIn}
          </TechValue>
        ),
      },
      {
        id: "hole",
        header: isRtl ? "سوراخ (mm)" : "Hole (mm)",
        nowrap: true,
        align: "end",
        render: (r) => <TechValue>{r.boltHoleMm}</TechValue>,
      },
      {
        id: "gasket",
        header: isRtl ? "گسکت B16.20 OD/ID (mm)" : "B16.20 Gasket OD/ID (mm)",
        nowrap: true,
        align: "end",
        render: (r) =>
          r.gasket ? (
            <TechValue>
              {r.gasket.swCenteringRingOdMm} / {r.gasket.swInnerRingIdMm}
            </TechValue>
          ) : (
            <span>—</span>
          ),
      },
      {
        id: "inspect",
        header: isRtl ? "دایره پیچ" : "Detail",
        align: "center",
        nowrap: true,
        render: (r) => (
          <button
            type="button"
            data-testid={`inspect-flange-${r.id}`}
            onClick={() => setInspectedFlange(r)}
            className="metra-control-border border-border bg-surface hover:border-accent hover:text-accent inline-flex items-center gap-1 rounded-[var(--radius-control)] px-2 py-1 text-[11px] font-medium metra-transition whitespace-nowrap"
          >
            <Eye className="h-3 w-3" />
            <span>{isRtl ? "جزئیات" : "View"}</span>
          </button>
        ),
      },
    ],
    [isRtl],
  );

  const fittingColumns = useMemo<
    readonly EngineeringTableColumn<(typeof VALIDATED_FITTINGS)[number]>[]
  >(
    () => [
      {
        id: "nps",
        header: "NPS",
        nowrap: true,
        align: "center",
        widthClass: "w-1/6",
        sortValue: (r) => r.dn,
        render: (r) => <TechValue className="font-semibold">{r.nps}</TechValue>,
      },
      {
        id: "dn",
        header: "DN",
        nowrap: true,
        align: "center",
        widthClass: "w-1/6",
        sortValue: (r) => r.dn,
        render: (r) => <TechValue>{r.dn}</TechValue>,
      },
      {
        id: "lr90",
        header: isRtl ? "زانو 90° LR (mm)" : "90° LR Elbow (mm)",
        nowrap: true,
        align: "center",
        widthClass: "w-1/6",
        sortValue: (r) => r.elbow90LrMm,
        render: (r) => <TechValue className="font-semibold text-accent">{r.elbow90LrMm}</TechValue>,
      },
      {
        id: "sr90",
        header: isRtl ? "زانو 90° SR (mm)" : "90° SR Elbow (mm)",
        nowrap: true,
        align: "center",
        widthClass: "w-1/6",
        render: (r) => (r.elbow90SrMm ? <TechValue>{r.elbow90SrMm}</TechValue> : <span>—</span>),
      },
      {
        id: "lr45",
        header: isRtl ? "زانو 45° LR (mm)" : "45° LR Elbow (mm)",
        nowrap: true,
        align: "center",
        widthClass: "w-1/6",
        render: (r) => <TechValue>{r.elbow45LrMm}</TechValue>,
      },
      {
        id: "tee",
        header: isRtl ? "سه‌راهی هم‌سایز C (mm)" : "Equal Tee C (mm)",
        nowrap: true,
        align: "center",
        widthClass: "w-1/6",
        render: (r) => <TechValue>{r.equalTeeCMm}</TechValue>,
      },
    ],
    [isRtl],
  );

  const gaugeRows = useMemo(
    () => VALIDATED_TUBE_GAUGES.map((g) => ({ id: `gauge-${g.gauge}`, ...g })),
    [],
  );

  const gaugeColumns = useMemo<
    readonly EngineeringTableColumn<TubeGaugeEntry & { readonly id: string }>[]
  >(
    () => [
      {
        id: "gauge",
        header: isRtl ? "شماره گیج" : "Gauge No.",
        nowrap: true,
        align: "center",
        widthClass: "w-1/5",
        sortValue: (r) => r.gauge,
        render: (r) => <TechValue className="font-semibold">{r.gauge}</TechValue>,
      },
      {
        id: "bwgMm",
        header: "BWG (mm)",
        nowrap: true,
        align: "center",
        widthClass: "w-1/5",
        sortValue: (r) => r.bwgMm,
        render: (r) => <TechValue className="font-semibold text-accent">{r.bwgMm}</TechValue>,
      },
      {
        id: "bwgIn",
        header: "BWG (in)",
        nowrap: true,
        align: "center",
        widthClass: "w-1/5",
        render: (r) => <TechValue>{r.bwgIn}</TechValue>,
      },
      {
        id: "swgMm",
        header: "SWG (mm)",
        nowrap: true,
        align: "center",
        widthClass: "w-1/5",
        sortValue: (r) => r.swgMm,
        render: (r) => <TechValue>{r.swgMm}</TechValue>,
      },
      {
        id: "swgIn",
        header: "SWG (in)",
        nowrap: true,
        align: "center",
        widthClass: "w-1/5",
        render: (r) => <TechValue>{r.swgIn}</TechValue>,
      },
    ],
    [isRtl],
  );

  return (
    <div className="flex flex-col gap-4">
      <SegmentedControl<PipeSubTab>
        ariaLabel={isRtl ? "زیربخش‌های پایپینگ" : "Piping sub-sections"}
        value={subTab}
        onChange={onSubTabChange}
        size="sm"
        gridClassName="grid grid-cols-2 lg:grid-cols-4 gap-1"
        options={[
          { value: "schedules", label: t(MECHANICAL_COPY.pipeSubTabs.schedules) },
          { value: "flanges", label: t(MECHANICAL_COPY.pipeSubTabs.flanges) },
          { value: "fittings", label: t(MECHANICAL_COPY.pipeSubTabs.fittings) },
          { value: "gauges", label: t(MECHANICAL_COPY.pipeSubTabs.gauges) },
        ]}
      />

      {subTab === "schedules" ? (
        <SurfaceCard
          code="B36.10M"
          title={
            isRtl
              ? "جدول رده‌های لوله و جرم واحد طول (ASME B36.10M / B36.19M)"
              : "Pipe Schedules & Linear Mass (ASME B36.10M / B36.19M)"
          }
          subtitle={
            isRtl
              ? "فرمول دقیق وزن فولاد کربنی: m = 0.0246615 × t × (OD - t) بر حسب kg/m"
              : "Plain-end carbon steel mass: m = 0.0246615 × t × (OD - t) kg/m"
          }
        >
          <fieldset
            className="mb-3 flex flex-wrap items-center gap-1.5 border-0 p-0 m-0"
            aria-label="Schedule selector"
          >
            {PIPE_SCHEDULE_KEYS.map((sch) => {
              const active = sch === selectedSchedule;
              return (
                <button
                  key={sch}
                  type="button"
                  data-testid={`pipe-sch-${sch}`}
                  onClick={() => onScheduleChange(sch)}
                  className={`metra-control-border rounded-[var(--radius-control)] px-2.5 py-1 text-xs font-medium metra-transition ${
                    active
                      ? "bg-accent text-accent-fg border-accent"
                      : "bg-surface-recessed text-ink border-border hover:border-border-strong"
                  }`}
                >
                  <TechValue>{sch}</TechValue>
                </button>
              );
            })}
          </fieldset>
          <EngineeringTable
            rows={pipeRows}
            columns={pipeColumns}
            standardRefs={[PIPES_REF, ASME_B3619_REF]}
            initialQuery={initialPipeQuery}
            searchPlaceholder={
              isRtl
                ? "جستجو بر اساس NPS یا DN (مثلاً 4 یا 100)..."
                : "Filter by NPS or DN (e.g. 4, 100)..."
            }
            searchTextForRow={(r) => `${r.nps} DN${r.dn} ${r.odMm} ${r.wallMm} sch ${r.schedule}`}
            enableCompare
            getCompareItem={buildPipeCompareItem}
            initialSortColumnId="nps"
          />
        </SurfaceCard>
      ) : null}

      {subTab === "flanges" ? (
        <SurfaceCard
          code="B16.5"
          title={
            isRtl
              ? "ابعاد فلنج‌های RF و گسکت‌های هم‌راستا (ASME B16.5 / B16.20)"
              : "RF Flange & Matching Gasket Dimensions (ASME B16.5 / B16.20)"
          }
          subtitle={
            isRtl
              ? `حداقل ضخامت t_f (بدون RF) مطابق ASME B16.5-2020 • ${t(MSS_SP44_NOTE)}`
              : `Minimum thickness t_f excl. RF (ASME B16.5-2020) • ${t(MSS_SP44_NOTE)}`
          }
        >
          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            {([150, 300, 600, 900, 1500] as const).map((cls) => {
              const active = cls === selectedFlangeClass;
              return (
                <button
                  key={cls}
                  type="button"
                  data-testid={`flange-class-${cls}`}
                  onClick={() => onFlangeClassChange(cls)}
                  className={`metra-control-border rounded-[var(--radius-control)] px-3 py-1 text-xs font-medium metra-transition ${
                    active
                      ? "bg-accent text-accent-fg border-accent"
                      : "bg-surface-recessed text-ink border-border hover:border-border-strong"
                  }`}
                >
                  <TechValue>Class {cls}</TechValue>
                </button>
              );
            })}
          </div>
          <EngineeringTable
            rows={flangeRows}
            columns={flangeColumns}
            standardRef={FLANGES_REF}
            initialQuery={initialPipeQuery}
            searchPlaceholder={isRtl ? "فیلتر NPS یا DN..." : "Filter NPS or DN..."}
            searchTextForRow={(r) => `${r.nps} DN${r.dn} ${r.odMm} ${r.boltSizeIn}`}
            enableCompare
            getCompareItem={buildFlangeCompareItem}
            initialSortColumnId="nps"
          />
        </SurfaceCard>
      ) : null}

      {subTab === "fittings" ? (
        <div className="flex flex-col gap-4">
          <SurfaceCard
            code="B16.9"
            title={
              isRtl
                ? "ابعاد اتصالات جوشی لب‌به‌لب (ASME B16.9)"
                : "Butt-Weld Fitting Center-to-End Dimensions (ASME B16.9)"
            }
          >
            <FittingsOletsSvg />
            <EngineeringTable
              rows={VALIDATED_FITTINGS}
              columns={fittingColumns}
              standardRef={FITTINGS_B169_REF}
              searchPlaceholder={isRtl ? "فیلتر NPS یا DN..." : "Filter NPS or DN..."}
              searchTextForRow={(r) => `${r.nps} DN${r.dn} ${r.elbow90LrMm}`}
              initialSortColumnId="nps"
            />
          </SurfaceCard>

          <SurfaceCard
            code="MSS SP-97"
            title={
              isRtl
                ? "ماتریس انتخاب انشعاب‌های فورج‌شده (MSS SP-97 Olets)"
                : "Forged Branch Outlet Selection Matrix (MSS SP-97)"
            }
            headerAction={<StandardBadge refData={MSS_SP97_REF} />}
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {VALIDATED_BRANCH_OUTLETS.map((olet) => (
                <div key={olet.id} className="metra-readout flex flex-col gap-1.5 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <TechValue className="text-sm font-bold text-accent">{olet.type}</TechValue>
                    <TechValue className="text-[11px] text-readout-muted">{olet.classes}</TechValue>
                  </div>
                  <p className="text-xs font-medium text-readout-ink">
                    {renderBidiProse(t(olet.endConnection), isRtl)} •{" "}
                    <TechValue>{olet.sizeRange}</TechValue>
                  </p>
                  <p className="text-[11px] leading-relaxed text-readout-muted">
                    {renderBidiProse(t(olet.application), isRtl)}
                  </p>
                  <p className="text-[11px] leading-relaxed text-readout-subtle border-t border-border pt-1.5">
                    {renderBidiProse(t(olet.inspection), isRtl)}
                  </p>
                </div>
              ))}
            </div>
          </SurfaceCard>
        </div>
      ) : null}

      {subTab === "gauges" ? (
        <SurfaceCard
          code="BWG / SWG"
          title={
            isRtl
              ? "جدول ضخامت تیوب‌های مبدل حرارتی (BWG & SWG)"
              : "Heat-Exchanger Tube Wall Thickness Gauges (BWG & SWG)"
          }
          subtitle={
            isRtl
              ? "گیج استاندارد BWG (Stubs) مورد استفاده در مبدل‌های TEMA و بویلرها"
              : "Standard BWG (Stubs) and SWG gauges per TEMA / ASME exchanger specs"
          }
        >
          <EngineeringTable
            rows={gaugeRows}
            columns={gaugeColumns}
            standardRef={TUBE_GAUGES_REF}
            searchPlaceholder={
              isRtl ? "فیلتر شماره گیج (مثلاً 16)..." : "Filter gauge number (e.g. 16)..."
            }
            searchTextForRow={(r) => `BWG ${r.gauge} SWG ${r.gauge} ${r.bwgMm} ${r.swgMm}`}
            initialSortColumnId="gauge"
          />
        </SurfaceCard>
      ) : null}

      <AppModal
        open={inspectedPipe !== null}
        onClose={() => setInspectedPipe(null)}
        title={inspectedPipe ? `NPS ${inspectedPipe.nps} Sch ${inspectedPipe.schedule}` : ""}
        subtitle="ASME B36.10M / B36.19M"
        subtitleIsLtr
        maxWidthClass="max-w-md"
      >
        {inspectedPipe ? (
          <div className="flex flex-col gap-3">
            <PipeSectionSvg
              nps={inspectedPipe.nps}
              schedule={inspectedPipe.schedule}
              odMm={inspectedPipe.odMm}
              wallMm={inspectedPipe.wallMm}
              idMm={inspectedPipe.idMm}
            />
            <div className="grid grid-cols-2 gap-2 text-xs">
              {(
                [
                  ["OD", `${inspectedPipe.odMm} mm`],
                  ["WT", `${inspectedPipe.wallMm} mm`],
                  ["ID", `${inspectedPipe.idMm} mm`],
                  ["Steel Area", `${inspectedPipe.steelAreaCm2} cm²`],
                  ["Flow Area", `${inspectedPipe.flowAreaCm2} cm²`],
                  ["Mass", `${inspectedPipe.massKgPerM} kg/m`],
                  ["Water Mass", `${inspectedPipe.waterMassKgPerM} kg/m`],
                  ["DN", `DN ${inspectedPipe.dn}`],
                ] as const
              ).map(([label, val]) => (
                <div
                  key={label}
                  className="metra-readout flex items-center justify-between px-2.5 py-1.5"
                >
                  <span className="text-readout-muted">{label}</span>
                  <TechValue className="font-semibold text-readout-ink">{val}</TechValue>
                </div>
              ))}
            </div>
            <div className="flex justify-end">
              <StandardBadge refData={PIPES_REF} />
            </div>
          </div>
        ) : null}
      </AppModal>

      <AppModal
        open={inspectedFlange !== null}
        onClose={() => setInspectedFlange(null)}
        title={
          inspectedFlange ? `NPS ${inspectedFlange.nps} Class ${inspectedFlange.pressureClass}` : ""
        }
        subtitle="ASME B16.5-2020 (t_f excl. RF)"
        subtitleIsLtr
        maxWidthClass="max-w-md"
      >
        {inspectedFlange ? (
          <div className="flex flex-col gap-3">
            <FlangeBoltCircleSvg
              nps={inspectedFlange.nps}
              pressureClass={inspectedFlange.pressureClass}
              odMm={inspectedFlange.odMm}
              bcdMm={inspectedFlange.bcdMm}
              rfDiameterMm={inspectedFlange.rfDiameterMm}
              boltCount={inspectedFlange.boltCount}
              boltHoleMm={inspectedFlange.boltHoleMm}
            />
            <div className="grid grid-cols-2 gap-2 text-xs">
              {(
                [
                  ["OD", `${inspectedFlange.odMm} mm`],
                  ["BCD", `${inspectedFlange.bcdMm} mm`],
                  ["RF", `${inspectedFlange.rfDiameterMm} mm`],
                  ["t_f (excl. RF)", `${inspectedFlange.thicknessMm} mm`],
                  ["Bolts", `${inspectedFlange.boltCount} × ${inspectedFlange.boltSizeIn}`],
                  ["Hole", `${inspectedFlange.boltHoleMm} mm`],
                ] as const
              ).map(([label, val]) => (
                <div
                  key={label}
                  className="metra-readout flex items-center justify-between px-2.5 py-1.5"
                >
                  <TechValue className="text-readout-muted">
                    {renderScientificSymbol(label)}
                  </TechValue>
                  <TechValue className="font-semibold text-readout-ink">{val}</TechValue>
                </div>
              ))}
            </div>
            <div className="flex justify-end">
              <StandardBadge refData={FLANGES_REF} />
            </div>
          </div>
        ) : null}
      </AppModal>
    </div>
  );
}
