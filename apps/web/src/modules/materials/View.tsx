import { useI18n } from "@core/i18n/useI18n";
import { navigateToRoute, useHashRoute } from "@core/router/useHashRoute";
import { useComparison } from "@core/state/ComparisonProvider";
import { MicroLedStatus, SegmentedControl, StandardBadge, SurfaceCard } from "@core/ui";
import {
  ASTM_E140_STANDARD_REF,
  CARBON_EQUIVALENT_STANDARD_REF,
  type HardnessScale,
  type HardnessTableId,
  type MaterialGrade,
  PREN_STANDARD_REF,
} from "@metra/engineering-core/materials";
import { getMaterialById, materialsDataset } from "@metra/standards-data/materials";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { MATERIALS_COPY, type MaterialsTab } from "./copy";
import { HardnessConverterTab } from "./HardnessConverterTab";
import { MaterialDetailModal } from "./MaterialDetailModal";
import { buildMaterialCompareItem, MaterialsExplorerTab } from "./MaterialsExplorerTab";
import {
  buildCeFormFromGrade,
  buildPrenFormFromGrade,
  type CeFormState,
  INITIAL_CE_FORM,
  INITIAL_PREN_FORM,
  MetallurgyCalculatorsTab,
  type PrenFormState,
} from "./MetallurgyCalculatorsTab";

function isValidScale(raw: string | null): raw is HardnessScale {
  return raw === "HRC" || raw === "HRB" || raw === "HBW" || raw === "HV";
}

function isValidTable(raw: string | null): raw is HardnessTableId {
  return (
    raw === "non-austenitic-hrc" || raw === "non-austenitic-hrb" || raw === "austenitic-stainless"
  );
}

export default function MaterialsModuleView() {
  const { t, dict, isRtl } = useI18n();
  const { search, refreshTick } = useHashRoute();
  const { hasItem, toggleItem, isFull } = useComparison();
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const [activeTab, setActiveTab] = useState<MaterialsTab>("explorer");
  const [selectedGrade, setSelectedGrade] = useState<MaterialGrade | null>(null);
  const [hardnessSeed, setHardnessSeed] = useState<{
    readonly table?: HardnessTableId;
    readonly scale?: HardnessScale;
    readonly value?: string;
  }>({});
  const [prenForm, setPrenForm] = useState<PrenFormState>(INITIAL_PREN_FORM);
  const [ceForm, setCeForm] = useState<CeFormState>(INITIAL_CE_FORM);

  // biome-ignore lint/correctness/useExhaustiveDependencies: refreshTick re-applies repeated Ctrl+K navigations
  useEffect(() => {
    if (!search) return;
    const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
    const tabParam = params.get("tab");
    if (tabParam === "hardness" || tabParam === "calculators" || tabParam === "explorer") {
      setActiveTab(tabParam);
    }
    const gradeParam = params.get("grade");
    if (gradeParam) {
      const match = getMaterialById(gradeParam);
      if (match) {
        setActiveTab("explorer");
        setSelectedGrade(match);
      }
    }
    const tableParam = params.get("table");
    const scaleParam = params.get("scale");
    const vParam = params.get("v");
    if (isValidTable(tableParam) || isValidScale(scaleParam) || vParam !== null) {
      setHardnessSeed({
        table: isValidTable(tableParam) ? tableParam : undefined,
        scale: isValidScale(scaleParam) ? scaleParam : undefined,
        value: vParam !== null ? vParam : undefined,
      });
    }
  }, [search, refreshTick]);

  const tabOptions = useMemo(
    () => [
      { value: "explorer" as const, label: t(MATERIALS_COPY.tabs.explorer) },
      { value: "hardness" as const, label: t(MATERIALS_COPY.tabs.hardness) },
      { value: "calculators" as const, label: t(MATERIALS_COPY.tabs.calculators) },
    ],
    [t],
  );

  const handleLoadInPren = useCallback((grade: MaterialGrade) => {
    const next = buildPrenFormFromGrade(grade);
    if (next) {
      setPrenForm(next);
    }
    setActiveTab("calculators");
  }, []);

  const handleLoadInCe = useCallback((grade: MaterialGrade) => {
    const next = buildCeFormFromGrade(grade);
    if (next) {
      setCeForm(next);
    }
    setActiveTab("calculators");
  }, []);

  const handleToggleCompare = useCallback(
    (grade: MaterialGrade) => {
      toggleItem(buildMaterialCompareItem(grade));
    },
    [toggleItem],
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigateToRoute("/")}
          className="metra-transition metra-control-border border-border bg-surface hover:border-border-strong text-ink inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-medium cursor-pointer"
        >
          <BackIcon className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t(dict.nav.backToDashboard)}</span>
        </button>
        <MicroLedStatus status="nominal" pulse label={t(MATERIALS_COPY.liveStatus)} />
      </div>

      <SurfaceCard
        code="MOD-02"
        title={t(MATERIALS_COPY.title)}
        subtitle={t(MATERIALS_COPY.subtitle)}
        calibrationTicks
        headerAction={
          <div className="flex flex-wrap items-center gap-1.5">
            <StandardBadge refData={materialsDataset.standardRef} compact />
            <StandardBadge refData={ASTM_E140_STANDARD_REF} compact />
            <StandardBadge refData={PREN_STANDARD_REF} compact />
            <StandardBadge refData={CARBON_EQUIVALENT_STANDARD_REF} compact />
          </div>
        }
      >
        <SegmentedControl
          dataTestId="materials-tab-switcher"
          options={tabOptions}
          value={activeTab}
          onChange={setActiveTab}
          ariaLabel={t(MATERIALS_COPY.title)}
          size="sm"
          gridClassName="grid-cols-1 sm:grid-cols-3"
        />
      </SurfaceCard>

      {activeTab === "explorer" ? (
        <MaterialsExplorerTab onInspectGrade={setSelectedGrade} />
      ) : activeTab === "hardness" ? (
        <HardnessConverterTab
          initialTable={hardnessSeed.table}
          initialScale={hardnessSeed.scale}
          initialValue={hardnessSeed.value}
        />
      ) : (
        <MetallurgyCalculatorsTab
          prenForm={prenForm}
          onPrenFormChange={setPrenForm}
          ceForm={ceForm}
          onCeFormChange={setCeForm}
        />
      )}

      <MaterialDetailModal
        grade={selectedGrade}
        onClose={() => setSelectedGrade(null)}
        isCompared={selectedGrade ? hasItem(`mat-${selectedGrade.id}`) : false}
        canAddToCompare={!isFull}
        onToggleCompare={handleToggleCompare}
        onLoadInPren={handleLoadInPren}
        onLoadInCe={handleLoadInCe}
      />
    </div>
  );
}
