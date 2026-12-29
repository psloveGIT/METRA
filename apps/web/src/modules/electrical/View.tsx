import { useI18n } from "@core/i18n/useI18n";
import { useHashRoute } from "@core/router/useHashRoute";
import { SegmentedControl, StandardBadge, SurfaceCard } from "@core/ui";
import { defineStandardRef } from "@metra/engineering-core";
import { useEffect, useRef, useState } from "react";
import { type CableFormState, CableSizingTab, type CableSubTab } from "./CableSizingTab";
import { ELECTRICAL_COPY, type ElectricalTabId } from "./copy";
import { type EarthingFormState, EarthingGlandsTab } from "./EarthingGlandsTab";
import { type PowerFormState, PowerMotorTab } from "./PowerMotorTab";
import { type ResistorFormState, ResistorTab } from "./ResistorTab";
import { TransformerTab } from "./TransformerTab";

const VALID_TABS: readonly ElectricalTabId[] = [
  "power",
  "cables",
  "transformer",
  "earthing",
  "resistor",
];

const VALID_CABLE_SUBS: readonly CableSubTab[] = ["sizer", "isiri", "nec"];

const HEADER_STANDARDS = [
  defineStandardRef({
    standard: "IEC 60364-5-52",
    edition: "2009",
    publisher: "IEC",
    clause: "Cable Sizing & Voltage Drop",
    clauseFa: "سایزینگ کابل و محاسبه افت ولتاژ",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ISIRI 3569",
    edition: "1396",
    publisher: "ISIRI",
    clause: "Iranian Cable Cross-Ref",
    clauseFa: "تطبیق کدهای کابل ملی ایران",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "NFPA 70 (NEC)",
    edition: "2023",
    publisher: "NFPA",
    clause: "Table 310.16 & Conduit Fill",
    clauseFa: "جدول 310.16 و حد اشغال کاندوئیت",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "IEC 60034-1",
    edition: "2022",
    publisher: "IEC",
    clause: "Motors & Power Triangle",
    clauseFa: "ماشین‌های دوار و مثلث توان",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "IEC 60076-1",
    edition: "2011",
    publisher: "IEC",
    clause: "Transformer Vector Groups",
    clauseFa: "گروه‌بندی برداری ترانسفورماتور",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "IEC 60062",
    edition: "2016",
    publisher: "IEC",
    clause: "Resistor & SMD Codes",
    clauseFa: "کد رنگی و نشانه‌گذاری مقاومت",
    verifiedByTest: true,
  }),
] as const;

function parseTabParam(raw: string | null): ElectricalTabId {
  if (raw === "cable") {
    return "cables";
  }
  if (raw && (VALID_TABS as readonly string[]).includes(raw)) {
    return raw as ElectricalTabId;
  }
  return "power";
}

function isPositiveNumParam(v: string | null): v is string {
  if (typeof v !== "string") return false;
  const trimmed = v.trim();
  return /^\d+(?:\.\d+)?$/.test(trimmed) && Number(trimmed) > 0;
}

function isValidPfParam(v: string | null): v is string {
  return isPositiveNumParam(v) && Number(v.trim()) <= 1;
}

