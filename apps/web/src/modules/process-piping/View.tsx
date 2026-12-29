import { useI18n } from "@core/i18n/useI18n";
import { useHashRoute } from "@core/router/useHashRoute";
import { SegmentedControl, StandardBadge, SurfaceCard } from "@core/ui";
import { defineStandardRef } from "@metra/engineering-core";
import type { PipeEntry } from "@metra/engineering-core/mechanical";
import { useCallback, useEffect, useRef, useState } from "react";
import { type B313ThicknessFormState, B313ThicknessTab } from "./B313ThicknessTab";
import { PROCESS_PIPING_COPY, type ProcessPipingTabId } from "./copy";
import { type InsulationFormState, InsulationTab } from "./InsulationTab";
import { type PressureTestFormState, PressureTestTab } from "./PressureTestTab";

const VALID_TABS: readonly ProcessPipingTabId[] = ["thickness", "hydrotest", "insulation"];

const HEADER_STANDARDS = [
  defineStandardRef({
    standard: "ASME B31.3",
    edition: "2022",
    publisher: "ASME",
    clause: "§304.1.2 Wall Thickness, Table A-1 & §345 Pressure Testing",
    clauseFa: "ضخامت جداره §304.1.2، جدول A-1 و آزمون فشار §345",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ASTM C680",
    edition: "2019",
    publisher: "ASTM",
    clause: "Cylindrical Heat Transfer & Jacketing Emissivity",
    clauseFa: "انتقال حرارت استوانه‌ای و ضریب گسیل جکت",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ASTM C1055",
    edition: "2020",
    publisher: "ASTM",
    clause: "60 °C Personnel Burn Protection Limit",
    clauseFa: "محدودیت ایمنی تماس سطح داغ (60 °C)",
    verifiedByTest: true,
  }),
] as const;

function parseTab(raw: string | null): ProcessPipingTabId {
  if (raw && (VALID_TABS as readonly string[]).includes(raw)) {
    return raw as ProcessPipingTabId;
  }
  return "thickness";
}

export default function ProcessPipingView() {
  const { t, isRtl } = useI18n();
  const { search, refreshTick } = useHashRoute();

  const initialParams = new URLSearchParams(search);
  const [activeTab, setActiveTab] = useState<ProcessPipingTabId>(() =>
    parseTab(initialParams.get("tab")),
  );
  const [pipes, setPipes] = useState<readonly PipeEntry[]>([]);

  useEffect(() => {
    let active = true;
    import("@metra/standards-data/mechanical")
      .then((mod) => {
        if (active) setPipes(mod.VALIDATED_PIPES);
      })
      .catch(() => {
        // Keep empty pipe list safely if lazy chunk fails offline
      });
    return () => {
      active = false;
    };
  }, []);

  const [thicknessForm, setThicknessForm] = useState<B313ThicknessFormState>({
    materialId: "astm-a106-b",
    npsId: "nps-8",
    designPressureBar: "40",
    designTempC: "150",
    qualityFactorE: "1.00",
    weldFactorW: "1.0",
    corrosionAllowanceMm: "3.0",
    millTolerancePct: "12.5",
  });

  const [hydroForm, setHydroForm] = useState<PressureTestFormState>({
    mode: "hydrostatic",
    materialId: "astm-a106-b",
    designPressureBar: "40",
    designTempC: "150",
    testTempC: "25",
    outsideDiameterMm: "219.1",
    wallThicknessMm: "8.18",
    staticHeadElevationM: "0",
  });

  const [insulationForm, setInsulationForm] = useState<InsulationFormState>({
    pipeOdMm: "168.3",
    processTempC: "250",
    ambientTempC: "30",
    windSpeedMs: "0",
    relativeHumidityPct: "50",
    materialId: "mineral-wool",
    thicknessMm: "75",
    jacketingId: "oxidized-aluminum",
    pipeLengthM: "10",
  });

  const lastAppliedSigRef = useRef<string>(`${search}|${refreshTick}`);

  useEffect(() => {
    const sig = `${search}|${refreshTick}`;
    if (lastAppliedSigRef.current === sig) return;
    lastAppliedSigRef.current = sig;
    const p = new URLSearchParams(search);
    const tab = p.get("tab");
    if (tab && (VALID_TABS as readonly string[]).includes(tab)) {
      setActiveTab(tab as ProcessPipingTabId);
    }
  }, [search, refreshTick]);

  const handleSendToHydrotest = useCallback(
    (payload: {
      materialId: string;
      designPressureBar: string;
      designTempC: string;
      outsideDiameterMm: string;
      wallThicknessMm: string;
    }) => {
      setHydroForm((prev) => ({
        ...prev,
        mode: "hydrostatic",
        materialId: payload.materialId,
        designPressureBar: payload.designPressureBar,
        designTempC: payload.designTempC,
        outsideDiameterMm: payload.outsideDiameterMm,
        wallThicknessMm: payload.wallThicknessMm,
      }));
      setActiveTab("hydrotest");
    },
    [],
  );

  return (
    <div className="flex flex-col gap-5" data-testid="process-piping-module-view">
      <SurfaceCard
        code="MOD-10"
        title={t(PROCESS_PIPING_COPY.header.title)}
        subtitle={t(PROCESS_PIPING_COPY.header.subtitle)}
        calibrationTicks
      >
        <div className="flex flex-wrap items-center gap-2" data-testid="b313-standards-strip">
          {HEADER_STANDARDS.map((ref) => (
            <StandardBadge key={ref.standard} refData={ref} />
          ))}
        </div>
      </SurfaceCard>

      <SegmentedControl<ProcessPipingTabId>
        ariaLabel={isRtl ? "بخش‌های ماژول لوله‌کشی فرآیندی" : "Process piping module sections"}
        dataTestId="process-piping-tabs"
        value={activeTab}
        onChange={setActiveTab}
        size="sm"
        gridClassName="grid grid-cols-1 sm:grid-cols-3 gap-1"
        options={[
          { value: "thickness", label: t(PROCESS_PIPING_COPY.tabs.thickness) },
          { value: "hydrotest", label: t(PROCESS_PIPING_COPY.tabs.hydrotest) },
          { value: "insulation", label: t(PROCESS_PIPING_COPY.tabs.insulation) },
        ]}
      />

      {activeTab === "thickness" ? (
        <B313ThicknessTab
          form={thicknessForm}
          pipes={pipes}
          onChange={setThicknessForm}
          onSendToHydrotest={handleSendToHydrotest}
        />
      ) : null}

      {activeTab === "hydrotest" ? (
        <PressureTestTab form={hydroForm} onChange={setHydroForm} />
      ) : null}

      {activeTab === "insulation" ? (
        <InsulationTab form={insulationForm} pipes={pipes} onChange={setInsulationForm} />
      ) : null}
    </div>
  );
}
