import { useI18n } from "@core/i18n/useI18n";
import { useHashRoute } from "@core/router/useHashRoute";
import { SegmentedControl, StandardBadge, SurfaceCard } from "@core/ui";
import { defineStandardRef } from "@metra/engineering-core";
import type {
  TemaFrontCode,
  TemaRearCode,
  TemaShellCode,
} from "@metra/engineering-core/plant-equipment";
import { useEffect, useState } from "react";
import { PLANT_COPY, type PlantTabId } from "./copy";
import { type PsvFormState, PsvSizingTab } from "./PsvSizingTab";
import { type PumpFormState, PumpsApi610Tab } from "./PumpsApi610Tab";
import { type RiggingFormState, RiggingSlingTab } from "./RiggingSlingTab";
import { TemaExchangerTab, type TemaFormState } from "./TemaExchangerTab";
import { type VesselsFormState, VesselsTanksTab } from "./VesselsTanksTab";
import { VibrationBearingsTab, type VibrationFormState } from "./VibrationBearingsTab";

const VALID_TABS: readonly PlantTabId[] = [
  "tema",
  "psv",
  "pumps",
  "vessels",
  "vibration",
  "rigging",
];

// Keep TEMA Standards, API 610, and IAPWS-IF97 badges in MOD-09 header strip
const HEADER_STANDARDS = [
  defineStandardRef({
    standard: "TEMA Standards",
    edition: "10th Ed. (2019)",
    publisher: "TEMA",
    clause: "Section 1 & RGP-T-2.4",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "API 610",
    edition: "12th Ed. (2021)",
    publisher: "API",
    clause: "Table 1 (OH/BB/VS) & NPSHa",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "API 520 / API 526",
    edition: "10th / 7th Ed.",
    publisher: "API",
    clause: "Gas/Liquid Sizing & D–T Orifices",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "API 650 / ASME VIII Div. 1",
    edition: "13th Ed. / 2023",
    publisher: "ASME",
    clause: "1-Foot Tank & UG-27/UG-32",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "IAPWS-IF97",
    edition: "R7-97 (2012)",
    publisher: "IAPWS",
    clause: "Region 4 Steam Cross-Reference",
    verifiedByTest: true,
  }),
] as const;

function parseTab(raw: string | null): PlantTabId {
  if (raw && (VALID_TABS as readonly string[]).includes(raw)) {
    return raw as PlantTabId;
  }
  return "tema";
}

