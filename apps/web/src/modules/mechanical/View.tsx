import { useI18n } from "@core/i18n/useI18n";
import { useHashRoute } from "@core/router/useHashRoute";
import { SegmentedControl, StandardBadge, SurfaceCard } from "@core/ui";
import { defineStandardRef } from "@metra/engineering-core";
import {
  type FlangeClass,
  HOLE_ZONES,
  type HoleZone,
  PIPE_SCHEDULE_KEYS,
  type PipeScheduleKey,
  SHAFT_ZONES,
  type ShaftZone,
  type SteamLookupMode,
} from "@metra/engineering-core/mechanical";
import { useCallback, useEffect, useRef, useState } from "react";
import { MECHANICAL_COPY, type MechanicalTabId } from "./copy";
import { type FastenerSystem, FastenersTorqueTab } from "./FastenersTorqueTab";
import {
  type DarcyFormState,
  type HydraulicSubTab,
  HydraulicsValveTab,
  type ValveFormState,
} from "./HydraulicsValveTab";
import { Iso286FitsTab } from "./Iso286FitsTab";
import { type PipeSubTab, PipesFlangesTab } from "./PipesFlangesTab";
import { type SteamSubTab, SteamValvesTab } from "./SteamValvesTab";
import { StructuralProfilesTab } from "./StructuralProfilesTab";

const HEADER_STANDARDS = [
  defineStandardRef({
    standard: "ASME B36.10M / B36.19M",
    edition: "2022",
    publisher: "ASME",
    clause: "Nominal Pipe Schedules & BWG/SWG",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ASME B16.5 / B16.9 / B16.20",
    edition: "2020 / 2018 / 2017",
    publisher: "ASME",
    clause: "Flanges, Fittings, Gaskets & MSS SP-97",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ISO 286-1 / ISO 286-2",
    edition: "2010",
    publisher: "ISO",
    clause: "Shaft/Hole Limits & Fits (IT5–IT11)",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "Crane TP-410 / IEC 60534-2-1",
    edition: "2018 / 2011",
    publisher: "CRANE",
    clause: "Darcy–Weisbach, Colebrook–White & Cv/Kv",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "IAPWS-IF97",
    edition: "2007 (Rev.)",
    publisher: "IAPWS",
    clause: "Region 4 Saturated Steam",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "API 598 / EN 10365 / ISO 898-1",
    edition: "2016 / 2017 / 2013",
    publisher: "API",
    clause: "Valves, Profiles & Fasteners",
    verifiedByTest: true,
  }),
] as const;

const VALID_TABS: readonly MechanicalTabId[] = [
  "pipes",
  "iso286",
  "hydraulics",
  "steam",
  "fasteners",
  "profiles",
];

const VALID_PIPE_SUBS: readonly PipeSubTab[] = ["schedules", "flanges", "fittings", "gauges"];
const VALID_FLANGE_CLASSES: readonly FlangeClass[] = [150, 300, 600, 900, 1500];
const VALID_METRIC_SIZES: readonly string[] = [
  "M6",
  "M8",
  "M10",
  "M12",
  "M16",
  "M20",
  "M22",
  "M24",
  "M27",
  "M30",
  "M36",
  "M42",
  "M48",
];
const VALID_PROPERTY_CLASSES: readonly string[] = ["4.8", "8.8", "10.9", "12.9"];

function parseTabParam(raw: string | null): MechanicalTabId {
  if (raw && (VALID_TABS as readonly string[]).includes(raw)) {
    return raw as MechanicalTabId;
  }
  return "pipes";
}

function parseScheduleParam(raw: string | null): PipeScheduleKey | null {
  if (!raw) return null;
  const upper = raw.toUpperCase();
  return (PIPE_SCHEDULE_KEYS as readonly string[]).includes(upper)
    ? (upper as PipeScheduleKey)
    : null;
}

function parseHoleZoneParam(raw: string | null): HoleZone | null {
  if (!raw) return null;
  return (HOLE_ZONES as readonly string[]).includes(raw) ? (raw as HoleZone) : null;
}

