import { useRegisterSW } from "virtual:pwa-register/react";
import { useI18n } from "@core/i18n/useI18n";
import { MicroLedStatus } from "@core/ui";
import { RefreshCw, X } from "lucide-react";

export function PwaUpdateToast() {
  const { t, dict } = useI18n();
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  if (!offlineReady && !needRefresh) {
    return null;
  }

  const close = () => {
    setOfflineReady(false);
    setNeedRefresh(false);
  };

  return (
    <aside
      aria-live="polite"
      className="fixed bottom-5 end-5 sm:bottom-6 sm:end-6 z-40 w-[calc(100vw-2.5rem)] max-w-sm"
    >
      <div className="metra-surface-elevated metra-overlay-panel p-3.5 shadow-lg">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <MicroLedStatus status={needRefresh ? "warning" : "nominal"} pulse={needRefresh} />
              <h3 className="text-xs font-semibold text-ink">
                {needRefresh ? t(dict.pwa.updateTitle) : t(dict.pwa.offlineTitle)}
              </h3>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
              {needRefresh ? t(dict.pwa.updateMessage) : t(dict.pwa.offlineMessage)}
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label={t(dict.pwa.dismiss)}
            className="metra-transition text-ink-subtle hover:text-ink p-1 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
        {needRefresh ? (
          <div className="mt-3 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={close}
              className="metra-transition metra-control-border border-border bg-surface-recessed text-ink rounded-[var(--radius-control)] px-2.5 py-1 text-xs cursor-pointer"
            >
              {t(dict.pwa.dismiss)}
            </button>
            <button
              type="button"
              onClick={() => void updateServiceWorker(true)}
              className="metra-transition metra-control-border border-accent bg-accent text-accent-fg inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-1 text-xs font-medium cursor-pointer"
            >
              <RefreshCw className="h-3 w-3" aria-hidden="true" />
              <span>{t(dict.pwa.reload)}</span>
            </button>
          </div>
        ) : null}
      </div>
    </aside>
  );
}
