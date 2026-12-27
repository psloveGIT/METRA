import { useRegisterSW } from "virtual:pwa-register/react";
import { useI18n } from "@core/i18n/useI18n";
import { MicroLedStatus } from "@core/ui";
import { RefreshCw, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

const SW_RELOAD_FALLBACK_MS = 3000;
const OFFLINE_READY_AUTO_DISMISS_MS = 4500;

export function PwaUpdateToast() {
  const { t, dict } = useI18n();
  const [updating, setUpdating] = useState(false);
  const reloadingRef = useRef(false);
  const fallbackTimerRef = useRef<number | null>(null);
  const controllerHandlerRef = useRef<(() => void) | null>(null);

  const cleanupListeners = useCallback(() => {
    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    if (
      controllerHandlerRef.current &&
      typeof navigator !== "undefined" &&
      "serviceWorker" in navigator
    ) {
      navigator.serviceWorker.removeEventListener("controllerchange", controllerHandlerRef.current);
      controllerHandlerRef.current = null;
    }
  }, []);

  const triggerReloadOnce = useCallback(() => {
    if (reloadingRef.current) return;
    reloadingRef.current = true;
    cleanupListeners();
    window.location.reload();
  }, [cleanupListeners]);

  useEffect(() => {
    return () => {
      cleanupListeners();
    };
  }, [cleanupListeners]);

  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onNeedReload: triggerReloadOnce,
  });

  useEffect(() => {
    if (!offlineReady || needRefresh) return;
    const timer = window.setTimeout(() => {
      setOfflineReady(false);
    }, OFFLINE_READY_AUTO_DISMISS_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [offlineReady, needRefresh, setOfflineReady]);

  if (!offlineReady && !needRefresh) {
    return null;
  }

  const close = () => {
    setOfflineReady(false);
    setNeedRefresh(false);
  };

  const handleUpdateClick = async () => {
    if (updating || reloadingRef.current) return;
    setUpdating(true);

    if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
      const onControllerChange = () => {
        triggerReloadOnce();
      };
      controllerHandlerRef.current = onControllerChange;
      navigator.serviceWorker.addEventListener("controllerchange", onControllerChange, {
        once: true,
      });
    }

    fallbackTimerRef.current = window.setTimeout(() => {
      triggerReloadOnce();
    }, SW_RELOAD_FALLBACK_MS);

    try {
      await updateServiceWorker(true);
    } catch {
      triggerReloadOnce();
    }
  };

  return (
    <aside
      aria-live="polite"
      className="print:hidden metra-no-print fixed end-5 sm:end-6 z-40 w-[calc(100vw-2.5rem)] max-w-sm"
      style={{ bottom: "calc(1.25rem + var(--metra-safe-bottom))" }}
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
              disabled={updating}
              className="metra-transition metra-control-border border-border bg-surface-recessed text-ink rounded-[var(--radius-control)] px-2.5 py-1 text-xs cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {t(dict.pwa.dismiss)}
            </button>
            <button
              type="button"
              disabled={updating}
              onClick={() => void handleUpdateClick()}
              className="metra-transition metra-control-border border-accent bg-accent text-accent-fg inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-1 text-xs font-medium cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed"
            >
              <RefreshCw
                className={`h-3 w-3 ${updating ? "animate-spin" : ""}`.trim()}
                aria-hidden="true"
              />
              <span>{t(dict.pwa.reload)}</span>
            </button>
          </div>
        ) : null}
      </div>
    </aside>
  );
}

export default PwaUpdateToast;