export default function PlantEquipmentView() {
  const { t } = useI18n();
  const { search } = useHashRoute();
  const initialParams = new URLSearchParams(search);

  const [activeTab, setActiveTab] = useState<PlantTabId>(() => parseTab(initialParams.get("tab")));
  const [psvInitOrifice, setPsvInitOrifice] = useState<string>(
    () => initialParams.get("orifice") ?? "",
  );
  const [pumpInitQuery, setPumpInitQuery] = useState<string>(() =>
    initialParams.get("tab") === "pumps" ? (initialParams.get("q") ?? "") : "",
  );

  const [temaForm, setTemaForm] = useState<TemaFormState>({
    front: "A",
    shell: "E",
    rear: "S",
    arrangement: "counter",
    tHotIn: "150",
    tHotOut: "90",
    tColdIn: "30",
    tColdOut: "70",
    ftFactor: "0.90",
    heatDutyKw: "",
    overallU: "",
  });

  const [psvForm, setPsvForm] = useState<PsvFormState>({
    service: "gas",
    massFlowKgH: "5000",
    setPressureBarg: "10",
    overpressurePct: "10",
    backPressureBarg: "0",
    temperatureC: "25",
    molarMass: "28.97",
    kRatio: "1.4",
    compressibilityZ: "1",
    kdGas: "0.975",
    kbGas: "1.0",
    flowLpm: "400",
    specificGravity: "0.85",
    kdLiquid: "0.65",
    kwLiquid: "1.0",
  });

  const [pumpForm, setPumpForm] = useState<PumpFormState>({
    q1: "100",
    h1: "50",
    p1: "18.5",
    n1: "1450",
    n2: "1750",
    d1: "250",
    d2: "250",
    densityKgM3: "998",
    pumpEffPct: "78",
    motorEffPct: "94",
    surfacePressureBar: "1.013",
    vaporPressureBar: "0.032",
    staticHeadM: "3",
    frictionLossM: "1.2",
    npshrM: "4",
  });

  const [vesselsForm, setVesselsForm] = useState<VesselsFormState>({
    componentType: "cylindrical-shell",
    designPressureMpa: "1.5",
    insideRadiusMm: "600",
    allowableStressMpa: "138",
    jointEfficiency: "0.85",
    corrosionAllowanceMm: "3",
    nominalThicknessMm: "",
    tankDiameterM: "20",
    liquidHeightM: "12",
    tankSg: "0.85",
    tankSdMpa: "160",
    tankStMpa: "171",
    tankCaMm: "1.5",
  });

  const [vibForm, setVibForm] = useState<VibrationFormState>({
    velocityRmsMmS: "2.1",
    group: "group1",
    foundation: "rigid",
    bearingCode: "6205-2RS",
  });

  const [riggingForm, setRiggingForm] = useState<RiggingFormState>({
    loadMassKg: "1000",
    configuration: "2-leg",
    angleDeg: "60",
  });

  useEffect(() => {
    const params = new URLSearchParams(search);
    const tab = params.get("tab");
    if (tab && (VALID_TABS as readonly string[]).includes(tab)) {
      setActiveTab(tab as PlantTabId);
    }
    const code = params.get("code")?.toUpperCase();
    if (code && /^[ABCND][EFGHJKX][LMNPSTUW]$/.test(code)) {
      setTemaForm((prev) => ({
        ...prev,
        front: code[0] as TemaFrontCode,
        shell: code[1] as TemaShellCode,
        rear: code[2] as TemaRearCode,
      }));
    }
    const orifice = params.get("orifice");
    if (orifice) setPsvInitOrifice(orifice.toUpperCase());
    if (tab === "pumps" && params.get("q")) {
      setPumpInitQuery(params.get("q") ?? "");
    }
    const vel = params.get("vel");
    if (vel && /^\d+(?:\.\d+)?$/.test(vel)) {
      setVibForm((prev) => ({ ...prev, velocityRmsMmS: vel }));
    }
    const bearing = params.get("bearing");
    if (bearing) {
      setVibForm((prev) => ({ ...prev, bearingCode: bearing }));
    }
    const angle = params.get("angle");
    if (angle && /^\d+(?:\.\d+)?$/.test(angle)) {
      setRiggingForm((prev) => ({ ...prev, angleDeg: angle }));
    }
  }, [search]);

  return (
    <div className="flex flex-col gap-5">
      <SurfaceCard
        code="MOD-09"
        title={t(PLANT_COPY.header.title)}
        subtitle={t(PLANT_COPY.header.subtitle)}
        calibrationTicks
        headerAction={
          <span className="metra-border rounded-md border-border bg-surface-elevated px-2.5 py-1 text-[11px] font-semibold tracking-wider text-ink-muted">
            {t(PLANT_COPY.header.phaseBadge)}
          </span>
        }
      >
        <div className="flex flex-wrap items-center gap-2" data-testid="plant-standards-strip">
          {HEADER_STANDARDS.map((ref) => (
            <StandardBadge key={ref.standard} refData={ref} />
          ))}
        </div>
      </SurfaceCard>

      <SegmentedControl
        ariaLabel="MOD-09 Workspace"
        value={activeTab}
        onChange={(v) => setActiveTab(v as PlantTabId)}
        options={VALID_TABS.map((id) => ({
          value: id,
          label: t(PLANT_COPY.tabs[id]),
        }))}
      />

      {activeTab === "tema" && <TemaExchangerTab form={temaForm} onChange={setTemaForm} />}
      {activeTab === "psv" && (
        <PsvSizingTab form={psvForm} onChange={setPsvForm} initialOrifice={psvInitOrifice} />
      )}
      {activeTab === "pumps" && (
        <PumpsApi610Tab form={pumpForm} onChange={setPumpForm} initialQuery={pumpInitQuery} />
      )}
      {activeTab === "vessels" && <VesselsTanksTab form={vesselsForm} onChange={setVesselsForm} />}
      {activeTab === "vibration" && <VibrationBearingsTab form={vibForm} onChange={setVibForm} />}
      {activeTab === "rigging" && <RiggingSlingTab form={riggingForm} onChange={setRiggingForm} />}
    </div>
  );
}
