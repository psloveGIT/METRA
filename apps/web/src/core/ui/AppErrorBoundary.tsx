import { TRANSLATIONS } from "@core/i18n/translations";
import {
  attemptStaleChunkReload,
  isStaleChunkError,
  resetCacheAndReload,
} from "@core/runtime/chunkRecovery";
import { STORAGE_KEY } from "@core/theme/types";
import { hasPersianOrArabic, type Locale } from "@metra/engineering-core";
import { AlertTriangle, RefreshCw, RotateCcw, X } from "lucide-react";
import { Component, type ErrorInfo, type ReactNode } from "react";
import { renderBidiProse } from "./BidiText";

export function resolveSafeLocale(explicitLocale?: Locale): Locale {
  if (explicitLocale === "fa" || explicitLocale === "en") {
    return explicitLocale;
  }

  if (typeof document !== "undefined") {
    const htmlLang = document.documentElement?.getAttribute("lang");
    if (htmlLang === "en" || htmlLang === "fa") {
      return htmlLang;
    }
  }

  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { locale?: unknown };
        if (parsed.locale === "en" || parsed.locale === "fa") {
          return parsed.locale;
        }
      }
    } catch {
      // Ignore malformed storage data and fall back safely
    }
  }

  return "fa";
}

export interface AppErrorBoundaryProps {
  readonly children: ReactNode;
  readonly locale?: Locale;
  readonly variant?: "fullscreen" | "inline" | "overlay";
  readonly onReset?: () => void;
  readonly onReload?: () => void;
  readonly onResetCacheAndReload?: () => void | Promise<void>;
  readonly onError?: (error: Error, info: ErrorInfo) => void;
}

interface AppErrorBoundaryState {
  readonly hasError: boolean;
  readonly error: Error | null;
  readonly isResetting: boolean;
}

export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  private mounted = false;

  override state: AppErrorBoundaryState = {
    hasError: false,
    error: null,
    isResetting: false,
  };

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return {
      hasError: true,
      error,
      isResetting: false,
    };
  }

  override componentDidMount(): void {
    this.mounted = true;
  }

  override componentWillUnmount(): void {
    this.mounted = false;
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    this.props.onError?.(error, info);
    if (isStaleChunkError(error)) {
      attemptStaleChunkReload({ reload: this.props.onReload });
    }
  }

  private readonly handleReload = (): void => {
    if (this.props.onReload) {
      this.props.onReload();
      return;
    }
    if (typeof window !== "undefined") {
      window.location.reload();
    }
  };

  private readonly handleResetCache = (): void => {
    if (this.state.isResetting) {
      return;
    }
    if (this.props.onResetCacheAndReload) {
      void this.props.onResetCacheAndReload();
      return;
    }
    this.setState({ isResetting: true });
    void resetCacheAndReload({ reload: this.props.onReload }).finally(() => {
      if (this.mounted) {
        this.setState({ isResetting: false });
      }
    });
  };

  private readonly handleDismiss = (): void => {
    this.setState({ hasError: false, error: null, isResetting: false });
    this.props.onReset?.();
  };

  override render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const locale = resolveSafeLocale(this.props.locale);
    const isRtl = locale === "fa";
    const variant = this.props.variant ?? "fullscreen";
    const isChunk = isStaleChunkError(this.state.error);
    const copy = TRANSLATIONS.errorBoundary;
    const errorMessage = this.state.error?.message?.trim() ?? "";
    const messageHasPersian = hasPersianOrArabic(errorMessage);

    const card = (
      <div className="metra-surface-elevated metra-overlay-panel w-full max-w-md p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-control)] metra-border border-status-warn bg-surface-recessed text-status-warn">
              <AlertTriangle className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-ink sm:text-base">
                {isChunk ? copy.chunkTitle[locale] : copy.runtimeTitle[locale]}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                {renderBidiProse(
                  isChunk ? copy.chunkDescription[locale] : copy.runtimeDescription[locale],
                  isRtl,
                )}
              </p>
            </div>
          </div>
          {variant === "overlay" && this.props.onReset ? (
            <button
              type="button"
              onClick={this.handleDismiss}
              aria-label={copy.dismiss[locale]}
              className="metra-transition metra-control-border border-border bg-surface-recessed text-ink-muted hover:text-ink hover:border-border-strong inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-control)] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        {errorMessage ? (
          <div className="mt-4 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-2.5">
            <div className="text-[10px] font-medium text-ink-subtle">
              {copy.detailsLabel[locale]}
            </div>
            <p
              dir={messageHasPersian ? "rtl" : "ltr"}
              className={`mt-1 break-words text-[11px] leading-relaxed text-ink-muted ${
                messageHasPersian ? "" : "font-mono text-left"
              }`.trim()}
            >
              {errorMessage}
            </p>
          </div>
        ) : null}

        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
          <button
            type="button"
            data-testid="error-boundary-reload"
            onClick={this.handleReload}
            className="metra-transition metra-control-border border-accent bg-accent text-accent-fg inline-flex flex-1 items-center justify-center gap-1.5 rounded-[var(--radius-control)] px-3.5 py-2 text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{copy.reload[locale]}</span>
          </button>
          <button
            type="button"
            data-testid="error-boundary-reset-cache"
            disabled={this.state.isResetting}
            onClick={this.handleResetCache}
            className="metra-transition metra-control-border border-border bg-surface-recessed hover:border-border-strong text-ink inline-flex flex-1 items-center justify-center gap-1.5 rounded-[var(--radius-control)] px-3.5 py-2 text-xs font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {this.state.isResetting ? copy.resettingCache[locale] : copy.resetCache[locale]}
            </span>
          </button>
        </div>
      </div>
    );

    if (variant === "overlay") {
      return (
        <div
          data-testid="app-error-boundary"
          role="dialog"
          aria-modal="true"
          dir={isRtl ? "rtl" : "ltr"}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            aria-hidden="true"
            onClick={this.props.onReset ? this.handleDismiss : undefined}
            className="fixed inset-0 bg-black/65"
          />
          <div className="relative z-10 w-full max-w-md">{card}</div>
        </div>
      );
    }

    if (variant === "inline") {
      return (
        <div
          data-testid="app-error-boundary"
          role="alert"
          dir={isRtl ? "rtl" : "ltr"}
          className="flex w-full items-center justify-center py-8"
        >
          {card}
        </div>
      );
    }

    return (
      <div
        data-testid="app-error-boundary"
        role="alert"
        dir={isRtl ? "rtl" : "ltr"}
        className="min-h-dvh w-full bg-canvas text-ink flex items-center justify-center p-4"
      >
        {card}
      </div>
    );
  }
}
