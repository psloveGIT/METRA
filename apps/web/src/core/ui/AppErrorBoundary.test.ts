import { Children, createElement, isValidElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppErrorBoundary, resolveSafeLocale } from "./AppErrorBoundary";

function findButtonByTestId(node: ReactNode, testId: string): { onClick?: () => void } | undefined {
  for (const child of Children.toArray(node)) {
    if (
      !isValidElement<{
        "data-testid"?: string;
        onClick?: () => void;
        children?: ReactNode;
      }>(child)
    ) {
      continue;
    }
    if (child.props["data-testid"] === testId) {
      return child.props;
    }
    const found = findButtonByTestId(child.props.children, testId);
    if (found) {
      return found;
    }
  }
  return undefined;
}

describe("AppErrorBoundary", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("derives fallback error state cleanly via getDerivedStateFromError", () => {
    const err = new Error("Chunk failure");
    expect(AppErrorBoundary.getDerivedStateFromError(err)).toEqual({
      hasError: true,
      error: err,
      isResetting: false,
    });
  });

  it("resolves locale safely from explicit prop, document lang, localStorage, or fallback", () => {
    expect(resolveSafeLocale("en")).toBe("en");
    expect(resolveSafeLocale("fa")).toBe("fa");

    vi.stubGlobal("document", {
      documentElement: { getAttribute: () => "en" },
    });
    expect(resolveSafeLocale()).toBe("en");

    vi.stubGlobal("document", {
      documentElement: { getAttribute: () => null },
    });
    vi.stubGlobal("window", {
      localStorage: { getItem: () => "{not-valid-json" },
    });
    expect(resolveSafeLocale()).toBe("fa");
  });

  it("renders children untouched when there is no error", () => {
    const boundary = new AppErrorBoundary({
      children: createElement("span", null, "Healthy Shell"),
    });
    const html = renderToStaticMarkup(boundary.render());
    expect(html).toContain("Healthy Shell");
  });

  it("renders FA RTL stale-chunk fallback UI and wires reload and cache-reset handlers", () => {
    const onReload = vi.fn();
    const onResetCacheAndReload = vi.fn();
    const error = new TypeError("Failed to fetch dynamically imported module");
    const boundary = new AppErrorBoundary({
      locale: "fa",
      onReload,
      onResetCacheAndReload,
      children: createElement("span", null, "Healthy Shell"),
    });
    boundary.state = AppErrorBoundary.getDerivedStateFromError(error);

    const tree = boundary.render();
    const html = renderToStaticMarkup(tree);
    expect(html).toContain('dir="rtl"');
    expect(html).toContain("نسخه جدید برنامه منتشر شده است");
    expect(html).toContain("بارگذاری مجدد برنامه");
    expect(html).toContain("پاک‌سازی کش و بارگذاری مجدد");
    expect(html).toContain("Failed to fetch dynamically imported module");

    const reloadBtn = findButtonByTestId(tree, "error-boundary-reload");
    const resetBtn = findButtonByTestId(tree, "error-boundary-reset-cache");
    expect(reloadBtn?.onClick).toBeTypeOf("function");
    expect(resetBtn?.onClick).toBeTypeOf("function");

    reloadBtn?.onClick?.();
    resetBtn?.onClick?.();
    expect(onReload).toHaveBeenCalledTimes(1);
    expect(onResetCacheAndReload).toHaveBeenCalledTimes(1);
  });

  it("renders EN LTR runtime error fallback UI and forwards componentDidCatch", () => {
    const onError = vi.fn();
    const error = new Error("Unexpected null reference");
    const boundary = new AppErrorBoundary({
      locale: "en",
      onError,
      children: createElement("span", null, "Healthy Shell"),
    });
    boundary.state = AppErrorBoundary.getDerivedStateFromError(error);

    const html = renderToStaticMarkup(boundary.render());
    expect(html).toContain('dir="ltr"');
    expect(html).toContain("Unexpected Application Error");
    expect(html).toContain("Reload App");
    expect(html).toContain("Reset Cache &amp; Reload");
    expect(html).toContain("Unexpected null reference");

    const info = { componentStack: "in LazyDrawer" };
    boundary.componentDidCatch(error, info);
    expect(onError).toHaveBeenCalledWith(error, info);
  });
});