export default function ElectricalView() {
  const { t } = useI18n();
  const { search, refreshTick } = useHashRoute();

  const initialParams = new URLSearchParams(search);
  const [activeTab, setActiveTab] = useState<ElectricalTabId>(() =>
    parseTabParam(initialParams.get("tab")),
  );

  const [powerForm, setPowerForm] = useState<PowerFormState>(() => {
    const kw = initialParams.get("kw");
    const v = initialParams.get("v");
    const curr = initialParams.get("i");
    const pf = initialParams.get("pf");
    const solveFor = isPositiveNumParam(curr) && !isPositiveNumParam(kw) ? "power" : "current";
    return {
      system: "3ph",
      solveFor,
      voltageV: isPositiveNumParam(v) ? v.trim() : "400",
      powerKw: isPositiveNumParam(kw) ? kw.trim() : "30",
      currentA: isPositiveNumParam(curr) ? curr.trim() : "55",
      powerFactor: isValidPfParam(pf) ? pf.trim() : "0.85",
      efficiencyPct: "93",
      pfActiveKw: "100",
      pfCurrent: "0.75",
      pfTarget: "0.95",
    };
  });

  const [cableForm, setCableForm] = useState<CableFormState>(() => {
    const rawSub = initialParams.get("sub");
    const subTab: CableSubTab =
      rawSub && (VALID_CABLE_SUBS as readonly string[]).includes(rawSub)
        ? (rawSub as CableSubTab)
        : "sizer";
    return {
      subTab,
      system: "3ph",
      material: "cu",
      insulation: "XLPE",
      method: "C",
      currentA: "55",
      lengthM: "80",
      voltageV: "400",
      powerFactor: "0.85",
      ambientC: "30",
      circuitsCount: "1",
      maxDropPct: "3",
    };
  });
  const [initialCableQuery, setInitialCableQuery] = useState<string>(
    () => initialParams.get("size") ?? "",
  );
  const [initialNecQuery, setInitialNecQuery] = useState<string>(
    () => initialParams.get("awg") ?? "",
  );

  const [vgCode, setVgCode] = useState<string>(() => initialParams.get("vg") ?? "Dyn11");
  const [vgCompareCode, setVgCompareCode] = useState<string>("Yd11");

  const [earthingForm, setEarthingForm] = useState<EarthingFormState>(() => ({
    phaseSizeMm2: "50",
    faultCurrentKa: "10",
    clearingTimeS: "0.4",
    phaseKFactorId: "cu-pvc",
    kFactorId: "pe-cu-pvc-multi",
  }));
  const [initialGlandQuery, setInitialGlandQuery] = useState<string>(
    () => initialParams.get("gland") ?? "",
  );

  const [resistorForm, setResistorForm] = useState<ResistorFormState>(() => ({
    bandCount: "4",
    bands: ["yellow", "violet", "red", "gold"],
    reverseInput: "",
    smdInput: initialParams.get("smd") ?? "01C",
  }));

  const lastAppliedSigRef = useRef<string>(`${search}|${refreshTick}`);

  useEffect(() => {
    const sig = `${search}|${refreshTick}`;
    if (lastAppliedSigRef.current === sig) return;
    lastAppliedSigRef.current = sig;

    const params = new URLSearchParams(search);
    const tab = params.get("tab");
    const normalizedTab = tab === "cable" ? "cables" : tab;
    if (normalizedTab && (VALID_TABS as readonly string[]).includes(normalizedTab)) {
      setActiveTab(normalizedTab as ElectricalTabId);
    }
    const kw = params.get("kw");
    const v = params.get("v");
    const curr = params.get("i");
    const pf = params.get("pf");
    const validKw = isPositiveNumParam(kw) ? kw.trim() : null;
    const validV = isPositiveNumParam(v) ? v.trim() : null;
    const validI = isPositiveNumParam(curr) ? curr.trim() : null;
    const validPf = isValidPfParam(pf) ? pf.trim() : null;
    if (validKw || validV || validI || validPf) {
      setPowerForm((prev) => ({
        ...prev,
        solveFor: validI && !validKw ? "power" : validKw ? "current" : prev.solveFor,
        powerKw: validKw ?? prev.powerKw,
        voltageV: validV ?? prev.voltageV,
        currentA: validI ?? prev.currentA,
        powerFactor: validPf ?? prev.powerFactor,
      }));
    }
    const sub = params.get("sub");
    if (sub && (VALID_CABLE_SUBS as readonly string[]).includes(sub)) {
      setCableForm((prev) => ({ ...prev, subTab: sub as CableSubTab }));
    }
    const size = params.get("size");
    if (size) setInitialCableQuery(size);
    const awg = params.get("awg");
    if (awg) setInitialNecQuery(awg);
    const vg = params.get("vg");
    if (vg) setVgCode(vg);
    const gland = params.get("gland");
    if (gland) setInitialGlandQuery(gland);
    const smd = params.get("smd");
    if (smd) setResistorForm((prev) => ({ ...prev, smdInput: smd }));
  }, [search, refreshTick]);

  return (
    <div className="flex flex-col gap-5">
      <SurfaceCard
        code="MOD-05"
        title={t(ELECTRICAL_COPY.header.title)}
        subtitle={t(ELECTRICAL_COPY.header.subtitle)}
        calibrationTicks
      >
        <div className="flex flex-wrap items-center gap-1.5" data-testid="elec-standards-strip">
          {HEADER_STANDARDS.map((ref) => (
            <StandardBadge key={ref.standard} refData={ref} compact />
          ))}
        </div>
      </SurfaceCard>

      <SegmentedControl
        ariaLabel={t(ELECTRICAL_COPY.header.title)}
        size="sm"
        gridClassName="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
        value={activeTab}
        onChange={setActiveTab}
        options={VALID_TABS.map((tabId) => ({
          value: tabId,
          label: t(ELECTRICAL_COPY.tabs[tabId]),
        }))}
        dataTestId="elec-tabs"
      />

      {activeTab === "power" ? (
        <PowerMotorTab
          form={powerForm}
          onChange={(patch) => setPowerForm((prev) => ({ ...prev, ...patch }))}
        />
      ) : null}
      {activeTab === "cables" ? (
        <CableSizingTab
          form={cableForm}
          initialQuery={initialCableQuery}
          initialNecQuery={initialNecQuery}
          onChange={(patch) => setCableForm((prev) => ({ ...prev, ...patch }))}
        />
      ) : null}
      {activeTab === "transformer" ? (
        <TransformerTab
          selectedCode={vgCode}
          compareCode={vgCompareCode}
          onSelectCode={setVgCode}
          onCompareCode={setVgCompareCode}
        />
      ) : null}
      {activeTab === "earthing" ? (
        <EarthingGlandsTab
          form={earthingForm}
          initialGlandQuery={initialGlandQuery}
          onChange={(patch) => setEarthingForm((prev) => ({ ...prev, ...patch }))}
        />
      ) : null}
      {activeTab === "resistor" ? (
        <ResistorTab
          form={resistorForm}
          onChange={(patch) => setResistorForm((prev) => ({ ...prev, ...patch }))}
        />
      ) : null}
    </div>
  );
}
