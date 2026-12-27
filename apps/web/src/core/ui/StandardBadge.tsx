import { useI18n } from "@core/i18n/useI18n";
import {
  type AnyStandardReference,
  hasPersianOrArabic,
  isVerifiedStandardRef,
} from "@metra/engineering-core";
import type { StandardGuideEntry } from "@metra/standards-data/standards-guide";
import { BookOpen, ChevronDown, ChevronUp, Clock, ShieldCheck } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { AppModal } from "./AppModal";
import { renderBidiProse } from "./BidiText";
import { MicroLedStatus } from "./MicroLedStatus";
import { renderScientificSymbol } from "./symbolFormat";
import { TechValue } from "./TechValue";

type StandardsGuideModule = typeof import("@metra/standards-data/standards-guide");

let guideModulePromise: Promise<StandardsGuideModule> | null = null;

function loadStandardsGuide(): Promise<StandardsGuideModule> {
  if (!guideModulePromise) {
    guideModulePromise = import("@metra/standards-data/standards-guide");
  }
  return guideModulePromise;
}

export interface StandardBadgeProps {
  readonly refData: AnyStandardReference;
  readonly compact?: boolean;
  readonly className?: string;
}

export function StandardBadge({ refData, compact = false, className = "" }: StandardBadgeProps) {
  const { t, dict, isRtl } = useI18n();
  const [open, setOpen] = useState(false);
  const [helpExpanded, setHelpExpanded] = useState(true);
  const [guide, setGuide] = useState<StandardGuideEntry | null>(null);
  const [guideLoading, setGuideLoading] = useState(false);
  const helpContentId = useId();
  const verified = isVerifiedStandardRef(refData);
  const displayClause = isRtl && refData.clauseFa ? refData.clauseFa : refData.clause;
  const displayNotes = isRtl && refData.notesFa ? refData.notesFa : refData.notes;

  useEffect(() => {
    if (!open) {
      return;
    }
    let active = true;
    setGuideLoading(true);
    loadStandardsGuide()
      .then((mod) => {
        if (!active) return;
        setGuide(mod.findStandardGuide(refData) ?? null);
        setGuideLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setGuide(null);
        setGuideLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open, refData]);

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        className={`metra-transition metra-control-border border-border bg-surface-recessed hover:border-accent text-ink inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-2 py-1 text-xs cursor-pointer ${className}`.trim()}
      >
        {verified ? (
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
        ) : (
          <Clock className="h-3.5 w-3.5 shrink-0 text-status-warn" aria-hidden="true" />
        )}
        <TechValue className="text-[11px] font-medium">
          {compact ? refData.standard : `${refData.standard} · ${refData.edition}`}
        </TechValue>
      </button>

      <AppModal
        open={open}
        onClose={() => setOpen(false)}
        title={t(dict.standardModal.title)}
        subtitle={refData.publisher}
        maxWidthClass="max-w-xl"
        footer={
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="metra-transition metra-control-border border-border-strong bg-accent text-accent-fg rounded-[var(--radius-control)] px-3.5 py-1.5 text-xs font-medium cursor-pointer"
          >
            {t(dict.standardModal.close)}
          </button>
        }
      >
        <dl className="grid grid-cols-1 gap-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-3 py-2">
            <div>
              <dt className="text-[11px] text-ink-muted">{t(dict.standardModal.standard)}</dt>
              <dd className="mt-0.5 text-sm font-semibold text-ink">
                <TechValue>{refData.standard}</TechValue>
              </dd>
            </div>
            <MicroLedStatus
              status={verified ? "nominal" : "warning"}
              label={
                verified ? t(dict.standardModal.verifiedText) : t(dict.standardModal.plannedText)
              }
            />
          </div>
          <div className={`grid grid-cols-2 gap-2 ${displayClause ? "sm:grid-cols-3" : ""}`.trim()}>
            <div className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-2.5 py-2">
              <dt className="text-[11px] text-ink-muted">{t(dict.standardModal.publisher)}</dt>
              <dd className="mt-0.5 font-medium text-ink">
                <TechValue>{refData.publisher}</TechValue>
              </dd>
            </div>
            <div className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-2.5 py-2">
              <dt className="text-[11px] text-ink-muted">{t(dict.standardModal.edition)}</dt>
              <dd className="mt-0.5 font-medium text-ink">
                <TechValue>{refData.edition}</TechValue>
              </dd>
            </div>
            {displayClause ? (
              <div className="col-span-2 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-2.5 py-2 sm:col-span-1">
                <dt className="text-[11px] text-ink-muted">{t(dict.standardModal.clause)}</dt>
                <dd className="mt-0.5 font-medium text-ink text-start">
                  {hasPersianOrArabic(displayClause) ? (
                    renderBidiProse(displayClause, isRtl)
                  ) : (
                    <TechValue className="inline-block text-start">
                      {renderScientificSymbol(displayClause)}
                    </TechValue>
                  )}
                </dd>
              </div>
            ) : null}
          </div>
          {displayNotes ? (
            <div className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-2.5 py-2">
              <dt className="text-[11px] text-ink-muted">{t(dict.standardModal.notes)}</dt>
              <dd className="mt-0.5 text-xs leading-relaxed text-ink text-start">
                {hasPersianOrArabic(displayNotes) ? (
                  renderBidiProse(displayNotes, isRtl)
                ) : (
                  <bdi dir="ltr" className="inline-block text-start">
                    {renderScientificSymbol(displayNotes)}
                  </bdi>
                )}
              </dd>
            </div>
          ) : null}
        </dl>

        {guideLoading || guide ? (
          <section
            data-testid="standard-help-panel"
            className="mt-3 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed overflow-hidden"
          >
            <button
              type="button"
              data-testid="standard-help-toggle"
              aria-expanded={helpExpanded}
              aria-controls={helpContentId}
              onClick={() => setHelpExpanded((prev) => !prev)}
              className="metra-transition flex w-full items-center justify-between gap-2 px-3 py-2.5 text-start hover:bg-surface cursor-pointer"
            >
              <span className="inline-flex min-w-0 items-center gap-2">
                <BookOpen className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span className="text-xs font-semibold text-ink truncate">
                  {t(dict.standardModal.aboutTitle)}
                </span>
                {guide ? (
                  <span className="inline-flex shrink-0 items-center rounded-[var(--radius-control)] metra-border border-border bg-surface px-1.5 py-0.5 text-[10px] font-medium text-accent">
                    <TechValue>{guide.acronym}</TechValue>
                  </span>
                ) : null}
              </span>
              {helpExpanded ? (
                <ChevronUp className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
              )}
            </button>

            {helpExpanded ? (
              <div
                id={helpContentId}
                className="flex flex-col gap-3 metra-border-t border-border bg-surface px-3 py-3 text-xs"
              >
                {guideLoading && !guide ? (
                  <p className="text-ink-muted">{t(dict.standardModal.loadingGuide)}</p>
                ) : guide ? (
                  <>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-2.5">
                        <div className="text-[11px] text-ink-muted">
                          {t(dict.standardModal.fullName)}
                        </div>
                        <div className="mt-1 font-medium leading-relaxed text-ink">
                          {renderBidiProse(t(guide.fullName), isRtl)}
                        </div>
                      </div>
                      <div className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-2.5">
                        <div className="text-[11px] text-ink-muted">
                          {t(dict.standardModal.region)}
                        </div>
                        <div className="mt-1 font-medium leading-relaxed text-ink">
                          {renderBidiProse(t(guide.region), isRtl)}
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-[11px] font-semibold text-ink-muted">
                        {t(dict.standardModal.whatIsIt)}
                      </h4>
                      <p className="mt-1 leading-relaxed text-ink">
                        {renderBidiProse(t(guide.summary), isRtl)}
                      </p>
                    </div>

                    <div>
                      <h4 className="text-[11px] font-semibold text-ink-muted">
                        {t(dict.standardModal.howToRead)}
                      </h4>
                      <p className="mt-1 leading-relaxed text-ink">
                        {renderBidiProse(t(guide.howToRead), isRtl)}
                      </p>
                    </div>

                    <div>
                      <h4 className="text-[11px] font-semibold text-ink-muted">
                        {t(dict.standardModal.examples)}
                      </h4>
                      <ul className="mt-1.5 flex flex-col gap-1.5">
                        {guide.examples.map((ex) => (
                          <li
                            key={ex.code}
                            className="flex flex-col gap-1 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-2.5 py-2 sm:flex-row sm:items-start sm:gap-2.5"
                          >
                            <TechValue className="shrink-0 text-[11px] font-semibold text-accent">
                              {renderScientificSymbol(ex.code)}
                            </TechValue>
                            <span className="leading-relaxed text-ink">
                              {renderBidiProse(t(ex.meaning), isRtl)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                ) : null}
              </div>
            ) : null}
          </section>
        ) : null}
      </AppModal>
    </>
  );
}
