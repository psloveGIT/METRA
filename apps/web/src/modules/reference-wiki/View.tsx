import { useI18n } from "@core/i18n/useI18n";
import { useHashRoute } from "@core/router/useHashRoute";
import { SegmentedControl, StandardBadge, SurfaceCard } from "@core/ui";
import { defineStandardRef } from "@metra/engineering-core";
import type { GdtCategory } from "@metra/engineering-core/reference-wiki";
import { useEffect, useState } from "react";
import { type ReferenceWikiTabId, WIKI_COPY } from "./copy";
import { EncyclopediaGlossaryTab, type EncyclopediaSubTab } from "./EncyclopediaGlossaryTab";
import { GdtTab } from "./GdtTab";
import { NdtTab } from "./NdtTab";
import { WeldingTab } from "./WeldingTab";
import { type WorkshopFormState, WorkshopTab } from "./WorkshopTab";

const VALID_TABS: readonly ReferenceWikiTabId[] = [
  "encyclopedia",
  "welding",
  "gdt",
  "ndt",
  "workshop",
];

const VALID_CATS: readonly GdtCategory[] = ["form", "profile", "orientation", "location", "runout"];

const HEADER_STANDARDS = [
  defineStandardRef({
    standard: "ISO/IEC Dir. 2",
    edition: "9th Ed. (2021)",
    publisher: "ISO",
    clause: "37-Body Encyclopedia & Glossary",
    clauseFa: "دانشنامه ۳۷ نهاد استاندارد و واژه‌نامه مهندسی",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "AWS D1.1",
    edition: "2020",
    publisher: "AWS",
    clause: "Welding Symbols & Electrodes",
    clauseFa: "علائم جوشکاری و الکترودهای روکش‌دار",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ASME Y14.5",
    edition: "2018",
    publisher: "ASME",
    clause: "14 GD&T Characteristics",
    clauseFa: "۱۴ مشخصه تلرانس هندسی GD&T",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ISO 9712",
    edition: "2022",
    publisher: "ISO",
    clause: "NDT Methods & Levels 1–3",
    clauseFa: "روش‌ها و سطوح گواهینامه آزمون غیرمخرب",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ISO 261",
    edition: "1998",
    publisher: "ISO",
    clause: "Metric Threads & Tap Drills",
    clauseFa: "رزوه‌های متریک و مته قلاویز",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ASME B1.1",
    edition: "2019",
    publisher: "ASME",
    clause: "Unified Inch Screw Threads (UNC)",
    clauseFa: "رزوه‌های اینچی یکپارچه (UNC)",
    verifiedByTest: true,
  }),
] as const;

function parseTab(raw: string | null): ReferenceWikiTabId {
  if (raw && (VALID_TABS as readonly string[]).includes(raw)) {
    return raw as ReferenceWikiTabId;
  }
  return "encyclopedia";
}

export default function ReferenceWikiView() {
  const { t } = useI18n();
  const { search } = useHashRoute();
  const initialParams = new URLSearchParams(search);

  const [activeTab, setActiveTab] = useState<ReferenceWikiTabId>(() =>
    parseTab(initialParams.get("tab")),
  );
  const [encSubTab, setEncSubTab] = useState<EncyclopediaSubTab>(() =>
    initialParams.get("sub") === "glossary" ? "glossary" : "standards",
  );
  const [encQuery, setEncQuery] = useState<string>(() =>
    initialParams.get("tab") === "encyclopedia" ? (initialParams.get("q") ?? "") : "",
  );
  const [electrodeCode, setElectrodeCode] = useState<string>(
    () => initialParams.get("electrode") ?? "E7018-1",
  );
  const [gdtCategory, setGdtCategory] = useState<"all" | GdtCategory>(() => {
    const raw = initialParams.get("cat");
    return raw && (VALID_CATS as readonly string[]).includes(raw) ? (raw as GdtCategory) : "all";
  });
  const [ndtQuery, setNdtQuery] = useState<string>(() =>
    initialParams.get("tab") === "ndt" ? (initialParams.get("q") ?? "") : "",
  );
  const [workshopQuery, setWorkshopQuery] = useState<string>(() =>
    initialParams.get("tab") === "workshop" ? (initialParams.get("q") ?? "") : "",
  );
  const [workshopForm, setWorkshopForm] = useState<WorkshopFormState>({
    system: "metric",
    majorDia: "10",
    pitch: "1.5",
    threadPct: "75",
  });

  useEffect(() => {
    const params = new URLSearchParams(search);
    const tab = params.get("tab");
    if (tab && (VALID_TABS as readonly string[]).includes(tab)) {
      setActiveTab(tab as ReferenceWikiTabId);
    }
    const sub = params.get("sub");
    if (sub === "glossary" || sub === "standards") {
      setEncSubTab(sub);
    }
    const q = params.get("q");
    if (tab === "encyclopedia" && q) setEncQuery(q);
    if (tab === "ndt" && q) setNdtQuery(q);
    if (tab === "workshop" && q) setWorkshopQuery(q);
    const electrode = params.get("electrode");
    if (electrode) setElectrodeCode(electrode);
    const cat = params.get("cat");
    if (cat && (VALID_CATS as readonly string[]).includes(cat)) {
      setGdtCategory(cat as GdtCategory);
    }
  }, [search]);

  return (
    <div className="flex flex-col gap-5">
      <SurfaceCard
        code="MOD-07"
        title={t(WIKI_COPY.header.title)}
        subtitle={t(WIKI_COPY.header.subtitle)}
        calibrationTicks
      >
        <div className="flex flex-wrap items-center gap-1.5" data-testid="wiki-standards-strip">
          {HEADER_STANDARDS.map((ref) => (
            <StandardBadge key={ref.standard} refData={ref} compact />
          ))}
        </div>
      </SurfaceCard>

      <SegmentedControl
        ariaLabel={t(WIKI_COPY.header.title)}
        size="sm"
        gridClassName="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
        value={activeTab}
        onChange={setActiveTab}
        options={VALID_TABS.map((tabId) => ({
          value: tabId,
          label: t(WIKI_COPY.tabs[tabId]),
        }))}
        dataTestId="wiki-tabs"
      />

      {activeTab === "encyclopedia" ? (
        <EncyclopediaGlossaryTab
          key={`enc-${encSubTab}-${encQuery}`}
          subTab={encSubTab}
          onChangeSubTab={setEncSubTab}
          initialQuery={encQuery}
        />
      ) : null}
      {activeTab === "welding" ? (
        <WeldingTab electrodeCode={electrodeCode} onChangeElectrode={setElectrodeCode} />
      ) : null}
      {activeTab === "gdt" ? (
        <GdtTab key={`gdt-${gdtCategory}`} initialCategory={gdtCategory} />
      ) : null}
      {activeTab === "ndt" ? <NdtTab initialQuery={ndtQuery} /> : null}
      {activeTab === "workshop" ? (
        <WorkshopTab
          form={workshopForm}
          onChange={(patch) => setWorkshopForm((prev) => ({ ...prev, ...patch }))}
          initialQuery={workshopQuery}
        />
      ) : null}
    </div>
  );
}
