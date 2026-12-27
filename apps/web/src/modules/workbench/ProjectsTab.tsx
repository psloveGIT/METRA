import { useI18n } from "@core/i18n/useI18n";
import { navigateToRoute } from "@core/router/useHashRoute";
import { useComparison } from "@core/state/ComparisonProvider";
import {
  AppModal,
  MicroLedStatus,
  renderBidiProse,
  renderScientificSymbol,
  StandardBadge,
  SurfaceCard,
  TechValue,
} from "@core/ui";
import { useWorkbench } from "@core/workbench";
import {
  formatCalculationFieldValue,
  hasPersianOrArabic,
  ISO_7200_STANDARD_REF,
  PROJECT_DISCIPLINES,
  type ProjectDiscipline,
  toPersianDigits,
  type WorkbenchProject,
} from "@metra/engineering-core";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  FolderPlus,
  GitCompareArrows,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { DISCIPLINE_LABELS, WORKBENCH_COPY } from "./copy";
import {
  getSampleCalculations,
  getSampleProjectInput,
  SAMPLE_PROJECT_INPUT,
} from "./samplePackage";

export interface ProjectsTabProps {
  readonly activeProject: WorkbenchProject | null;
  readonly onSelectProject: (id: string) => void;
  readonly onGoToPdf: () => void;
}

const QUICK_JUMP_LINKS = [
  { route: "/converter", code: "MOD-01", fa: "مبدل یکا", en: "Converter" },
  { route: "/mechanical?tab=iso286", code: "MOD-03", fa: "مکانیک و ISO 286", en: "Mechanical" },
  { route: "/instrumentation?tab=rtd", code: "MOD-04", fa: "ابزار دقیق", en: "Instrumentation" },
  { route: "/electrical?tab=cables", code: "MOD-05", fa: "برق و کابل", en: "Electrical" },
  { route: "/plant-equipment?tab=tema", code: "MOD-09", fa: "تجهیزات نیروگاهی", en: "Plant Eq." },
] as const;