function parseShaftZoneParam(raw: string | null): ShaftZone | null {
  if (!raw) return null;
  return (SHAFT_ZONES as readonly string[]).includes(raw) ? (raw as ShaftZone) : null;
}

function parseFlangeClassParam(raw: string | null): FlangeClass | null {
  const num = Number(raw);
  return (VALID_FLANGE_CLASSES as readonly number[]).includes(num) ? (num as FlangeClass) : null;
}

export default function MechanicalView() {
  const { t, isRtl } = useI18n();
  const { search, refreshTick } = useHashRoute();

  const params = new URLSearchParams(search);
  const [activeTab, setActiveTab] = useState<MechanicalTabId>(() =>
    parseTabParam(params.get("tab")),
  );

  // Pipes & Flanges lifted state
  const [pipeSubTab, setPipeSubTab] = useState<PipeSubTab>(() => {
    const s = params.get("sub");
    return s && (VALID_PIPE_SUBS as readonly string[]).includes(s)
      ? (s as PipeSubTab)
      : "schedules";
  });
  const [selectedSchedule, setSelectedSchedule] = useState<PipeScheduleKey>(
    () => parseScheduleParam(params.get("sch")) ?? "40",
  );
  const [selectedFlangeClass, setSelectedFlangeClass] = useState<FlangeClass>(
    () => parseFlangeClassParam(params.get("class")) ?? 150,
  );
  const [initialPipeQuery, setInitialPipeQuery] = useState<string>(() => params.get("nps") ?? "");

  // ISO 286 lifted state
  const [isoDiameter, setIsoDiameter] = useState<string>(() => params.get("d") ?? "50");
  const [holeZone, setHoleZone] = useState<HoleZone>(
    () => parseHoleZoneParam(params.get("hole")) ?? "H7",
  );
  const [shaftZone, setShaftZone] = useState<ShaftZone>(
    () => parseShaftZoneParam(params.get("shaft")) ?? "g6",
  );

  // Hydraulics & Valve Cv/Kv lifted state
  const [hydSubTab, setHydSubTab] = useState<HydraulicSubTab>("darcy");
  const [darcyForm, setDarcyForm] = useState<DarcyFormState>(() => {
    const idParam = params.get("id");
    const qParam = params.get("q");
    const labelParam = params.get("label");
    const isPos = (v: string | null): v is string =>
      typeof v === "string" && /^\d+(?:\.\d+)?$/.test(v.trim()) && Number(v.trim()) > 0;
    return {
      flowM3PerH: isPos(qParam) ? qParam.trim() : "50",
      idMm: isPos(idParam) ? idParam.trim() : "102.26",
      lengthM: "100",
      roughnessMm: "0.045",
      densityKgM3: "998.2",
      viscosityCp: "1.002",
      minorLossK: "0",
      preloadedLabel: isPos(idParam) && labelParam ? labelParam : "",
    };
  });
  const [valveForm, setValveForm] = useState<ValveFormState>({
    mode: "cv-kv",
    flowM3PerH: "40",
    deltaPBar: "1.5",
    kv: "32",
    sg: "1.0",
  });

  // Steam & API Valves lifted state
  const [steamSubTab, setSteamSubTab] = useState<SteamSubTab>(() =>
    params.get("sub") === "valves" ? "valves" : "steam",
  );
  const [steamMode, setSteamMode] = useState<SteamLookupMode>(() =>
    params.get("mode") === "temperature" ? "temperature" : "pressure",
  );
  const [steamValue, setSteamValue] = useState<string>(() => params.get("val") ?? "10");
  const [steamQuality, setSteamQuality] = useState<string>("1");

  // Fasteners & Torque lifted state
  const [fastenerSystem, setFastenerSystem] = useState<FastenerSystem>("metric");
  const [metricSize, setMetricSize] = useState<string>(() => {
    const s = params.get("size")?.toUpperCase();
    return s && VALID_METRIC_SIZES.includes(s) ? s : "M16";
  });
  const [propertyClass, setPropertyClass] = useState<string>(() => {
    const c = params.get("class");
    return c && VALID_PROPERTY_CLASSES.includes(c) ? c : "8.8";
  });
  const [studSize, setStudSize] = useState<string>('3/4"');
  const [studGrade, setStudGrade] = useState<string>("ASTM A193 Gr. B7");
  const [utilizationPct, setUtilizationPct] = useState<string>("75");
  const [nutFactorK, setNutFactorK] = useState<string>("0.20");

  // Structural Profiles deep-link state
  const [initialProfileQuery, setInitialProfileQuery] = useState<string>(
    () => params.get("profile") ?? "",
  );

  const lastAppliedSigRef = useRef<string>(`${search}|${refreshTick}`);

  // Sync URL query params when navigated from Ctrl+K quick actions, AI or cross-module pipelines
  useEffect(() => {
    const sig = `${search}|${refreshTick}`;
    if (lastAppliedSigRef.current === sig) return;
    lastAppliedSigRef.current = sig;
    if (!search) return;
    const p = new URLSearchParams(search);
    const tabParam = p.get("tab");
    if (tabParam && (VALID_TABS as readonly string[]).includes(tabParam)) {
      setActiveTab(tabParam as MechanicalTabId);
    }
    if (tabParam === "hydraulics") {
      const idVal = p.get("id");
      const qVal = p.get("q");
      const labelVal = p.get("label");
      const isPos = (v: string | null): v is string =>
        typeof v === "string" && /^\d+(?:\.\d+)?$/.test(v.trim()) && Number(v.trim()) > 0;
      const validId = isPos(idVal) ? idVal.trim() : null;
      const validQ = isPos(qVal) ? qVal.trim() : null;
      if (validId || validQ) {
        setHydSubTab("darcy");
        setDarcyForm((prev) => ({
          ...prev,
          idMm: validId ?? prev.idMm,
          flowM3PerH: validQ ?? prev.flowM3PerH,
          preloadedLabel: validId ? (labelVal ?? "") : prev.preloadedLabel,
        }));
      }
    }
    const subParam = p.get("sub");
    if (subParam && (VALID_PIPE_SUBS as readonly string[]).includes(subParam)) {
      setPipeSubTab(subParam as PipeSubTab);
    }
    if (subParam === "valves") setSteamSubTab("valves");
    const sch = parseScheduleParam(p.get("sch"));
    if (sch) setSelectedSchedule(sch);
    const cls = parseFlangeClassParam(p.get("class"));
    if (cls) setSelectedFlangeClass(cls);
    const nps = p.get("nps");
    if (nps) setInitialPipeQuery(nps);
    const d = p.get("d");
    if (d) setIsoDiameter(d);
    const hole = parseHoleZoneParam(p.get("hole"));
    if (hole) setHoleZone(hole);
    const shaft = parseShaftZoneParam(p.get("shaft"));
    if (shaft) setShaftZone(shaft);
    const mode = p.get("mode");
    if (mode === "pressure" || mode === "temperature") setSteamMode(mode);
    const val = p.get("val");
    if (val) setSteamValue(val);
    const size = p.get("size")?.toUpperCase();
    if (size && VALID_METRIC_SIZES.includes(size)) {
      setFastenerSystem("metric");
      setMetricSize(size);
    }
    const pClass = p.get("class");
    if (pClass && VALID_PROPERTY_CLASSES.includes(pClass)) {
      setFastenerSystem("metric");
      setPropertyClass(pClass);
    }
    const profile = p.get("profile");
    if (profile) setInitialProfileQuery(profile);
  }, [search, refreshTick]);

  const handleSendIdToHydraulics = useCallback((idMm: string, label: string) => {
    setDarcyForm((prev) => ({ ...prev, idMm, preloadedLabel: label }));
    setHydSubTab("darcy");
    setActiveTab("hydraulics");
  }, []);

  return (
    <div className="flex flex-col gap-5" data-testid="mechanical-module-view">
      <SurfaceCard
        code="MOD-03"
        title={t(MECHANICAL_COPY.header.title)}
        subtitle={t(MECHANICAL_COPY.header.subtitle)}
        calibrationTicks
      >
        <div className="flex flex-wrap items-center gap-2" data-testid="mech-standards-strip">
          {HEADER_STANDARDS.map((ref) => (
            <StandardBadge key={ref.standard} refData={ref} />
          ))}
        </div>
      </SurfaceCard>

      <SegmentedControl<MechanicalTabId>
        ariaLabel={isRtl ? "بخش‌های ماژول مکانیک و پایپینگ" : "Mechanical module sections"}
        dataTestId="mechanical-tabs"
        value={activeTab}
        onChange={setActiveTab}
        size="sm"
        gridClassName="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1"
        options={[
          { value: "pipes", label: t(MECHANICAL_COPY.tabs.pipes) },
          { value: "iso286", label: t(MECHANICAL_COPY.tabs.iso286) },
          { value: "hydraulics", label: t(MECHANICAL_COPY.tabs.hydraulics) },
          { value: "steam", label: t(MECHANICAL_COPY.tabs.steam) },
          { value: "fasteners", label: t(MECHANICAL_COPY.tabs.fasteners) },
          { value: "profiles", label: t(MECHANICAL_COPY.tabs.profiles) },
        ]}
      />

      {activeTab === "pipes" ? (
        <PipesFlangesTab
          subTab={pipeSubTab}
          onSubTabChange={setPipeSubTab}
          selectedSchedule={selectedSchedule}
          onScheduleChange={setSelectedSchedule}
          selectedFlangeClass={selectedFlangeClass}
          onFlangeClassChange={setSelectedFlangeClass}
          initialPipeQuery={initialPipeQuery}
          onSendIdToHydraulics={handleSendIdToHydraulics}
        />
      ) : null}

      {activeTab === "iso286" ? (
        <Iso286FitsTab
          diameterInput={isoDiameter}
          onDiameterChange={setIsoDiameter}
          holeZone={holeZone}
          onHoleZoneChange={setHoleZone}
          shaftZone={shaftZone}
          onShaftZoneChange={setShaftZone}
        />
      ) : null}

      {activeTab === "hydraulics" ? (
        <HydraulicsValveTab
          subTab={hydSubTab}
          onSubTabChange={setHydSubTab}
          darcy={darcyForm}
          onDarcyChange={setDarcyForm}
          valve={valveForm}
          onValveChange={setValveForm}
        />
      ) : null}

      {activeTab === "steam" ? (
        <SteamValvesTab
          subTab={steamSubTab}
          onSubTabChange={setSteamSubTab}
          steamMode={steamMode}
          onSteamModeChange={setSteamMode}
          steamValue={steamValue}
          onSteamValueChange={setSteamValue}
          steamQuality={steamQuality}
          onSteamQualityChange={setSteamQuality}
        />
      ) : null}

      {activeTab === "fasteners" ? (
        <FastenersTorqueTab
          system={fastenerSystem}
          onSystemChange={setFastenerSystem}
          selectedMetricSize={metricSize}
          onMetricSizeChange={setMetricSize}
          selectedPropertyClass={propertyClass}
          onPropertyClassChange={setPropertyClass}
          selectedStudSize={studSize}
          onStudSizeChange={setStudSize}
          selectedStudGrade={studGrade}
          onStudGradeChange={setStudGrade}
          utilizationPct={utilizationPct}
          onUtilizationPctChange={setUtilizationPct}
          nutFactorK={nutFactorK}
          onNutFactorKChange={setNutFactorK}
        />
      ) : null}

      {activeTab === "profiles" ? (
        <StructuralProfilesTab initialProfileQuery={initialProfileQuery} />
      ) : null}
    </div>
  );
}
