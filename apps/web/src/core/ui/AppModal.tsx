import { useI18n } from "@core/i18n/useI18n";
import { X } from "lucide-react";
import { type ReactNode, useEffect, useId, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { renderBidiProse } from "./BidiText";
import { isTopOverlay, pushOverlay, removeOverlay } from "./overlayStack";
import { renderScientificSymbol } from "./symbolFormat";
import { TechValue } from "./TechValue";

export interface AppModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly title: string;
  readonly subtitle?: string;
  readonly subtitleIsLtr?: boolean;
  readonly maxWidthClass?: string;
  readonly children: ReactNode;
  readonly footer?: ReactNode;
}

export function AppModal({
  open,
  onClose,
  title,
  subtitle,
  subtitleIsLtr = false,
  maxWidthClass = "max-w-lg",
  children,
  footer,
}: AppModalProps) {
  const { t, dict, isRtl } = useI18n();
  const titleId = useId();
  const overlayId = useId();
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useLayoutEffect(() => {
    if (!open) return;
    pushOverlay(overlayId);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isTopOverlay(overlayId)) {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      removeOverlay(overlayId);
    };
  }, [open, overlayId]);

  if (!open || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-3 sm:px-4"
      style={{
        paddingTop: "calc(var(--metra-safe-top) + 1rem)",
        paddingBottom: "calc(var(--metra-safe-bottom) + 1rem)",
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/65 metra-transition"
      />
      <div
        className={`metra-surface-elevated metra-overlay-panel relative z-10 w-full ${maxWidthClass} max-h-full flex flex-col overflow-hidden`}
      >
        <header className="shrink-0 flex items-start justify-between gap-3 metra-border-b border-border bg-[var(--metra-surface-solid)] px-4 py-3">
          <div className="min-w-0">
            <h2 id={titleId} className="text-base font-semibold text-ink">
              {renderBidiProse(title, isRtl)}
            </h2>
            {subtitle ? (
              <p className="mt-0.5 text-xs text-ink-muted">
                {subtitleIsLtr ? (
                  <TechValue>{renderScientificSymbol(subtitle)}</TechValue>
                ) : (
                  renderBidiProse(subtitle, isRtl)
                )}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(dict.nav.closeMenu)}
            className="metra-transition metra-control-border border-border bg-surface-recessed text-ink-muted hover:text-ink hover:border-border-strong inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-control)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto metra-scrollbar px-4 py-4">{children}</div>
        {footer ? (
          <footer className="flex items-center justify-end gap-2 metra-border-t border-border bg-surface-recessed px-4 py-3">
            {footer}
          </footer>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
