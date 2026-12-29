import { useI18n } from "@core/i18n/useI18n";
import { getModuleById } from "@core/registry/moduleRegistry";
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
  type CalculationSheet,
  formatCalculationFieldValue,
  hasPersianOrArabic,
  ISO_7200_STANDARD_REF,
  PROJECT_DISCIPLINES,
  PROJECT_DOC_STATUSES,
  type ProjectDiscipline,
  type ProjectDocStatus,
  toPersianDigits,
  type WorkbenchProject,
} from "@metra/engineering-core";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  FolderPlus,
  GitCompareArrows,
  ImagePlus,
  LayoutTemplate,
  Lock,
  Pencil,
  Plus,
  QrCode,
  Sparkles,
  Trash2,
  Unlock,
} from "lucide-react";
import { useMemo, useState } from "react";
import { DISCIPLINE_LABELS, WORKBENCH_COPY } from "./copy";
import { processCompanyLogoFile } from "./logoUpload";
import { ShareSheetModal } from "./ShareSheetModal";
import {
  getSampleCalculations,
  getSampleProjectInput,
  SAMPLE_PROJECT_INPUT,
} from "./samplePackage";
import { INDUSTRIAL_PROJECT_TEMPLATES, instantiateTemplate } from "./templates";

export interface ProjectsTabProps {
  readonly activeProject: WorkbenchProject | null;
  readonly onSelectProject: (id: string) => void;
  readonly onGoToPdf: () => void;
}

