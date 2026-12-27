import { useI18n } from "@core/i18n/useI18n";
import { navigateToRoute } from "@core/router/useHashRoute";
import { MicroLedStatus, renderBidiProse, SegmentedControl, TechValue } from "@core/ui";
import { useWorkbench } from "@core/workbench";
import { hasPersianOrArabic, toPersianDigits } from "@metra/engineering-core";
import {
  ArrowUpRight,
  Camera,
  ChevronDown,
  ChevronUp,
  FolderPlus,
  ScanLine,
  X,
} from "lucide-react";
import { type ChangeEvent, useMemo, useState } from "react";
import type { AiVisionMode } from "./config";
import { AI_COPY } from "./copy";
import {
  formatLocalizedAiError,
  type LocalizedAiError,
  scanEquipmentNameplate,
} from "./gapgptClient";
import {
  buildNameplateHandoffTargets,
  buildNameplateSnapshotDraft,
  type CompressedImageResult,
  compressImageFileToJpegDataUrl,
  EQUIPMENT_LABELS,
  NAMEPLATE_EQUIPMENT_TYPES,
  type NameplateEquipmentType,
  type NameplateExtraction,
  validateNameplateImageFile,
} from "./nameplate";
import type { AiStoredSettings } from "./storage";

export interface NameplateScannerTabProps {
  readonly settings: AiStoredSettings;
  readonly apiKey: string;
  readonly online: boolean;
  readonly onUpdateSettings: (patch: Partial<AiStoredSettings>) => void;
  readonly onCloseDrawer: () => void;
  readonly onOpenSettings: () => void;
}

type EditableSpecKey = keyof Pick<
  NameplateExtraction,
  | "tagNo"
  | "manufacturer"
  | "model"
  | "serialNo"
  | "powerKw"
  | "voltageV"
  | "currentA"
  | "frequencyHz"
  | "powerFactor"
  | "rpm"
  | "ipRating"
  | "atexMarking"
  | "flowM3h"
  | "headM"
  | "pressureBar"
  | "temperatureC"
  | "nps"
  | "pressureClass"
  | "materialGrade"
>;

interface EditableFieldDef {
  readonly key: EditableSpecKey;
  readonly fa: string;
  readonly en: string;
  readonly unit?: string;
}

const EDITABLE_SPEC_FIELDS: readonly EditableFieldDef[] = [
  { key: "tagNo", fa: "تگ تجهیز", en: "Tag No." },
  { key: "manufacturer", fa: "سازنده", en: "Manufacturer" },
  { key: "model", fa: "مدل", en: "Model" },
  { key: "serialNo", fa: "شماره سریال", en: "Serial No." },
  { key: "powerKw", fa: "توان", en: "Power", unit: "kW" },
  { key: "voltageV", fa: "ولتاژ", en: "Voltage", unit: "V" },
  { key: "currentA", fa: "جریان", en: "Current", unit: "A" },
  { key: "frequencyHz", fa: "فرکانس", en: "Frequency", unit: "Hz" },
  { key: "powerFactor", fa: "ضریب قدرت", en: "Power Factor" },
  { key: "rpm", fa: "دور نامی", en: "Speed", unit: "RPM" },
  { key: "ipRating", fa: "درجه حفاظت IP", en: "IP Rating" },
  { key: "atexMarking", fa: "نشانه‌گذاری ATEX", en: "ATEX Marking" },
  { key: "flowM3h", fa: "دبی", en: "Flow", unit: "m³/h" },
  { key: "headM", fa: "هد", en: "Head", unit: "m" },
  { key: "pressureBar", fa: "فشار", en: "Pressure", unit: "bar" },
  { key: "temperatureC", fa: "دما", en: "Temperature", unit: "°C" },
  { key: "nps", fa: "سایز NPS", en: "NPS" },
  { key: "pressureClass", fa: "کلاس فشار", en: "Pressure Class" },
  { key: "materialGrade", fa: "گرید متریال", en: "Material Grade" },
];

