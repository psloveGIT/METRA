import { useI18n } from "@core/i18n/useI18n";
import { X } from "lucide-react";
import { type ReactNode, useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { renderBidiProse } from "./BidiText";
import { isTopOverlay, pushOverlay, removeOverlay } from "./overlayStack";

export interface SlideDrawerProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly title: string;
  readonly subtitle?: string;
  readonly side?: "start" | "end";
  readonly size?: "md" | "lg";
  readonly widthClass?: string;
  readonly children: ReactNode;
  readonly footer?: ReactNode;
}

const SIZE_WIDTH_MAP = {
  md: "w-full max-w-md",
  lg: "w-full sm:max-w-[560px] lg:max-w-[640px]",
} as const;

export function SlideDrawer({
  open,
  onClose,
  title,
  subtitle,
  side = "end",
  size = "md",
  widthClass,
  children,
  footer,
}: SlideDrawerProps) {
  const resolvedWidth = widthClass ?? SIZE_WIDTH_MAP[size];
  const { t, dict, isRtl } = useI18n();
  const titleId = useId();
  const overlayId = useId();
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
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

  const edgeClasses =
    side === "start"
      ? "start-0 metra-border-e border-border"
      : "end-0 metra-border-s border-border";

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/60 metra-transition"
      />
      <aside
        className={`metra-surface-elevated metra-overlay-panel metra-drawer-panel fixed top-0 bottom-0 ${edgeClasses} z-10 ${resolvedWidth} flex flex-col`}
      >
        <header
          data-testid="slide-drawer-header"
          className="relative z-10 shrink-0 flex items-start justify-between gap-3 metra-border-b border-border bg-[var(--metra-surface-solid)] px-4 pb-3.5"
          style={{ paddingTop: "calc(var(--metra-safe-top) + 1rem)" }}
        >
          <div className="min-w-0">
            <h2 id={titleId} className="text-base font-semibold text-ink">
              {renderBidiProse(title, isRtl)}
            </h2>
            {subtitle ? (
              <p className="mt-0.5 text-xs text-ink-muted">{renderBidiProse(subtitle, isRtl)}</p>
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
        <div
          className="min-h-0 flex-1 overflow-y-auto metra-scrollbar px-4 pt-4"
          style={{
            paddingBottom: footer ? "1rem" : "calc(var(--metra-safe-bottom) + 1rem)",
          }}
        >
          {children}
        </div>
        {footer ? (
          <footer
            className="shrink-0 metra-border-t border-border bg-[var(--metra-surface-solid)] px-4 pt-3"
            style={{ paddingBottom: "calc(var(--metra-safe-bottom) + 0.75rem)" }}
          >
            {footer}
          </footer>
        ) : null}
      </aside>
    </div>,
    document.body,
  );
}