function indexToRevLetters(index0: number): string {
  let n = Math.max(0, Math.floor(index0)) + 1;
  let out = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    out = String.fromCharCode(65 + rem) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

const QUICK_JUMP_LINKS = [
  { route: "/converter", code: "MOD-01", fa: "مبدل یکا", en: "Converter" },
  { route: "/mechanical?tab=iso286", code: "MOD-03", fa: "مکانیک و ISO 286", en: "Mechanical" },
  { route: "/instrumentation?tab=rtd", code: "MOD-04", fa: "ابزار دقیق", en: "Instrumentation" },
  { route: "/electrical?tab=cables", code: "MOD-05", fa: "برق و کابل", en: "Electrical" },
  { route: "/plant-equipment?tab=tema", code: "MOD-09", fa: "تجهیزات نیروگاهی", en: "Plant Eq." },
  { route: "/process-piping", code: "MOD-10", fa: "لوله‌کشی B31.3", en: "Process Piping" },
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
    toggleSheetFrozen,
    deleteCalculation,
    reorderCalculation,
    addRevisionEntry,
    deleteRevisionEntry,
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
  const [formDocStatus, setFormDocStatus] = useState<ProjectDocStatus>("IFA");
  const [formLogoDataUrl, setFormLogoDataUrl] = useState<string | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [formNotes, setFormNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [shareTarget, setShareTarget] = useState<CalculationSheet | null>(null);
  const [revModalOpen, setRevModalOpen] = useState(false);
  const [revCode, setRevCode] = useState("Rev. A");
  const [revStatus, setRevStatus] = useState<ProjectDocStatus>("IFR");
  const [revDesc, setRevDesc] = useState("");
  const [revBy, setRevBy] = useState("");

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
    return base.filter((s) => {
      const mod = getModuleById(s.moduleId);
      return (
        s.toolTitle.en.toLowerCase().includes(q) ||
        s.toolTitle.fa.includes(q) ||
        s.moduleId.toLowerCase().includes(q) ||
        Boolean(mod?.code.toLowerCase().includes(q)) ||
        Boolean(mod?.title.en.toLowerCase().includes(q)) ||
        Boolean(mod?.title.fa.includes(q)) ||
        s.userNote.toLowerCase().includes(q) ||
        s.standardRefs.some((r) => r.standard.toLowerCase().includes(q))
      );
    });
  }, [activeProject, calculationSheets, search]);

  const openCreateModal = () => {
    setEditingId(null);
    setFormCode(`MTR-PRJ-${String(projects.length + 1).padStart(3, "0")}`);
    setFormTitle("");
    setFormClient("");
    setFormDiscipline("multi-discipline");
    setFormEngineer("");
    setFormRevision("Rev. 0");
    setFormDocStatus("IFA");
    setFormLogoDataUrl(null);
    setLogoError(null);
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
    setFormDocStatus(project.docStatus ?? "IFA");
    setFormLogoDataUrl(project.companyLogoDataUrl ?? null);
    setLogoError(null);
    setFormNotes(project.notes);
    setFormError(null);
    setProjectModalOpen(true);
  };

  const handleLogoFileChange = async (file: File | undefined) => {
    if (!file) return;
    setLogoError(null);
    const res = await processCompanyLogoFile(file);
    if (res.ok) {
      setFormLogoDataUrl(res.dataUrl);
    } else {
      setLogoError(
        res.error === "too-large"
          ? isRtl
            ? "حجم تصویر لوگو نباید بیشتر از 5 MB باشد."
            : "Logo image must be 5 MB or smaller."
          : res.error === "invalid-type"
            ? isRtl
              ? "فقط فرمت‌های PNG، JPEG یا WebP مجاز هستند."
              : "Only PNG, JPEG, or WebP images are supported."
            : isRtl
              ? "خطا در پردازش تصویر لوگو."
              : "Could not process logo image.",
      );
    }
  };

  const handleCreateFromTemplate = (templateId: string) => {
    const tpl = INDUSTRIAL_PROJECT_TEMPLATES.find((item) => item.id === templateId);
    if (!tpl) return;
    const existingCodes = new Set(projects.map((p) => p.code));
    const { project: prjInput, sheets } = instantiateTemplate(tpl, existingCodes, locale);
    const created = createProject(prjInput);
    for (const s of sheets) {
      saveCalculation(s.draft, { projectId: created.id, userNote: s.userNote });
    }
    onSelectProject(created.id);
    setTemplatesOpen(false);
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
        docStatus: formDocStatus,
        companyLogoDataUrl: formLogoDataUrl,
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
        docStatus: formDocStatus,
        companyLogoDataUrl: formLogoDataUrl,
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
              <button
                type="button"
                data-testid="wb-templates-btn"
                onClick={() => setTemplatesOpen(true)}
                className="metra-control-border border-border bg-surface hover:border-accent text-ink inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-medium cursor-pointer"
              >
                <LayoutTemplate className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span>{isRtl ? "ایجاد از قالب صنعتی (۴ قالب)" : "Create from Template (4)"}</span>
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
              <button
                type="button"
                data-testid="wb-templates-btn"
                onClick={() => setTemplatesOpen(true)}
                className="metra-control-border border-border bg-surface hover:border-accent text-ink-muted hover:text-ink inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1.5 text-[11px] font-medium cursor-pointer"
              >
                <LayoutTemplate className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span>{isRtl ? "ایجاد از قالب صنعتی (۴ قالب)" : "Create from Template (4)"}</span>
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
            subtitle={
              <span
                data-testid="wb-project-subtitle"
                className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5"
              >
                <span>{t(DISCIPLINE_LABELS[activeProject.discipline])}</span>
                <span aria-hidden="true" className="text-ink-subtle">
                  ·
                </span>
                <TechValue>{activeProject.revision}</TechValue>
                <span aria-hidden="true" className="text-ink-subtle">
                  ·
                </span>
                <TechValue>{activeProject.docStatus ?? "IFA"}</TechValue>
                {activeProject.client ? (
                  <>
                    <span aria-hidden="true" className="text-ink-subtle">
                      ·
                    </span>
                    <span>{renderBidiProse(activeProject.client, isRtl)}</span>
                  </>
                ) : null}
              </span>
            }
            headerAction={
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  data-testid="wb-active-doc-status"
                  className="metra-border rounded bg-accent-soft border-accent/50 px-2 py-0.5 text-[10px] font-bold text-accent"
                >
                  <TechValue>{activeProject.docStatus ?? "IFA"}</TechValue>
                </span>
                <button
                  type="button"
                  data-testid="wb-add-revision-btn"
                  onClick={() => {
                    setRevCode(
                      activeProject.revision === "Rev. 0"
                        ? "Rev. A"
                        : `Rev. ${indexToRevLetters(activeProject.revisionHistory?.length ?? 0)}`,
                    );
                    setRevStatus(activeProject.docStatus ?? "IFR");
                    setRevDesc("");
                    setRevBy(activeProject.engineer || "");
                    setRevModalOpen(true);
                  }}
                  className="metra-control-border border-border bg-surface-recessed hover:border-accent text-ink inline-flex items-center gap-1 rounded-[var(--radius-control)] px-2 py-1 text-[11px] cursor-pointer"
                >
                  <Plus className="h-3 w-3 text-accent" aria-hidden="true" />
                  <span>{isRtl ? "ثبت ویرایش" : "Add Rev"}</span>
                </button>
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
            {/* Compact Revision Control & Logo Strip */}
            {(activeProject.companyLogoDataUrl ||
              (activeProject.revisionHistory?.length ?? 0) > 0) && (
              <div className="mb-3 flex flex-col gap-2 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-2.5">
                {activeProject.companyLogoDataUrl && (
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <img
                        src={activeProject.companyLogoDataUrl}
                        alt={isRtl ? "لوگوی پروژه" : "Project company logo"}
                        className="h-8 max-w-[120px] rounded bg-white object-contain p-0.5 metra-border border-border"
                      />
                      <span className="text-[11px] text-ink-muted">
                        {isRtl
                          ? "لوگوی سفارشی بلوک عنوان ISO 7200"
                          : "Custom ISO 7200 title-block logo"}
                      </span>
                    </div>
                    <button
                      type="button"
                      data-testid="wb-logo-remove-inline"
                      onClick={() => updateProject(activeProject.id, { companyLogoDataUrl: null })}
                      className="text-[10px] font-medium text-status-danger hover:underline cursor-pointer"
                    >
                      {isRtl ? "حذف لوگو" : "Remove Logo"}
                    </button>
                  </div>
                )}
                {(activeProject.revisionHistory?.length ?? 0) > 0 && (
                  <div className="overflow-x-auto metra-scrollbar">
                    <table className="w-full text-[10px] border-collapse">
                      <thead>
                        <tr className="border-b border-border text-ink-subtle">
                          <th className="py-1 pe-2 text-start">{isRtl ? "ویرایش" : "Rev"}</th>
                          <th className="py-1 pe-2 text-start">{isRtl ? "تاریخ" : "Date"}</th>
                          <th className="py-1 pe-2 text-start">{isRtl ? "وضعیت" : "Status"}</th>
                          <th className="py-1 pe-2 text-start">{isRtl ? "شرح" : "Description"}</th>
                          <th className="py-1 pe-2 text-start">{isRtl ? "توسط" : "By"}</th>
                          <th className="py-1 text-end" />
                        </tr>
                      </thead>
                      <tbody>
                        {(activeProject.revisionHistory ?? []).map((rev) => (
                          <tr key={rev.id} className="border-b border-border/40 last:border-b-0">
                            <td className="py-1 pe-2 font-semibold text-accent">
                              <TechValue>{rev.rev}</TechValue>
                            </td>
                            <td className="py-1 pe-2 text-ink-muted">
                              <TechValue>{rev.date}</TechValue>
                            </td>
                            <td className="py-1 pe-2">
                              <TechValue>{rev.status}</TechValue>
                            </td>
                            <td className="py-1 pe-2 text-ink">
                              {renderBidiProse(rev.description || "—", isRtl)}
                            </td>
                            <td className="py-1 pe-2 text-ink-muted">
                              {rev.by ? renderBidiProse(rev.by, isRtl) : "—"}
                            </td>
                            <td className="py-1 text-end">
                              <button
                                type="button"
                                aria-label={isRtl ? "حذف ویرایش" : "Delete revision"}
                                onClick={() => deleteRevisionEntry(activeProject.id, rev.id)}
                                className="text-status-danger cursor-pointer"
                              >
                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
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
                {projectSheets.map((sheet, idx) => {
                  const mod = getModuleById(sheet.moduleId);
                  return (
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
                            <span
                              data-testid="wb-sheet-module-badge"
                              className="inline-flex items-center gap-1 rounded bg-surface px-1.5 py-0.5 text-[10px] font-medium text-ink-muted metra-border border-border"
                            >
                              {mod ? (
                                <>
                                  <TechValue className="text-[10px] font-semibold text-accent">
                                    {mod.code}
                                  </TechValue>
                                  <span aria-hidden="true" className="text-ink-subtle">
                                    ·
                                  </span>
                                  <span>{renderBidiProse(t(mod.title), isRtl)}</span>
                                </>
                              ) : (
                                <TechValue className="text-[10px] text-accent">
                                  {sheet.moduleId}
                                </TechValue>
                              )}
                            </span>
                            {sheet.frozen ? (
                              <span className="inline-flex items-center gap-1 rounded bg-surface px-1.5 py-0.5 text-[10px] font-semibold text-status-warn metra-border border-status-warn/60">
                                <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                                <span>{isRtl ? "قفل‌شده" : "Frozen"}</span>
                              </span>
                            ) : null}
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
                        <div className="flex flex-wrap items-center gap-1">
                          <button
                            type="button"
                            data-testid={`wb-sheet-freeze-${idx}`}
                            onClick={() => toggleSheetFrozen(sheet.id)}
                            aria-label={
                              sheet.frozen
                                ? isRtl
                                  ? "باز کردن قفل برگه"
                                  : "Unlock sheet"
                                : isRtl
                                  ? "قفل برگه تأییدشده"
                                  : "Freeze sheet"
                            }
                            title={
                              sheet.frozen
                                ? isRtl
                                  ? "باز کردن قفل برگه"
                                  : "Unlock sheet"
                                : isRtl
                                  ? "قفل برگه تأییدشده"
                                  : "Freeze sheet"
                            }
                            className={`metra-control-border p-1 rounded cursor-pointer ${
                              sheet.frozen
                                ? "border-status-warn bg-surface text-status-warn"
                                : "border-border bg-surface text-ink-muted hover:text-ink"
                            }`}
                          >
                            {sheet.frozen ? (
                              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </button>
                          <button
                            type="button"
                            data-testid={`wb-sheet-share-${idx}`}
                            onClick={() => setShareTarget(sheet)}
                            aria-label={isRtl ? "اشتراک‌گذاری QR" : "Share / QR"}
                            title={isRtl ? "اشتراک‌گذاری آفلاین / QR" : "Offline Share / QR"}
                            className="metra-control-border border-border bg-surface p-1 text-accent hover:border-accent rounded cursor-pointer"
                          >
                            <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            data-testid={`wb-sheet-move-up-${idx}`}
                            disabled={
                              idx === 0 ||
                              Boolean(sheet.frozen) ||
                              Boolean(projectSheets[idx - 1]?.frozen)
                            }
                            onClick={() => reorderCalculation(activeProject.id, sheet.id, "up")}
                            aria-label={isRtl ? "انتقال به بالا" : "Move up"}
                            className="metra-control-border border-border bg-surface p-1 text-ink-muted hover:text-ink disabled:opacity-30 rounded cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            data-testid={`wb-sheet-move-down-${idx}`}
                            disabled={
                              idx === projectSheets.length - 1 ||
                              Boolean(sheet.frozen) ||
                              Boolean(projectSheets[idx + 1]?.frozen)
                            }
                            onClick={() => reorderCalculation(activeProject.id, sheet.id, "down")}
                            aria-label={isRtl ? "انتقال به پایین" : "Move down"}
                            className="metra-control-border border-border bg-surface p-1 text-ink-muted hover:text-ink disabled:opacity-30 rounded cursor-pointer disabled:cursor-not-allowed"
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
                            data-testid={`wb-sheet-delete-${idx}`}
                            disabled={Boolean(sheet.frozen)}
                            onClick={() => deleteCalculation(sheet.id)}
                            aria-label={isRtl ? "حذف محاسبه" : "Delete calculation"}
                            className="metra-control-border border-border bg-surface p-1 text-status-danger rounded cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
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
                                      className={
                                        out.highlight ? "font-bold text-accent" : "text-ink"
                                      }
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
                        disabled={Boolean(sheet.frozen)}
                        value={sheet.userNote}
                        onChange={(e) => updateCalculationNote(sheet.id, e.target.value)}
                        placeholder={t(WORKBENCH_COPY.projects.notePlaceholder)}
                        className="mt-2 w-full metra-control-border border-border bg-surface rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs text-ink outline-none focus:border-accent disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>
                  );
                })}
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
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
              <span>{isRtl ? "وضعیت مدرک (ISO 7200)" : "Document Status"}</span>
              <select
                data-testid="wb-doc-status-select"
                value={formDocStatus}
                onChange={(e) => setFormDocStatus(e.target.value as ProjectDocStatus)}
                className="metra-control-border border-border bg-surface-recessed rounded px-2.5 py-1.5 text-xs text-ink"
              >
                {PROJECT_DOC_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="flex flex-col gap-1.5 text-xs text-ink-muted">
            <span>
              {renderBidiProse(
                isRtl
                  ? "لوگوی شرکت / کارفرما (PNG / JPEG / WebP ≤ 5 MB)"
                  : "Company / Client Logo (PNG/JPEG/WebP ≤ 5 MB)",
                isRtl,
              )}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <label className="metra-control-border border-border bg-surface-recessed hover:border-accent text-ink inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs cursor-pointer">
                <ImagePlus className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span>{isRtl ? "انتخاب تصویر لوگو" : "Upload Logo"}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  data-testid="wb-logo-input"
                  className="sr-only"
                  onChange={(e) => {
                    void handleLogoFileChange(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </label>
              {formLogoDataUrl ? (
                <>
                  <img
                    src={formLogoDataUrl}
                    alt={isRtl ? "پیش‌نمایش لوگو" : "Logo preview"}
                    className="h-8 max-w-[120px] rounded bg-white object-contain p-0.5 metra-border border-border"
                  />
                  <button
                    type="button"
                    data-testid="wb-logo-remove"
                    onClick={() => {
                      setFormLogoDataUrl(null);
                      if (editingId) updateProject(editingId, { companyLogoDataUrl: null });
                    }}
                    className="text-[11px] font-medium text-status-danger hover:underline cursor-pointer"
                  >
                    {isRtl ? "حذف لوگو" : "Remove Logo"}
                  </button>
                </>
              ) : null}
            </div>
            {logoError ? (
              <p role="alert" className="text-[11px] text-status-danger">
                {renderBidiProse(logoError, isRtl)}
              </p>
            ) : null}
          </div>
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

      {/* Industrial Project Templates Modal */}
      <AppModal
        open={templatesOpen}
        onClose={() => setTemplatesOpen(false)}
        title={isRtl ? "ایجاد پروژه از قالب صنعتی" : "Create Project from Industrial Template"}
        subtitle={
          isRtl
            ? "۴ قالب مهندسی آماده با مراجع استاندارد تاییدشده"
            : "4 ready-to-use multi-sheet packages backed by verified standards"
        }
        maxWidthClass="max-w-2xl"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {INDUSTRIAL_PROJECT_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              data-testid={`wb-template-${tpl.id}`}
              onClick={() => handleCreateFromTemplate(tpl.id)}
              className="metra-transition metra-control-border border-border hover:border-accent bg-surface-recessed rounded-[var(--radius-card)] p-3 text-start flex flex-col gap-1.5 cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <TechValue className="text-[11px] font-bold text-accent">{tpl.badge}</TechValue>
                <span className="rounded bg-surface px-1.5 py-0.5 text-[10px] text-ink-muted metra-border border-border tabular-nums">
                  {isRtl
                    ? `${toPersianDigits(String(tpl.sheets.length))} برگه`
                    : `${tpl.sheets.length} sheets`}
                </span>
              </div>
              <div className="text-xs font-semibold text-ink">
                {renderBidiProse(t(tpl.name), isRtl)}
              </div>
              <p className="text-[11px] leading-snug text-ink-muted">
                {renderBidiProse(t(tpl.summary), isRtl)}
              </p>
            </button>
          ))}
        </div>
      </AppModal>

      {/* Add Revision Entry Modal */}
      <AppModal
        open={revModalOpen && activeProject !== null}
        onClose={() => setRevModalOpen(false)}
        title={isRtl ? "ثبت ویرایش جدید (ISO 7200)" : "Add Document Revision (ISO 7200)"}
        maxWidthClass="max-w-md"
        footer={
          <button
            type="button"
            data-testid="wb-save-revision-confirm"
            disabled={!revCode.trim()}
            onClick={() => {
              if (!activeProject || !revCode.trim()) return;
              addRevisionEntry(activeProject.id, {
                rev: revCode,
                status: revStatus,
                description:
                  revDesc || (revStatus === "IFC" ? "Issued for Construction" : "Updated revision"),
                by: revBy || activeProject.engineer || "METRA Engineer",
              });
              setRevModalOpen(false);
            }}
            className="metra-control-border border-accent bg-accent text-accent-fg rounded px-3 py-1.5 text-xs font-semibold disabled:opacity-45 cursor-pointer"
          >
            {isRtl ? "ثبت ویرایش" : "Save Revision"}
          </button>
        }
      >
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-xs text-ink-muted">
              <span>{isRtl ? "شماره ویرایش *" : "Revision *"}</span>
              <input
                type="text"
                data-testid="wb-rev-code-input"
                dir="ltr"
                value={revCode}
                onChange={(e) => setRevCode(e.target.value)}
                className="metra-control-border border-border bg-surface-recessed rounded px-2.5 py-1.5 text-xs text-ink font-mono"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-ink-muted">
              <span>{isRtl ? "وضعیت" : "Status"}</span>
              <select
                data-testid="wb-rev-status-select"
                value={revStatus}
                onChange={(e) => setRevStatus(e.target.value as ProjectDocStatus)}
                className="metra-control-border border-border bg-surface-recessed rounded px-2.5 py-1.5 text-xs text-ink"
              >
                {PROJECT_DOC_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="flex flex-col gap-1 text-xs text-ink-muted">
            <span>{isRtl ? "شرح تغییرات" : "Revision Description"}</span>
            <input
              type="text"
              data-testid="wb-rev-desc-input"
              value={revDesc}
              onChange={(e) => setRevDesc(e.target.value)}
              placeholder={isRtl ? "مثلاً: بررسی نهایی کارفرما" : "e.g. Issued for construction"}
              className="metra-control-border border-border bg-surface-recessed rounded px-2.5 py-1.5 text-xs text-ink"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-ink-muted">
            <span>{isRtl ? "تهیه‌کننده" : "Prepared By"}</span>
            <input
              type="text"
              value={revBy}
              onChange={(e) => setRevBy(e.target.value)}
              className="metra-control-border border-border bg-surface-recessed rounded px-2.5 py-1.5 text-xs text-ink"
            />
          </label>
        </div>
      </AppModal>

      {/* Offline QR Share Modal */}
      <ShareSheetModal sheet={shareTarget} onClose={() => setShareTarget(null)} />
    </div>
  );
}