export function NameplateScannerTab({
  settings,
  apiKey,
  online,
  onUpdateSettings,
  onCloseDrawer,
  onOpenSettings,
}: NameplateScannerTabProps) {
  const { t, locale, isRtl } = useI18n();
  const { saveCalculation } = useWorkbench();

  const [image, setImage] = useState<CompressedImageResult | null>(null);
  const [scanning, setScanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<LocalizedAiError | null>(null);
  const [extraction, setExtraction] = useState<NameplateExtraction | null>(null);
  const [populatedKeys, setPopulatedKeys] = useState<ReadonlySet<EditableSpecKey>>(() => new Set());
  const [showEmptyFields, setShowEmptyFields] = useState(false);
  const [scanMeta, setScanMeta] = useState<{
    readonly model: string;
    readonly latencyMs: number;
    readonly usedFallback: boolean;
  } | null>(null);
  const [savedProjectId, setSavedProjectId] = useState<string | null>(null);
  const [saveStorageWarning, setSaveStorageWarning] = useState<string | null>(null);

  const handoffTargets = useMemo(
    () => (extraction ? buildNameplateHandoffTargets(extraction) : []),
    [extraction],
  );

  const { primaryFields, emptyFields } = useMemo(() => {
    const primary: EditableFieldDef[] = [];
    const empty: EditableFieldDef[] = [];
    for (const field of EDITABLE_SPEC_FIELDS) {
      if (populatedKeys.has(field.key) || (extraction?.[field.key]?.trim().length ?? 0) > 0) {
        primary.push(field);
      } else {
        empty.push(field);
      }
    }
    return { primaryFields: primary, emptyFields: empty };
  }, [extraction, populatedKeys]);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setErrorMsg(null);
    setSavedProjectId(null);
    setSaveStorageWarning(null);
    const check = validateNameplateImageFile(file);
    if (!check.ok) {
      setErrorMsg({
        message:
          check.reason === "file-too-large"
            ? isRtl
              ? "حجم تصویر بیش از حد مجاز (20 MB) است."
              : "Image file exceeds the 20 MB limit."
            : isRtl
              ? "فرمت فایل نامعتبر است؛ فقط فایل تصویر مجاز است."
              : "Invalid file type; please select an image file.",
      });
      return;
    }
    try {
      const compressed = await compressImageFileToJpegDataUrl(file, 1600, 0.85);
      setImage(compressed);
    } catch {
      setErrorMsg({
        message: isRtl
          ? "پردازش یا رمزگشایی فایل تصویر ناموفق بود."
          : "Could not decode or process the selected image file.",
      });
    }
  };

  const handleScan = async () => {
    if (!image) return;
    setScanning(true);
    setErrorMsg(null);
    setSavedProjectId(null);
    setSaveStorageWarning(null);
    try {
      const res = await scanEquipmentNameplate({
        imageDataUrl: image.dataUrl,
        heavyOcr: settings.visionMode === "heavy",
        locale,
        settings,
        apiKey,
      });
      const nextPopulated = new Set<EditableSpecKey>();
      for (const field of EDITABLE_SPEC_FIELDS) {
        const val = res.extraction[field.key];
        if (val && val.trim().length > 0) {
          nextPopulated.add(field.key);
        }
      }
      setPopulatedKeys(nextPopulated);
      setShowEmptyFields(nextPopulated.size === 0);
      setExtraction(res.extraction);
      setScanMeta({
        model: res.model,
        latencyMs: res.latencyMs,
        usedFallback: res.usedEndpointFallback || res.usedModelFallback,
      });
    } catch (err) {
      setErrorMsg(formatLocalizedAiError(err, locale, "vision"));
    } finally {
      setScanning(false);
    }
  };

  const handleSaveToProject = async () => {
    if (!extraction) return;
    const draft = buildNameplateSnapshotDraft(extraction);
    const { project, persistPromise } = saveCalculation(draft, {
      userNote: (extraction.notes ?? "").trim(),
    });
    setSaveStorageWarning(null);
    setSavedProjectId(project.id);
    const res = await persistPromise;
    if (!res.ok) {
      setSaveStorageWarning(res.error);
    }
  };

  const canScan = online && apiKey.trim().length > 0 && image !== null && !scanning;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <SegmentedControl<AiVisionMode>
          ariaLabel={isRtl ? "حالت مدل بینایی" : "Vision model mode"}
          dataTestId="nameplate-vision-mode"
          size="sm"
          gridClassName="grid-cols-2"
          value={settings.visionMode}
          onChange={(mode) => onUpdateSettings({ visionMode: mode })}
          options={[
            { value: "routine", label: t(AI_COPY.nameplate.visionFast) },
            { value: "heavy", label: t(AI_COPY.nameplate.visionHeavy) },
          ]}
        />

        <label className="metra-transition metra-control-border border-dashed border-border hover:border-accent bg-surface rounded-[var(--radius-card)] p-4 flex flex-col items-center gap-2 text-center cursor-pointer">
          <Camera className="h-6 w-6 text-accent" aria-hidden="true" />
          <span className="text-xs font-semibold text-ink">
            {renderBidiProse(t(AI_COPY.nameplate.uploadLabel), isRtl)}
          </span>
          <span className="text-[11px] text-ink-muted">
            {renderBidiProse(t(AI_COPY.nameplate.uploadHint), isRtl)}
          </span>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            data-testid="nameplate-file-input"
            onChange={(e) => {
              void handleFileChange(e);
            }}
            className="sr-only"
          />
        </label>

        {image ? (
          <div className="metra-border border-border bg-surface rounded-[var(--radius-control)] p-2.5 flex flex-col gap-2">
            <img
              src={image.dataUrl}
              alt={isRtl ? "پیش‌نمایش پلاک تجهیز" : "Nameplate preview"}
              className="max-h-48 w-full rounded object-contain bg-surface-recessed"
            />
            <div className="flex items-center justify-between gap-2 text-[11px] text-ink-muted">
              <TechValue>{`${image.width}×${image.height} px`}</TechValue>
              <TechValue>{`~${Math.max(1, Math.round(image.approxBytes / 1024))} KB JPEG`}</TechValue>
            </div>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="nameplate-scan-btn"
            disabled={!canScan}
            onClick={() => {
              void handleScan();
            }}
            className="metra-transition metra-control-border border-accent bg-accent text-accent-fg disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3.5 py-2 text-xs font-semibold cursor-pointer"
          >
            <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{scanning ? t(AI_COPY.nameplate.scanning) : t(AI_COPY.nameplate.scanBtn)}</span>
          </button>
          {!apiKey.trim() && online ? (
            <button
              type="button"
              onClick={onOpenSettings}
              className="metra-control-border border-border bg-surface text-accent hover:border-accent rounded-[var(--radius-control)] px-2.5 py-2 text-xs font-medium cursor-pointer"
            >
              {renderBidiProse(t(AI_COPY.chat.openSettingsBtn), isRtl)}
            </button>
          ) : null}
        </div>
      </div>

      {errorMsg ? (
        <div
          role="alert"
          data-testid="nameplate-error"
          className="metra-border border-status-danger bg-surface-recessed rounded-[var(--radius-control)] px-3 py-2 text-xs text-status-danger flex items-start justify-between gap-2"
        >
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span>{renderBidiProse(errorMsg.message, isRtl)}</span>
            {errorMsg.techDetail ? (
              <TechValue className="rounded metra-border border-status-danger/40 bg-surface px-1.5 py-0.5 text-[10px]">
                {errorMsg.techDetail}
              </TechValue>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            aria-label={isRtl ? "بستن خطا" : "Dismiss error"}
            className="shrink-0 rounded p-0.5 hover:bg-surface text-status-danger cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {extraction ? (
        <section
          data-testid="nameplate-result-card"
          className="metra-border border-border bg-surface rounded-[var(--radius-card)] p-3.5 flex flex-col gap-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-ink">
              {renderBidiProse(t(AI_COPY.nameplate.resultTitle), isRtl)}
            </h3>
            {scanMeta ? (
              <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-ink-muted">
                <TechValue className="text-accent">{scanMeta.model}</TechValue>
                <TechValue>{`${scanMeta.latencyMs} ms`}</TechValue>
                {scanMeta.usedFallback ? (
                  <span className="rounded metra-border border-status-warn px-1 text-status-warn">
                    {t(AI_COPY.chat.fallbackBadge)}
                  </span>
                ) : null}
              </div>
            ) : null}
          </div>

          <label className="flex flex-col gap-1 text-[11px] text-ink-muted">
            <span>{isRtl ? "نوع تجهیز" : "Equipment Type"}</span>
            <select
              value={extraction.equipmentType}
              onChange={(e) =>
                setExtraction({
                  ...extraction,
                  equipmentType: e.target.value as NameplateEquipmentType,
                })
              }
              className="metra-control-border border-border bg-surface-recessed rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs text-ink outline-none focus:border-accent"
            >
              {NAMEPLATE_EQUIPMENT_TYPES.map((eq) => (
                <option key={eq} value={eq}>
                  {t(EQUIPMENT_LABELS[eq])}
                </option>
              ))}
            </select>
          </label>

          {primaryFields.length > 0 ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {primaryFields.map((field) => {
                const val = extraction[field.key] ?? "";
                return (
                  <label key={field.key} className="flex flex-col gap-1 text-[11px] text-ink-muted">
                    <span className="inline-flex items-center justify-between gap-1">
                      <span>{renderBidiProse(isRtl ? field.fa : field.en, isRtl)}</span>
                      {field.unit ? (
                        <TechValue className="text-[10px]">{field.unit}</TechValue>
                      ) : null}
                    </span>
                    <input
                      type="text"
                      dir={hasPersianOrArabic(val) ? "rtl" : "ltr"}
                      data-testid={`nameplate-field-${field.key}`}
                      value={val}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setExtraction({
                          ...extraction,
                          [field.key]: raw.length > 0 ? raw : null,
                        });
                      }}
                      onBlur={(e) => {
                        const trimmed = e.target.value.trim();
                        setExtraction((prev) =>
                          prev ? { ...prev, [field.key]: trimmed || null } : prev,
                        );
                      }}
                      className={`metra-control-border border-border focus:border-accent bg-surface-recessed rounded-[var(--radius-control)] px-2 py-1 text-xs text-ink outline-none ${
                        hasPersianOrArabic(val) ? "" : "font-mono"
                      }`.trim()}
                    />
                  </label>
                );
              })}
            </div>
          ) : null}

          {handoffTargets.length > 0 ? (
            <div className="metra-border-t border-border pt-3 flex flex-col gap-2">
              <span className="text-[11px] font-semibold text-ink-muted">
                {renderBidiProse(t(AI_COPY.nameplate.handoffTitle), isRtl)}
              </span>
              <div className="flex flex-wrap gap-2">
                {handoffTargets.map((target) => (
                  <button
                    key={target.id}
                    type="button"
                    data-testid={`nameplate-handoff-${target.id}`}
                    onClick={() => {
                      navigateToRoute(target.route);
                      onCloseDrawer();
                    }}
                    className="metra-transition metra-control-border border-accent bg-accent-soft hover:bg-accent hover:text-accent-fg text-ink inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs font-medium cursor-pointer"
                  >
                    <TechValue className="text-[10px] font-bold text-accent">
                      {target.moduleCode}
                    </TechValue>
                    <span>{renderBidiProse(t(target.label), isRtl)}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="metra-border-t border-border pt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="nameplate-save-project-btn"
              onClick={() => {
                void handleSaveToProject();
              }}
              className="metra-transition metra-control-border border-border-strong bg-surface-recessed hover:border-accent text-ink inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <FolderPlus className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span>{renderBidiProse(t(AI_COPY.nameplate.saveProjectBtn), isRtl)}</span>
            </button>
            {savedProjectId ? (
              <button
                type="button"
                onClick={() => {
                  navigateToRoute(`/workbench?tab=projects&project=${savedProjectId}`);
                  onCloseDrawer();
                }}
                className="text-xs font-medium text-accent hover:underline cursor-pointer"
              >
                {t(AI_COPY.nameplate.openWorkbench)}
              </button>
            ) : null}
          </div>

          {savedProjectId ? (
            <div data-testid="nameplate-saved-status">
              <MicroLedStatus
                status={saveStorageWarning ? "warning" : "nominal"}
                label={
                  saveStorageWarning
                    ? isRtl
                      ? `فقط در حافظه موقت ذخیره شد (IndexedDB در دسترس نیست: ${saveStorageWarning})`
                      : `Saved in memory only (IndexedDB unavailable: ${saveStorageWarning})`
                    : t(AI_COPY.nameplate.savedMsg)
                }
              />
            </div>
          ) : null}

          <label className="flex flex-col gap-1 text-[11px] text-ink-muted">
            <span>
              {isRtl ? "یادداشت پلاک و تبدیل‌های استاندارد" : "Notes & Standard Conversions"}
            </span>
            <textarea
              rows={2}
              value={extraction.notes ?? ""}
              onChange={(e) =>
                setExtraction({
                  ...extraction,
                  notes: e.target.value || null,
                })
              }
              className="metra-control-border border-border focus:border-accent bg-surface-recessed rounded-[var(--radius-control)] px-2 py-1.5 text-xs text-ink outline-none"
            />
          </label>

          {emptyFields.length > 0 ? (
            <div className="metra-border-t border-border pt-2.5 flex flex-col gap-2">
              <button
                type="button"
                data-testid="nameplate-toggle-empty-fields"
                aria-expanded={showEmptyFields}
                onClick={() => setShowEmptyFields((prev) => !prev)}
                className="metra-transition metra-control-border border-border bg-surface-recessed hover:border-accent text-ink-muted hover:text-ink inline-flex items-center justify-between gap-2 rounded-[var(--radius-control)] px-2.5 py-1.5 text-[11px] font-medium cursor-pointer"
              >
                <span>
                  {isRtl
                    ? showEmptyFields
                      ? `مخفی کردن فیلدهای خالی (${toPersianDigits(String(emptyFields.length))})`
                      : `+ نمایش فیلدهای خالی (${toPersianDigits(String(emptyFields.length))})`
                    : showEmptyFields
                      ? `Hide empty fields (${emptyFields.length})`
                      : `+ Show empty fields (${emptyFields.length})`}
                </span>
                {showEmptyFields ? (
                  <ChevronUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
              </button>
              {showEmptyFields ? (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {emptyFields.map((field) => {
                    const val = extraction[field.key] ?? "";
                    return (
                      <label
                        key={field.key}
                        className="flex flex-col gap-1 text-[11px] text-ink-muted"
                      >
                        <span className="inline-flex items-center justify-between gap-1">
                          <span>{renderBidiProse(isRtl ? field.fa : field.en, isRtl)}</span>
                          {field.unit ? (
                            <TechValue className="text-[10px]">{field.unit}</TechValue>
                          ) : null}
                        </span>
                        <input
                          type="text"
                          dir={hasPersianOrArabic(val) ? "rtl" : "ltr"}
                          data-testid={`nameplate-field-${field.key}`}
                          value={val}
                          onChange={(e) => {
                            const raw = e.target.value;
                            if (raw.length > 0) {
                              setPopulatedKeys((prev) => new Set(prev).add(field.key));
                            }
                            setExtraction({
                              ...extraction,
                              [field.key]: raw.length > 0 ? raw : null,
                            });
                          }}
                          onBlur={(e) => {
                            const trimmed = e.target.value.trim();
                            setExtraction((prev) =>
                              prev ? { ...prev, [field.key]: trimmed || null } : prev,
                            );
                          }}
                          className={`metra-control-border border-border focus:border-accent bg-surface-recessed rounded-[var(--radius-control)] px-2 py-1 text-xs text-ink outline-none ${
                            hasPersianOrArabic(val) ? "" : "font-mono"
                          }`.trim()}
                        />
                      </label>
                    );
                  })}
                </div>
              ) : null}
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
