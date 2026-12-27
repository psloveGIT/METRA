import { useI18n } from "@core/i18n/useI18n";
import { useHashRoute } from "@core/router/useHashRoute";
import { SegmentedControl, StandardBadge, SurfaceCard } from "@core/ui";
import { defineStandardRef } from "@metra/engineering-core";
import { useEffect, useState } from "react";
import { COATINGS_COPY, type CoatingsTabId } from "./copy";
import { DftDewPointTab, type DftFormState } from "./DftDewPointTab";
import { type PipeMarkingStandard, PipeMarkingTab } from "./PipeMarkingTab";
import { PreservationTab } from "./PreservationTab";
import { RalPaletteTab } from "./RalPaletteTab";
import { SurfacePrepCorrosionTab } from "./SurfacePrepCorrosionTab";

const VALID_TABS: readonly CoatingsTabId[] = ["ral", "dft", "prep", "piping", "preservation"];

const HEADER_STANDARDS = [
  defineStandardRef({
    standard: "RAL Classic",
    edition: "RAL gGmbH",
    publisher: "RAL gGmbH",
    clause: "Complete 213 Official Classic Shades",
    clauseFa: "مجموعه کامل ۲۱۳ رنگ کلاسیک رسمی RAL",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ISO 2808",
    edition: "2019",
    publisher: "ISO",
    clause: "DFT/WFT & Spreading Rate",
    clauseFa: "ضخامت فیلم خشک/تر و نرخ پوشش‌دهی",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ISO 8501-1",
    edition: "2007",
    publisher: "ISO",
    clause: "Surface Prep Grades",
    clauseFa: "درجه‌بندی آماده‌سازی سطح (Sa/St)",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ISO 12944",
    edition: "2018",
    publisher: "ISO",
    clause: "Corrosivity Categories & Systems",
    clauseFa: "رده‌های خوردگی و سیستم‌های پوشش",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ASTM G82",
    edition: "2021",
    publisher: "ASTM",
    clause: "Galvanic Series",
    clauseFa: "سری خوردگی گالوانیک",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ASME A13.1",
    edition: "2020",
    publisher: "ASME",
    clause: "Pipe Color Coding",
    clauseFa: "کدگذاری رنگ خطوط لوله",
    verifiedByTest: true,
  }),
] as const;

function parseTab(raw: string | null): CoatingsTabId {
  if (raw && (VALID_TABS as readonly string[]).includes(raw)) {
    return raw as CoatingsTabId;
  }
  return "ral";
}

export default function CoatingsView() {
  const { t } = useI18n();
  const { search } = useHashRoute();
  const initialParams = new URLSearchParams(search);

  const [activeTab, setActiveTab] = useState<CoatingsTabId>(() =>
    parseTab(initialParams.get("tab")),
  );
  const [ralQuery, setRalQuery] = useState<string>(() =>
    initialParams.get("tab") === "ral" ? (initialParams.get("q") ?? "") : "",
  );
  const [prepQuery, setPrepQuery] = useState<string>(() =>
    initialParams.get("tab") === "prep" ? (initialParams.get("q") ?? "") : "",
  );
  const [corrosivityInit, setCorrosivityInit] = useState<string>(
    () => initialParams.get("corr") ?? "all",
  );
  const [pipeStd, setPipeStd] = useState<PipeMarkingStandard>(() =>
    initialParams.get("std") === "din" ? "din" : "asme",
  );

  const [dftForm, setDftForm] = useState<DftFormState>({
    mode: "dft-to-wft",
    thicknessUm: "100",
    volumeSolidsPct: "60",
    thinnerPct: "0",
    lossPct: "30",
    areaM2: "420",
    airTempC: "25",
    rhPct: "60",
    steelTempC: "22",
  });

  useEffect(() => {
    const params = new URLSearchParams(search);
    const tab = params.get("tab");
    if (tab && (VALID_TABS as readonly string[]).includes(tab)) {
      setActiveTab(tab as CoatingsTabId);
    }
    const q = params.get("q");
    if (tab === "ral" && q) setRalQuery(q);
    if (tab === "prep" && q) setPrepQuery(q);
    const corr = params.get("corr");
    if (corr) setCorrosivityInit(corr);
    const std = params.get("std");
    if (std === "din" || std === "asme") setPipeStd(std);
  }, [search]);

  return (
    <div className="flex flex-col gap-5">
      <SurfaceCard
        code="MOD-06"
        title={t(COATINGS_COPY.header.title)}
        subtitle={t(COATINGS_COPY.header.subtitle)}
        calibrationTicks
      >
        <div className="flex flex-wrap items-center gap-1.5" data-testid="coatings-standards-strip">
          {HEADER_STANDARDS.map((ref) => (
            <StandardBadge key={ref.standard} refData={ref} compact />
          ))}
        </div>
      </SurfaceCard>

      <SegmentedControl
        ariaLabel={t(COATINGS_COPY.header.title)}
        size="sm"
        gridClassName="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
        value={activeTab}
        onChange={setActiveTab}
        options={VALID_TABS.map((tabId) => ({
          value: tabId,
          label: t(COATINGS_COPY.tabs[tabId]),
        }))}
        dataTestId="coatings-tabs"
      />

      {activeTab === "ral" ? <RalPaletteTab initialQuery={ralQuery} /> : null}
      {activeTab === "dft" ? (
        <DftDewPointTab
          form={dftForm}
          onChange={(patch) => setDftForm((prev) => ({ ...prev, ...patch }))}
        />
      ) : null}
      {activeTab === "prep" ? (
        <SurfacePrepCorrosionTab
          initialPrepQuery={prepQuery}
          initialCorrosivity={corrosivityInit}
        />
      ) : null}
      {activeTab === "piping" ? (
        <PipeMarkingTab standard={pipeStd} onChangeStandard={setPipeStd} />
      ) : null}
      {activeTab === "preservation" ? <PreservationTab /> : null}
    </div>
  );
}