export function ProjectsTab({ activeProject, onSelectProject, onGoToPdf }: ProjectsTabProps) {
  const { t, locale, isRtl } = useI18n();
  const {
    projects,
    calculationSheets,
    createProject,
    updateProject,
    deleteProject,
    saveCalculation,
    updateCalculationNote,
    deleteCalculation,
    reorderCalculation,
    saveComparisonItemsToProject,
  } = useWorkbench();
  const { items: compareItems } = useComparison();

  const [search, setSearch] = useState("");
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formCode, setFormCode] = useState("");
  const [formTitle, setFormTitle] = useState("");
  const [formClient, setFormClient] = useState("");
  const [formDiscipline, setFormDiscipline] = useState<ProjectDiscipline>("multi-discipline");
  const [formEngineer, setFormEngineer] = useState("");
  const [formRevision, setFormRevision] = useState("Rev. 0");
  const [formNotes, setFormNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const [manualOpen, setManualOpen] = useState(false);
  const [manualTitle, setManualTitle] = useState("");
  const [manualParamLabel, setManualParamLabel] = useState("");
  const [manualParamValue, setManualParamValue] = useState("");
  const [manualUnit, setManualUnit] = useState("");
  const [manualNote, setManualNote] = useState("");

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const projectSheets = useMemo(() => {
    if (!activeProject) return [];
    const base = calculationSheets
      .filter((s) => s.projectId === activeProject.id)
      .sort((a, b) => a.order - b.order || a.createdAt - b.createdAt);
    const q = search.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (s) =>
        s.toolTitle.en.toLowerCase().includes(q) ||
        s.toolTitle.fa.includes(q) ||
        s.moduleId.toLowerCase().includes(q) ||
        s.userNote.toLowerCase().includes(q) ||
        s.standardRefs.some((r) => r.standard.toLowerCase().includes(q)),
    );
  }, [activeProject, calculationSheets, search]);

  const openCreateModal = () => {
    setEditingId(null);
    setFormCode(`MTR-PRJ-${String(projects.length + 1).padStart(3, "0")}`);
    setFormTitle("");
    setFormClient("");
    setFormDiscipline("multi-discipline");
    setFormEngineer("");
    setFormRevision("Rev. 0");
    setFormNotes("");
    setFormError(null);
    setProjectModalOpen(true);
  };

  const openEditModal = (project: WorkbenchProject) => {
    setEditingId(project.id);
    setFormCode(project.code);
    setFormTitle(project.title);
    setFormClient(project.client);
    setFormDiscipline(project.discipline);
    setFormEngineer(project.engineer);
    setFormRevision(project.revision);
    setFormNotes(project.notes);
    setFormError(null);
    setProjectModalOpen(true);
  };

  const handleSaveProject = () => {
    if (!formCode.trim() || !formTitle.trim()) {
      setFormError(
        isRtl ? "کد پروژه و عنوان پروژه الزامی هستند." : "Project code and title are required.",
      );
      return;
    }
    if (editingId) {
      updateProject(editingId, {
        code: formCode,
        title: formTitle,
        client: formClient,
        discipline: formDiscipline,
        engineer: formEngineer,
        revision: formRevision,
        notes: formNotes,
      });
    } else {
      const created = createProject({
        code: formCode,
        title: formTitle,
        client: formClient,
        discipline: formDiscipline,
        engineer: formEngineer,
        revision: formRevision,
        notes: formNotes,
      });
      onSelectProject(created.id);
    }
    setProjectModalOpen(false);
  };

  const handleLoadSample = () => {
    const existing = projects.find((p) => p.code === SAMPLE_PROJECT_INPUT.code);
    if (existing) {
      onSelectProject(existing.id);
      return;
    }
    const project = createProject(getSampleProjectInput(locale));
    for (const item of getSampleCalculations(locale)) {
      saveCalculation(item.draft, { projectId: project.id, userNote: item.userNote });
    }
    onSelectProject(project.id);
  };

  const handleAddManual = () => {
    if (!activeProject || !manualTitle.trim()) return;
    saveCalculation(
      {
        moduleId: "workbench",
        toolTitle: { fa: manualTitle.trim(), en: manualTitle.trim() },
        route: "/workbench?tab=projects",
        standardRefs: [ISO_7200_STANDARD_REF],
        inputs: [],
        outputs: [
          {
            label: {
              fa: manualParamLabel.trim() || "مقدار ثبت‌شده",
              en: manualParamLabel.trim() || "Recorded Value",
            },
            value: manualParamValue.trim() || "—",
            unit: manualUnit.trim() || undefined,
            highlight: true,
          },
        ],
      },
      { projectId: activeProject.id, userNote: manualNote },
    );
    setManualTitle("");
    setManualParamLabel("");
    setManualParamValue("");
    setManualUnit("");
    setManualNote("");
    setManualOpen(false);
  };

  return (
    <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
      {/* Left column: Project selector */}
      <div className="flex flex-col gap-3 lg:col-span-4">
        <SurfaceCard
          code="PRJ"
          className="h-full"
          title={isRtl ? "پروژه‌های محلی (Dexie)" : "Local Projects (Dexie)"}
          headerAction={
            <button
              type="button"
              data-testid="wb-new-project-btn"
              onClick={openCreateModal}
              className="metra-control-border border-accent bg-accent text-accent-fg inline-flex items-center gap-1 rounded-[var(--radius-control)] px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
            >
              <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t(WORKBENCH_COPY.projects.newProject)}</span>
            </button>
          }
        >
          {projects.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-[var(--radius-control)] metra-border border-dashed border-border bg-surface-recessed p-5 text-center">
              <p className="text-xs font-semibold text-ink">
                {t(WORKBENCH_COPY.projects.emptyProjectsTitle)}
              </p>
              <p className="text-[11px] leading-relaxed text-ink-muted">
                {t(WORKBENCH_COPY.projects.emptyProjectsHint)}
              </p>
              <button
                type="button"
                data-testid="wb-load-sample-btn"
                onClick={handleLoadSample}
                className="metra-control-border border-accent bg-accent-soft hover:bg-accent hover:text-accent-fg text-ink inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-medium cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span>{t(WORKBENCH_COPY.projects.loadSample)}</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {projects.map((p) => {
                const count = calculationSheets.filter((s) => s.projectId === p.id).length;
                const active = activeProject?.id === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    data-testid={`wb-project-item-${p.code}`}
                    onClick={() => onSelectProject(p.id)}
                    className={`metra-transition metra-control-border flex w-full flex-col gap-1 rounded-[var(--radius-control)] p-2.5 text-start cursor-pointer ${
                      active
                        ? "border-accent bg-accent-soft"
                        : "border-border bg-surface-recessed hover:border-border-strong"
                    }`.trim()}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <TechValue className="text-xs font-bold text-accent">{p.code}</TechValue>
                      <span className="rounded bg-surface px-1.5 py-0.5 text-[10px] font-medium text-ink-muted metra-border border-border tabular-nums">
                        {isRtl ? `${toPersianDigits(String(count))} محاسبه` : `${count} calc`}
                      </span>
                    </div>
                    <div className="truncate text-xs font-semibold text-ink">{p.title}</div>
                    <div className="flex flex-wrap items-center gap-2 text-[10px] text-ink-subtle">
                      <span>{t(DISCIPLINE_LABELS[p.discipline])}</span>
                      <span>·</span>
                      <TechValue>{p.revision}</TechValue>
                    </div>
                  </button>
                );
              })}
              <button
                type="button"
                data-testid="wb-load-sample-btn"
                onClick={handleLoadSample}
                className="metra-control-border border-border bg-surface hover:border-accent text-ink-muted hover:text-ink mt-1 inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1.5 text-[11px] font-medium cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span>{t(WORKBENCH_COPY.projects.loadSample)}</span>
              </button>
            </div>
          )}
        </SurfaceCard>
      </div>

      {/* Right column: Active project calculations */}
      <div className="flex flex-col gap-4 lg:col-span-8">
        {activeProject ? (
          <SurfaceCard
            code={activeProject.code}
            title={activeProject.title}
            subtitle={`${t(DISCIPLINE_LABELS[activeProject.discipline])} · ${activeProject.revision}${activeProject.client ? ` · ${activeProject.client}` : ""}`}
            headerAction={
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEditModal(activeProject)}
                  className="metra-control-border border-border bg-surface-recessed hover:border-accent text-ink inline-flex items-center gap-1 rounded-[var(--radius-control)] px-2 py-1 text-[11px] cursor-pointer"
                >
                  <Pencil className="h-3 w-3" aria-hidden="true" />
                  <span>{t(WORKBENCH_COPY.projects.editProject)}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(activeProject.id)}
                  className="metra-control-border border-border bg-surface-recessed hover:border-status-danger text-status-danger inline-flex items-center gap-1 rounded-[var(--radius-control)] px-2 py-1 text-[11px] cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  <span>{t(WORKBENCH_COPY.projects.deleteProject)}</span>
                </button>
              </div>
            }
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={isRtl ? "جستجو در محاسبات..." : "Filter saved calculations..."}
                className="metra-control-border border-border bg-surface-recessed rounded-[var(--radius-control)] px-3 py-1.5 text-xs text-ink outline-none focus:border-accent w-full sm:max-w-xs"
              />
              <div className="flex flex-wrap items-center gap-2">
                {compareItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => saveComparisonItemsToProject(compareItems, activeProject.id)}
                    className="metra-control-border border-border bg-surface-recessed hover:border-accent text-ink inline-flex items-center gap-1 rounded-[var(--radius-control)] px-2.5 py-1.5 text-[11px] font-medium cursor-pointer"
                  >
                    <GitCompareArrows className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    <span>{t(WORKBENCH_COPY.projects.importCompare)}</span>
                  </button>
                )}
                <button
                  type="button"
                  data-testid="wb-add-manual-btn"
                  onClick={() => setManualOpen(true)}
                  className="metra-control-border border-border bg-surface-recessed hover:border-accent text-ink inline-flex items-center gap-1 rounded-[var(--radius-control)] px-2.5 py-1.5 text-[11px] font-medium cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>{t(WORKBENCH_COPY.projects.addManual)}</span>
                </button>
                <button
                  type="button"
                  onClick={onGoToPdf}
                  className="metra-control-border border-accent bg-accent text-accent-fg rounded-[var(--radius-control)] px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer"
                >
                  {t(WORKBENCH_COPY.tabs.pdf)}
                </button>
              </div>
            </div>

            {projectSheets.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-[var(--radius-control)] metra-border border-dashed border-border bg-surface-recessed p-6 text-center">
                <p className="text-sm font-semibold text-ink">
                  {t(WORKBENCH_COPY.projects.emptySheetsTitle)}
                </p>
                <p className="max-w-md text-xs text-ink-muted">
                  {t(WORKBENCH_COPY.projects.emptySheetsHint)}
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {QUICK_JUMP_LINKS.map((lnk) => (
                    <button
                      key={lnk.route}
                      type="button"
                      onClick={() => navigateToRoute(lnk.route)}
                      className="metra-control-border border-border bg-surface hover:border-accent text-ink inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1 text-xs cursor-pointer"
                    >
                      <TechValue className="text-[10px] text-accent">{lnk.code}</TechValue>
                      <span>{isRtl ? lnk.fa : lnk.en}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {projectSheets.map((sheet, idx) => (
                  <div
                    key={sheet.id}
                    data-testid="wb-saved-sheet-card"
                    className="metra-border rounded-[var(--radius-control)] border-border bg-surface-recessed p-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-ink">
                            {isRtl ? `${toPersianDigits(String(idx + 1))}. ` : `${idx + 1}. `}
                            {renderBidiProse(
                              isRtl ? sheet.toolTitle.fa : sheet.toolTitle.en,
                              isRtl,
                            )}
                          </span>
                          <TechValue className="rounded bg-surface px-1.5 py-0.5 text-[10px] text-accent metra-border border-border">
                            {sheet.moduleId}
                          </TechValue>
                        </div>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {sheet.standardRefs.map((ref) => (
                            <StandardBadge
                              key={`${ref.standard}-${ref.edition}`}
                              refData={ref}
                              compact
                            />
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => reorderCalculation(activeProject.id, sheet.id, "up")}
                          aria-label={isRtl ? "انتقال به بالا" : "Move up"}
                          className="metra-control-border border-border bg-surface p-1 text-ink-muted hover:text-ink disabled:opacity-30 rounded cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === projectSheets.length - 1}
                          onClick={() => reorderCalculation(activeProject.id, sheet.id, "down")}
                          aria-label={isRtl ? "انتقال به پایین" : "Move down"}
                          className="metra-control-border border-border bg-surface p-1 text-ink-muted hover:text-ink disabled:opacity-30 rounded cursor-pointer"
                        >
                          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => navigateToRoute(sheet.route)}
                          className="metra-control-border border-border bg-surface hover:border-accent px-2 py-1 text-[11px] text-accent inline-flex items-center gap-1 rounded cursor-pointer"
                        >
                          <span>{t(WORKBENCH_COPY.projects.openTool)}</span>
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCalculation(sheet.id)}
                          aria-label={isRtl ? "حذف محاسبه" : "Delete calculation"}
                          className="metra-control-border border-border bg-surface p-1 text-status-danger rounded cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-2.5 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                      {sheet.inputs.length > 0 && (
                        <div className="rounded-[var(--radius-control)] bg-surface p-2.5 metra-border border-border">
                          <div className="mb-1.5 text-[10px] font-semibold text-ink-subtle uppercase">
                            {isRtl ? "ورودی‌ها" : "Inputs"}
                          </div>
                          <div className="flex flex-col divide-y divide-border/50 text-[11px]">
                            {sheet.inputs.map((inp) => {
                              const rawVal = formatCalculationFieldValue(
                                inp.value,
                                isRtl ? "fa" : "en",
                              );
                              const displayVal = inp.unit ? `${rawVal} ${inp.unit}` : rawVal;
                              const isCodeSafe =
                                inp.isCode !== false && !hasPersianOrArabic(displayVal);
                              return (
                                <div
                                  key={`${sheet.id}-in-${inp.label.en}-${rawVal}`}
                                  className="flex justify-between gap-2 py-1"
                                >
                                  <span className="text-ink-muted">
                                    {renderBidiProse(isRtl ? inp.label.fa : inp.label.en, isRtl)}
                                  </span>
                                  {isCodeSafe ? (
                                    <TechValue>{renderScientificSymbol(displayVal)}</TechValue>
                                  ) : (
                                    <span className="text-ink">
                                      {renderBidiProse(displayVal, isRtl)}
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      <div className="rounded-[var(--radius-control)] bg-surface p-2.5 metra-border border-accent/40">
                        <div className="mb-1.5 text-[10px] font-semibold text-accent uppercase">
                          {isRtl ? "نتایج" : "Results"}
                        </div>
                        <div className="flex flex-col divide-y divide-border/50 text-[11px]">
                          {sheet.outputs.map((out) => {
                            const rawVal = formatCalculationFieldValue(
                              out.value,
                              isRtl ? "fa" : "en",
                            );
                            const displayVal = out.unit ? `${rawVal} ${out.unit}` : rawVal;
                            const isCodeSafe =
                              out.isCode !== false && !hasPersianOrArabic(displayVal);
                            return (
                              <div
                                key={`${sheet.id}-out-${out.label.en}-${rawVal}`}
                                className="flex justify-between gap-2 py-1"
                              >
                                <span className="text-ink-muted">
                                  {renderBidiProse(isRtl ? out.label.fa : out.label.en, isRtl)}
                                </span>
                                {isCodeSafe ? (
                                  <TechValue
                                    className={out.highlight ? "font-bold text-accent" : ""}
                                  >
                                    {renderScientificSymbol(displayVal)}
                                  </TechValue>
                                ) : (
                                  <span
                                    className={out.highlight ? "font-bold text-accent" : "text-ink"}
                                  >
                                    {renderBidiProse(displayVal, isRtl)}
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {sheet.verdict && (
                      <div className="mt-2">
                        <MicroLedStatus
                          status={sheet.verdict.status}
                          label={isRtl ? sheet.verdict.label.fa : sheet.verdict.label.en}
                        />
                      </div>
                    )}

                    <input
                      type="text"
                      data-testid={`wb-sheet-note-${idx}`}
                      value={sheet.userNote}
                      onChange={(e) => updateCalculationNote(sheet.id, e.target.value)}
                      placeholder={t(WORKBENCH_COPY.projects.notePlaceholder)}
                      className="mt-2 w-full metra-control-border border-border bg-surface rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs text-ink outline-none focus:border-accent"
                    />
                  </div>
                ))}
              </div>
            )}
          </SurfaceCard>
        ) : (
          <SurfaceCard
            code="ISO 7200"
            className="h-full"
            title={t(WORKBENCH_COPY.projects.quickStartTitle)}
            subtitle={t(WORKBENCH_COPY.projects.quickStartHint)}
          >
            <div className="flex flex-wrap gap-2">
              {QUICK_JUMP_LINKS.map((lnk) => (
                <button
                  key={lnk.route}
                  type="button"
                  onClick={() => navigateToRoute(lnk.route)}
                  className="metra-control-border border-border bg-surface-recessed hover:border-accent text-ink inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-1.5 text-xs cursor-pointer"
                >
                  <TechValue className="text-[11px] text-accent">{lnk.code}</TechValue>
                  <span>{isRtl ? lnk.fa : lnk.en}</span>
                </button>
              ))}
            </div>
          </SurfaceCard>
        )}
      </div>

      {/* Create / Edit Project Modal */}
      <AppModal
        open={projectModalOpen}
        onClose={() => setProjectModalOpen(false)}
        title={
          editingId ? t(WORKBENCH_COPY.projects.editProject) : t(WORKBENCH_COPY.projects.newProject)
        }
        footer={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setProjectModalOpen(false)}
              className="metra-control-border border-border bg-surface text-ink rounded-[var(--radius-control)] px-3 py-1.5 text-xs cursor-pointer"
            >
              {isRtl ? "انصراف" : "Cancel"}
            </button>
            <button
              type="button"
              data-testid="wb-save-project-confirm"
              onClick={handleSaveProject}
              className="metra-control-border border-accent bg-accent text-accent-fg rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              {isRtl ? "ذخیره پروژه" : "Save Project"}
            </button>
          </div>
        }
      >
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-xs text-ink-muted">
              <span>{isRtl ? "کد پروژه *" : "Project Code *"}</span>
              <input
                type="text"
                dir={hasPersianOrArabic(formCode) ? "rtl" : "ltr"}
                aria-invalid={Boolean(formError && !formCode.trim())}
                value={formCode}
                onChange={(e) => setFormCode(e.target.value)}
                className={`metra-control-border border-border bg-surface-recessed rounded px-2.5 py-1.5 text-xs text-ink ${
                  hasPersianOrArabic(formCode) ? "" : `font-mono ${isRtl ? "text-right" : ""}`
                }`.trim()}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-ink-muted">
              <span>{isRtl ? "ویرایش (Revision)" : "Revision"}</span>
              <input
                type="text"
                dir={hasPersianOrArabic(formRevision) ? "rtl" : "ltr"}
                value={formRevision}
                onChange={(e) => setFormRevision(e.target.value)}
                className={`metra-control-border border-border bg-surface-recessed rounded px-2.5 py-1.5 text-xs text-ink ${
                  hasPersianOrArabic(formRevision) ? "" : `font-mono ${isRtl ? "text-right" : ""}`
                }`.trim()}
              />
            </label>
          </div>
          <label className="flex flex-col gap-1 text-xs text-ink-muted">
            <span>{isRtl ? "عنوان پروژه *" : "Project Title *"}</span>
            <input
              type="text"
              aria-invalid={Boolean(formError && !formTitle.trim())}
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              className="metra-control-border border-border bg-surface-recessed rounded px-2.5 py-1.5 text-xs text-ink"
            />
          </label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-xs text-ink-muted">
              <span>{isRtl ? "کارفرما" : "Client"}</span>
              <input
                type="text"
                value={formClient}
                onChange={(e) => setFormClient(e.target.value)}
                className="metra-control-border border-border bg-surface-recessed rounded px-2.5 py-1.5 text-xs text-ink"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-ink-muted">
              <span>{isRtl ? "رشته مهندسی" : "Discipline"}</span>
              <select
                value={formDiscipline}
                onChange={(e) => setFormDiscipline(e.target.value as ProjectDiscipline)}
                className="metra-control-border border-border bg-surface-recessed rounded px-2.5 py-1.5 text-xs text-ink"
              >
                {PROJECT_DISCIPLINES.map((d) => (
                  <option key={d} value={d}>
                    {t(DISCIPLINE_LABELS[d])}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="flex flex-col gap-1 text-xs text-ink-muted">
            <span>{isRtl ? "مهندس تهیه‌کننده" : "Prepared By (Engineer)"}</span>
            <input
              type="text"
              value={formEngineer}
              onChange={(e) => setFormEngineer(e.target.value)}
              className="metra-control-border border-border bg-surface-recessed rounded px-2.5 py-1.5 text-xs text-ink"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-ink-muted">
            <span>{isRtl ? "یادداشت کلی" : "Project Notes"}</span>
            <textarea
              rows={2}
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              className="metra-control-border border-border bg-surface-recessed rounded px-2.5 py-1.5 text-xs text-ink"
            />
          </label>
          {formError && (
            <div role="alert" className="text-xs text-status-danger">
              {formError}
            </div>
          )}
        </div>
      </AppModal>

      {/* Manual Entry Modal */}
      <AppModal
        open={manualOpen}
        onClose={() => setManualOpen(false)}
        title={t(WORKBENCH_COPY.projects.addManual)}
        footer={
          <button
            type="button"
            disabled={!manualTitle.trim()}
            onClick={handleAddManual}
            className="metra-control-border border-accent bg-accent text-accent-fg rounded px-3 py-1.5 text-xs font-semibold disabled:opacity-45 cursor-pointer"
          >
            {isRtl ? "افزودن" : "Add Entry"}
          </button>
        }
      >
        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1 text-xs text-ink-muted">
            <span>{isRtl ? "عنوان محاسبه / اندازه‌گیری *" : "Entry Title *"}</span>
            <input
              type="text"
              value={manualTitle}
              onChange={(e) => setManualTitle(e.target.value)}
              className="metra-control-border border-border bg-surface-recessed rounded px-2.5 py-1.5 text-xs text-ink"
            />
          </label>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <input
              type="text"
              value={manualParamLabel}
              onChange={(e) => setManualParamLabel(e.target.value)}
              placeholder={isRtl ? "نام پارامتر" : "Parameter"}
              className="metra-control-border border-border bg-surface-recessed rounded px-2.5 py-1.5 text-xs text-ink"
            />
            <input
              type="text"
              dir={hasPersianOrArabic(manualParamValue) ? "rtl" : "ltr"}
              value={manualParamValue}
              onChange={(e) => setManualParamValue(e.target.value)}
              placeholder={isRtl ? "مقدار" : "Value"}
              className={`metra-control-border border-border bg-surface-recessed rounded px-2.5 py-1.5 text-xs text-ink ${
                hasPersianOrArabic(manualParamValue) ? "" : "font-mono"
              }`.trim()}
            />
            <input
              type="text"
              dir={hasPersianOrArabic(manualUnit) ? "rtl" : "ltr"}
              value={manualUnit}
              onChange={(e) => setManualUnit(e.target.value)}
              placeholder={isRtl ? "یکا" : "Unit"}
              className={`metra-control-border border-border bg-surface-recessed rounded px-2.5 py-1.5 text-xs text-ink ${
                hasPersianOrArabic(manualUnit) ? "" : "font-mono"
              }`.trim()}
            />
          </div>
          <textarea
            rows={2}
            value={manualNote}
            onChange={(e) => setManualNote(e.target.value)}
            placeholder={t(WORKBENCH_COPY.projects.notePlaceholder)}
            className="metra-control-border border-border bg-surface-recessed rounded px-2.5 py-1.5 text-xs text-ink"
          />
        </div>
      </AppModal>

      {/* Delete Project Confirmation */}
      <AppModal
        open={confirmDeleteId !== null}
        onClose={() => setConfirmDeleteId(null)}
        title={t(WORKBENCH_COPY.projects.deleteProject)}
        maxWidthClass="max-w-sm"
        footer={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmDeleteId(null)}
              className="metra-control-border border-border bg-surface text-ink rounded px-3 py-1.5 text-xs cursor-pointer"
            >
              {isRtl ? "انصراف" : "Cancel"}
            </button>
            <button
              type="button"
              onClick={() => {
                if (confirmDeleteId) deleteProject(confirmDeleteId);
                setConfirmDeleteId(null);
              }}
              className="metra-control-border border-status-danger bg-status-danger text-white rounded px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              {isRtl ? "تأیید حذف" : "Confirm Delete"}
            </button>
          </div>
        }
      >
        <p className="text-xs leading-relaxed text-ink-muted">
          {isRtl
            ? "با حذف این پروژه، تمامی محاسبات ذخیره‌شده درون آن نیز حذف می‌شوند. آیا مطمئن هستید؟"
            : "Deleting this project removes all calculation snapshots saved inside it. Continue?"}
        </p>
      </AppModal>
    </div>
  );
}
