import { useCallback, useSyncExternalStore } from "react";

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms?: readonly string[];
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
  prompt(): Promise<void>;
}

export interface MediaQueryListLike {
  readonly matches: boolean;
  addEventListener?(type: string, listener: EventListenerOrEventListenerObject): void;
  removeEventListener?(type: string, listener: EventListenerOrEventListenerObject): void;
}

export interface WindowLike {
  matchMedia?(query: string): MediaQueryListLike;
  addEventListener(type: string, listener: EventListenerOrEventListenerObject): void;
  removeEventListener(type: string, listener: EventListenerOrEventListenerObject): void;
}

export interface NavigatorLike {
  readonly userAgent?: string;
  readonly platform?: string;
  readonly maxTouchPoints?: number;
  readonly standalone?: boolean;
}

export interface PwaInstallSnapshot {
  readonly isStandalone: boolean;
  readonly canNativePrompt: boolean;
  readonly isIos: boolean;
}

export type PromptInstallOutcome = "accepted" | "dismissed" | "unavailable";

export interface PwaInstallController {
  getSnapshot(): PwaInstallSnapshot;
  subscribe(listener: () => void): () => void;
  promptInstall(): Promise<PromptInstallOutcome>;
  destroy(): void;
}

export function detectStandaloneMode(win?: WindowLike, nav?: NavigatorLike): boolean {
  const targetWin = win ?? (typeof window !== "undefined" ? window : undefined);
  const targetNav =
    nav ?? (typeof navigator !== "undefined" ? (navigator as NavigatorLike) : undefined);

  if (targetNav?.standalone === true) return true;
  if (typeof targetWin?.matchMedia === "function") {
    if (targetWin.matchMedia("(display-mode: standalone)").matches) return true;
    if (targetWin.matchMedia("(display-mode: fullscreen)").matches) return true;
  }
  return false;
}

export function detectIosDevice(nav?: NavigatorLike): boolean {
  const targetNav =
    nav ?? (typeof navigator !== "undefined" ? (navigator as NavigatorLike) : undefined);
  if (!targetNav) return false;

  const ua = targetNav.userAgent ?? "";
  if (/iPhone|iPad|iPod/i.test(ua)) return true;
  if (targetNav.platform === "MacIntel" && (targetNav.maxTouchPoints ?? 0) > 1) return true;
  return false;
}

export function createPwaInstallController(
  win?: WindowLike,
  nav?: NavigatorLike,
): PwaInstallController {
  const listeners = new Set<() => void>();
  let deferredPrompt: BeforeInstallPromptEvent | null = null;
  let isStandalone = detectStandaloneMode(win, nav);
  const isIos = detectIosDevice(nav);

  let snapshot: PwaInstallSnapshot = {
    isStandalone,
    canNativePrompt: false,
    isIos,
  };

  const emit = () => {
    snapshot = {
      isStandalone,
      canNativePrompt: !isStandalone && deferredPrompt !== null,
      isIos,
    };
    for (const listener of listeners) {
      listener();
    }
  };

  const onBeforeInstallPrompt = (event: Event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    emit();
  };

  const onAppInstalled = () => {
    deferredPrompt = null;
    isStandalone = true;
    emit();
  };

  const onDisplayModeChange = () => {
    const nextStandalone = detectStandaloneMode(win, nav);
    if (nextStandalone !== isStandalone) {
      isStandalone = nextStandalone;
      if (isStandalone) deferredPrompt = null;
      emit();
    }
  };

  const mql = win?.matchMedia?.("(display-mode: standalone)");
  win?.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
  win?.addEventListener("appinstalled", onAppInstalled);
  mql?.addEventListener?.("change", onDisplayModeChange);

  return {
    getSnapshot: () => snapshot,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    promptInstall: async () => {
      if (!deferredPrompt || isStandalone) return "unavailable";
      const promptEvent = deferredPrompt;
      deferredPrompt = null;
      emit();
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice.outcome === "accepted") {
          isStandalone = true;
          emit();
        }
        return choice.outcome;
      } catch {
        return "dismissed";
      }
    },
    destroy: () => {
      win?.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      win?.removeEventListener("appinstalled", onAppInstalled);
      mql?.removeEventListener?.("change", onDisplayModeChange);
      listeners.clear();
    },
  };
}

const SERVER_SNAPSHOT: PwaInstallSnapshot = {
  isStandalone: false,
  canNativePrompt: false,
  isIos: false,
};

let browserController: PwaInstallController | null = null;

function getBrowserController(): PwaInstallController | null {
  if (typeof window === "undefined") return null;
  if (!browserController) {
    browserController = createPwaInstallController(window, navigator as NavigatorLike);
  }
  return browserController;
}

// Capture early beforeinstallprompt events as soon as the app shell loads in the browser
if (typeof window !== "undefined") {
  getBrowserController();
}

export interface UsePwaInstallResult extends PwaInstallSnapshot {
  readonly promptInstall: () => Promise<PromptInstallOutcome>;
}

const getSnapshotServer = () => SERVER_SNAPSHOT;
const noopSubscribe = () => () => {};

export function usePwaInstall(): UsePwaInstallResult {
  const controller = getBrowserController();
  const snapshot = useSyncExternalStore(
    controller ? controller.subscribe : noopSubscribe,
    controller ? controller.getSnapshot : getSnapshotServer,
    getSnapshotServer,
  );
  const promptInstall = useCallback(
    () => (controller ? controller.promptInstall() : Promise.resolve("unavailable" as const)),
    [controller],
  );
  return { ...snapshot, promptInstall };
}
