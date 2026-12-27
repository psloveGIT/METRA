import { useI18n } from "@core/i18n/useI18n";
import { navigateToRoute } from "@core/router/useHashRoute";
import { AppModal, renderBidiProse } from "@core/ui";
import { hasPersianOrArabic } from "@metra/engineering-core";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  FolderPlus,
  Plus,
} from "lucide-react";
import { useState } from "react";
import { type CalculationSnapshotDraft, useWorkbench } from "./WorkbenchProvider";

export interface SaveToProjectButtonProps {
  readonly buildPayload: () => CalculationSnapshotDraft | null;
  readonly disabled?: boolean;
  readonly compact?: boolean;
  readonly dataTestId?: string;
}

export function SaveToProjectButton({
  buildPayload,
  disabled = false,
  compact = true,
  dataTestId,
}: SaveToProjectButtonProps) {
  const { isRtl } = useI18n();
  const { projects, activeProjectId, createProject, saveCalculation } = useWorkbench();
  const ForwardArrow = isRtl ? ArrowLeft : ArrowRight;

  const [open, setOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [creatingNew, setCreatingNew] = useState(false);
  const [newCode, setNewCode] = useState("MTR-PRJ-001");
  const [newTitle, setNewTitle] = useState("");
  const [newClient, setNewClient] = useState("");
  const [newEngineer, setNewEngineer] = useState("");
  const [note, setNote] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [savedProjectId, setSavedProjectId] = useState<string | null>(null);
  const [draft, setDraft] = useState<CalculationSnapshotDraft | null>(null);

  const handleOpen = () => {
    const payload = buildPayload();
    if (!payload) return;
    setDraft(payload);
    setSavedProjectId(null);
    setErrorMsg(null);
    setStorageWarning(null);
    setNote("");
    if (projects.length === 0) {
      setCreatingNew(true);
      setNewCode("MTR-PRJ-001");
      setNewTitle(isRtl ? "پروژه محاسبات مهندسی" : "Engineering Calculation Package");
    } else {
      setCreatingNew(false);
      setSelectedProjectId(activeProjectId ?? projects[0]?.id ?? "");
    }
    setOpen(true);
  };

  const handleConfirm = () => {
    if (!draft) return;
    let targetId = selectedProjectId;
    if (creatingNew) {
      if (!newCode.trim() || !newTitle.trim()) {
        setErrorMsg(
          isRtl ? "کد پروژه و عنوان پروژه الزامی هستند." : "Project code and title are required.",
        );
        return;
      }
      const created = createProject({
        code: newCode,
        title: newTitle,
        client: newClient,
        engineer: newEngineer,
      });
      targetId = created.id;
    }
    const { project, persistPromise } = saveCalculation(draft, {
      projectId: targetId || undefined,
      userNote: note,
    });
    setSavedProjectId(project.id);
    setStorageWarning(null);
    setErrorMsg(null);
    void persistPromise.then((res) => {
      if (!res.ok) {
        setStorageWarning(res.error);
      }
    });
  };

  return (
    <>
      <button
        type="button"
        data-testid={dataTestId}
        disabled={disabled}
        aria-disabled={disabled ? "true" : undefined}
        onClick={handleOpen}
        className={`metra-transition metra-control-border border-border bg-surface-recessed hover:border-accent hover:text-accent text-ink disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:border-border disabled:hover:text-ink inline-flex shrink-0 items-center gap-1.5 rounded-[var(--radius-control)] font-medium cursor-pointer whitespace-nowrap ${
          compact ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-xs"
        }`.trim()}
      >
        <FolderPlus className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
        <span>{isRtl ? "ذخیره در پروژه" : "Save to Project"}</span>
      </button>

      <AppModal
        open={open}
        onClose={() => setOpen(false)}
        title={isRtl ? "ذخیره محاسبه در میزکار پروژه" : "Save Calculation to Project"}
        subtitle={draft ? (isRtl ? draft.toolTitle.fa : draft.toolTitle.en) : undefined}
        maxWidthClass="max-w-md"
        footer={
          savedProjectId ? (
            <div className="flex w-full items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="metra-control-border border-border bg-surface text-ink rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-medium cursor-pointer"
              >
                {isRtl ? "بستن" : "Close"}
              </button>
              <button
                type="button"
                data-testid="open-in-workbench-btn"
                onClick={() => {
                  setOpen(false);
                  navigateToRoute(`/workbench?tab=projects&project=${savedProjectId}`);
                }}
                className="metra-control-border border-accent bg-accent text-accent-fg inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <span>{isRtl ? "باز کردن در میزکار" : "Open in Workbench"}</span>
                <ForwardArrow className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="metra-control-border border-border bg-surface text-ink rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-medium cursor-pointer"
              >
                {isRtl ? "انصراف" : "Cancel"}
              </button>
              <button
                type="button"
                data-testid="confirm-save-sheet-btn"
                onClick={handleConfirm}
                className="metra-control-border border-accent bg-accent text-accent-fg rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                {isRtl ? "ذخیره محاسبه" : "Save Snapshot"}
              </button>
            </div>
          )
        }
      >
        {savedProjectId ? (
          <div className="flex flex-col items-center gap-2 py-4 text-center">
            {storageWarning ? (
              <AlertTriangle className="h-8 w-8 text-status-warn" aria-hidden="true" />
            ) : (
              <BookmarkCheck className="h-8 w-8 text-status-ok" aria-hidden="true" />
            )}
            <p className="text-sm font-semibold text-ink">
              {storageWarning
                ? isRtl
                  ? "فقط در حافظه موقت ذخیره شد (IndexedDB در دسترس نیست)."
                  : "Saved in memory only (offline storage unavailable)."
                : isRtl
                  ? "محاسبه با موفقیت در حافظه آفلاین پروژه ذخیره شد."
                  : "Calculation snapshot saved offline to your project."}
            </p>
            <p className="text-xs text-ink-muted">
              {renderBidiProse(
                storageWarning
                  ? isRtl
                    ? `تغییرات با بستن صفحه از بین می‌روند (${storageWarning}).`
                    : `Changes may not persist after reload (${storageWarning}).`
                  : isRtl
                    ? "می‌توانید در میزکار پروژه (MOD-08) خروجی رسمی PDF دوزبانه دریافت کنید."
                    : "Open Project Workbench (MOD-08) anytime to export an ISO 7200 PDF report.",
                isRtl,
              )}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {projects.length > 0 && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-ink-muted">
                  {isRtl ? "پروژه مقصد" : "Target Project"}
                </span>
                <button
                  type="button"
                  data-testid="save-modal-new-project-toggle"
                  onClick={() => {
                    setCreatingNew((prev) => !prev);
                    setErrorMsg(null);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {creatingNew
                      ? isRtl
                        ? "انتخاب از پروژه‌های موجود"
                        : "Use Existing Project"
                      : isRtl
                        ? "پروژه جدید"
                        : "New Project"}
                  </span>
                </button>
              </div>
            )}

            {creatingNew || projects.length === 0 ? (
              <div className="flex flex-col gap-2.5 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-3">
                <label className="flex flex-col gap-1 text-xs font-medium text-ink-muted">
                  <span>{isRtl ? "کد پروژه *" : "Project Code *"}</span>
                  <input
                    type="text"
                    dir={hasPersianOrArabic(newCode) ? "rtl" : "ltr"}
                    data-testid="save-modal-project-code"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    placeholder="MTR-PRJ-001"
                    className={`metra-control-border border-border bg-surface rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs text-ink outline-none focus:border-accent ${
                      hasPersianOrArabic(newCode) ? "" : `font-mono ${isRtl ? "text-right" : ""}`
                    }`.trim()}
                  />
                </label>
                <label className="flex flex-col gap-1 text-xs font-medium text-ink-muted">
                  <span>{isRtl ? "عنوان پروژه *" : "Project Title *"}</span>
                  <input
                    type="text"
                    data-testid="save-modal-project-title"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder={
                      isRtl ? "مثلاً واحد ۲ بویلر نیروگاه" : "e.g. Unit 2 Boiler Feedwater"
                    }
                    className="metra-control-border border-border bg-surface rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs text-ink outline-none focus:border-accent"
                  />
                </label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <label className="flex flex-col gap-1 text-xs font-medium text-ink-muted">
                    <span>{isRtl ? "کارفرما" : "Client"}</span>
                    <input
                      type="text"
                      value={newClient}
                      onChange={(e) => setNewClient(e.target.value)}
                      className="metra-control-border border-border bg-surface rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs text-ink outline-none focus:border-accent"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-xs font-medium text-ink-muted">
                    <span>{isRtl ? "مهندس طراح" : "Engineer"}</span>
                    <input
                      type="text"
                      value={newEngineer}
                      onChange={(e) => setNewEngineer(e.target.value)}
                      className="metra-control-border border-border bg-surface rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs text-ink outline-none focus:border-accent"
                    />
                  </label>
                </div>
              </div>
            ) : (
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                aria-label={isRtl ? "انتخاب پروژه" : "Select project"}
                className="metra-control-border border-border bg-surface-recessed rounded-[var(--radius-control)] px-3 py-2 text-xs text-ink outline-none focus:border-accent"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {`${p.code} — ${p.title}`}
                  </option>
                ))}
              </select>
            )}

            <label className="flex flex-col gap-1 text-xs font-medium text-ink-muted">
              <span>{isRtl ? "یادداشت مهندسی (اختیاری)" : "Engineer Note (optional)"}</span>
              <textarea
                rows={2}
                data-testid="save-sheet-note-input"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={
                  isRtl ? "توضیح فرضیات، موقعیت تجهیز یا تگ..." : "Design basis, equipment tag..."
                }
                className="metra-control-border border-border bg-surface-recessed rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs text-ink outline-none focus:border-accent"
              />
            </label>

            {errorMsg && (
              <div
                role="alert"
                className="metra-border rounded-[var(--radius-control)] border-status-danger bg-surface-recessed px-2.5 py-1.5 text-xs text-status-danger"
              >
                {errorMsg}
              </div>
            )}
          </div>
        )}
      </AppModal>
    </>
  );
}
