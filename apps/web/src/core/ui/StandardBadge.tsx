import { useI18n } from "@core/i18n/useI18n";
import {
  type AnyStandardReference,
  hasPersianOrArabic,
  isVerifiedStandardRef,
} from "@metra/engineering-core";
import { Clock, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { AppModal } from "./AppModal";
import { MicroLedStatus } from "./MicroLedStatus";
import { TechValue } from "./TechValue";

export interface StandardBadgeProps {
  readonly refData: AnyStandardReference;
  readonly compact?: boolean;
  readonly className?: string;
}

export function StandardBadge({ refData, compact = false, className = "" }: StandardBadgeProps) {
  const { t, dict } = useI18n();
  const [open, setOpen] = useState(false);
  const verified = isVerifiedStandardRef(refData);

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
        <dl className="grid grid-cols-1 gap-3 text-sm">
          <div className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-3">
            <dt className="text-xs text-ink-muted">{t(dict.standardModal.standard)}</dt>
            <dd className="mt-1 font-semibold text-ink">
              <TechValue>{refData.standard}</TechValue>
            </dd>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-3">
              <dt className="text-xs text-ink-muted">{t(dict.standardModal.publisher)}</dt>
              <dd className="mt-1 font-medium text-ink">
                <TechValue>{refData.publisher}</TechValue>
              </dd>
            </div>
            <div className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-3">
              <dt className="text-xs text-ink-muted">{t(dict.standardModal.edition)}</dt>
              <dd className="mt-1 font-medium text-ink">
                <TechValue>{refData.edition}</TechValue>
              </dd>
            </div>
          </div>
          {refData.clause ? (
            <div className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-3">
              <dt className="text-xs text-ink-muted">{t(dict.standardModal.clause)}</dt>
              <dd className="mt-1 text-ink">
                <TechValue>{refData.clause}</TechValue>
              </dd>
            </div>
          ) : null}
          {refData.notes ? (
            <div className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-3">
              <dt className="text-xs text-ink-muted">{t(dict.standardModal.notes)}</dt>
              <dd
                dir={hasPersianOrArabic(refData.notes) ? undefined : "ltr"}
                className={`mt-1 text-xs leading-relaxed text-ink ${
                  hasPersianOrArabic(refData.notes) ? "" : "text-left"
                }`.trim()}
              >
                {refData.notes}
              </dd>
            </div>
          ) : null}
          <div className="flex items-center justify-between gap-2 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-3 py-2.5">
            <span className="text-xs text-ink-muted">{t(dict.standardModal.status)}</span>
            <MicroLedStatus
              status={verified ? "nominal" : "warning"}
              label={
                verified ? t(dict.standardModal.verifiedText) : t(dict.standardModal.plannedText)
              }
            />
          </div>
        </dl>
      </AppModal>
    </>
  );
}
