import { describe, expect, it, vi } from "vitest";
import {
  type BeforeInstallPromptEvent,
  createPwaInstallController,
  detectIosDevice,
  detectStandaloneMode,
  type MediaQueryListLike,
  type WindowLike,
} from "../usePwaInstall";

function createFakeWindow(initialStandalone = false, initialFullscreen = false) {
  const listeners = new Map<string, Set<EventListenerOrEventListenerObject>>();
  const mqlListeners = new Set<EventListenerOrEventListenerObject>();
  let standalone = initialStandalone;
  let fullscreen = initialFullscreen;

  const win: WindowLike & {
    dispatch(type: string, event: Event): void;
    setDisplayMode(nextStandalone: boolean, nextFullscreen?: boolean): void;
  } = {
    matchMedia(query: string): MediaQueryListLike {
      return {
        get matches() {
          if (query === "(display-mode: standalone)") return standalone;
          if (query === "(display-mode: fullscreen)") return fullscreen;
          return false;
        },
        addEventListener(_type, listener) {
          mqlListeners.add(listener);
        },
        removeEventListener(_type, listener) {
          mqlListeners.delete(listener);
        },
      };
    },
    addEventListener(type, listener) {
      let set = listeners.get(type);
      if (!set) {
        set = new Set();
        listeners.set(type, set);
      }
      set.add(listener);
    },
    removeEventListener(type, listener) {
      listeners.get(type)?.delete(listener);
    },
    dispatch(type, event) {
      for (const listener of listeners.get(type) ?? []) {
        if (typeof listener === "function") listener(event);
        else listener.handleEvent(event);
      }
    },
    setDisplayMode(nextStandalone, nextFullscreen = false) {
      standalone = nextStandalone;
      fullscreen = nextFullscreen;
      const ev = new Event("change");
      for (const listener of mqlListeners) {
        if (typeof listener === "function") listener(ev);
        else listener.handleEvent(ev);
      }
    },
  };

  return win;
}

describe("usePwaInstall helpers & controller", () => {
  it("detects standalone / fullscreen display modes and iOS navigator.standalone", () => {
    expect(detectStandaloneMode(createFakeWindow(false, false), { standalone: false })).toBe(false);
    expect(detectStandaloneMode(createFakeWindow(true, false), { standalone: false })).toBe(true);
    expect(detectStandaloneMode(createFakeWindow(false, true), { standalone: false })).toBe(true);
    expect(detectStandaloneMode(createFakeWindow(false, false), { standalone: true })).toBe(true);
  });

  it("detects iPhone, iPad, and iPadOS Safari without false positives", () => {
    expect(
      detectIosDevice({
        userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)",
        platform: "iPhone",
        maxTouchPoints: 5,
      }),
    ).toBe(true);
    expect(
      detectIosDevice({
        userAgent: "Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)",
        platform: "iPad",
        maxTouchPoints: 5,
      }),
    ).toBe(true);
    expect(
      detectIosDevice({
        userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
        platform: "MacIntel",
        maxTouchPoints: 5,
      }),
    ).toBe(true);
    expect(
      detectIosDevice({
        userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
        platform: "MacIntel",
        maxTouchPoints: 0,
      }),
    ).toBe(false);
    expect(
      detectIosDevice({
        userAgent: "Mozilla/5.0 (Linux; Android 15; Pixel 9) Chrome/131.0.0.0 Mobile",
        platform: "Linux armv8l",
        maxTouchPoints: 5,
      }),
    ).toBe(false);
  });

  it("captures beforeinstallprompt, prompts cleanly, and handles accepted outcome", async () => {
    const win = createFakeWindow(false);
    const controller = createPwaInstallController(win, { userAgent: "Android Chrome" });
    const onChange = vi.fn();
    controller.subscribe(onChange);

    expect(controller.getSnapshot()).toEqual({
      isStandalone: false,
      canNativePrompt: false,
      isIos: false,
    });
    expect(await controller.promptInstall()).toBe("unavailable");

    const promptFn = vi.fn(async () => {});
    const promptEvent = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
      prompt: promptFn,
      userChoice: Promise.resolve({ outcome: "accepted" as const, platform: "web" }),
    }) as BeforeInstallPromptEvent;

    win.dispatch("beforeinstallprompt", promptEvent);
    expect(promptEvent.defaultPrevented).toBe(true);
    expect(controller.getSnapshot().canNativePrompt).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(1);

    const outcome = await controller.promptInstall();
    expect(promptFn).toHaveBeenCalledTimes(1);
    expect(outcome).toBe("accepted");
    expect(controller.getSnapshot().isStandalone).toBe(true);
    expect(controller.getSnapshot().canNativePrompt).toBe(false);
    controller.destroy();
  });

  it("handles dismissed prompt and appinstalled transitions", async () => {
    const win = createFakeWindow(false);
    const controller = createPwaInstallController(win, { userAgent: "Desktop Chrome" });

    const dismissedEvent = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
      prompt: vi.fn(async () => {}),
      userChoice: Promise.resolve({ outcome: "dismissed" as const, platform: "web" }),
    }) as BeforeInstallPromptEvent;

    win.dispatch("beforeinstallprompt", dismissedEvent);
    expect(await controller.promptInstall()).toBe("dismissed");
    expect(controller.getSnapshot().isStandalone).toBe(false);
    expect(controller.getSnapshot().canNativePrompt).toBe(false);

    win.dispatch("beforeinstallprompt", dismissedEvent);
    expect(controller.getSnapshot().canNativePrompt).toBe(true);

    win.dispatch("appinstalled", new Event("appinstalled"));
    expect(controller.getSnapshot().isStandalone).toBe(true);
    expect(controller.getSnapshot().canNativePrompt).toBe(false);

    win.setDisplayMode(false);
    expect(controller.getSnapshot().isStandalone).toBe(false);
    controller.destroy();
  });
});
