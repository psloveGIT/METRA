import { expect, type Page, test } from "@playwright/test";

const PERSIAN_OR_ARABIC_RE = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
const STYLES = ["swiss-precision", "blueprint-cad", "anodized-panel", "prism-glass"] as const;

async function assertNoNestedBackdropBlur(page: Page): Promise<void> {
  const nestedCount = await page.evaluate(() => {
    let violations = 0;
    for (const el of document.querySelectorAll<HTMLElement>("*")) {
      const style = window.getComputedStyle(el);
      const blur = style.backdropFilter || style.getPropertyValue("-webkit-backdrop-filter");
      if (!blur || blur === "none") continue;
      let parent = el.parentElement;
      while (parent) {
        const pStyle = window.getComputedStyle(parent);
        const pBlur = pStyle.backdropFilter || pStyle.getPropertyValue("-webkit-backdrop-filter");
        if (pBlur && pBlur !== "none") {
          violations++;
          break;
        }
        parent = parent.parentElement;
      }
    }
    return violations;
  });
  expect(nestedCount).toBe(0);
}

test.describe("METRA Phase 1 — MOD-01 Universal Unit Converter E2E", () => {
  test("converts 25 bar to psi and Persian-digit 100 °C to °F with zero external origins or mono Persian", async ({
    page,
    baseURL,
  }) => {
    const allowedOrigin = new URL(baseURL ?? "http://127.0.0.1:4173/").origin;
    const externalUrls: string[] = [];
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    page.on("request", (req) => {
      const url = req.url();
      if (!url.startsWith(allowedOrigin) && !url.startsWith("data:") && !url.startsWith("blob:")) {
        externalUrls.push(url);
      }
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("./#/converter");

    // Boot watchdog flag set on mount
    const booted = await page.evaluate(
      () => (window as unknown as { __METRA_BOOTED__?: boolean }).__METRA_BOOTED__ === true,
    );
    expect(booted).toBe(true);

    // Canonical BIPM base unit badge (Pa, never PA)
    await expect(page.locator('[data-surface-card-code=""]', { hasText: /^Pa$/ })).toBeVisible();
    await expect(page.locator('[data-surface-card-code=""]', { hasText: /^PA$/ })).toHaveCount(0);

    // 25 bar -> psi
    const input = page.getByTestId("converter-input");
    await input.fill("25");
    const readout = page.getByTestId("converter-readout");
    await expect(readout.locator('bdi[dir="ltr"]').first()).toContainText("362.594");

    // No vertical scrollbar on readout value
    const readoutScrollCheck = await readout
      .locator('bdi[dir="ltr"]')
      .first()
      .evaluate((el) => ({
        scrollHeight: el.scrollHeight,
        clientHeight: el.clientHeight,
        overflowY: window.getComputedStyle(el).overflowY,
      }));
    expect(readoutScrollCheck.overflowY).toBe("hidden");
    expect(readoutScrollCheck.scrollHeight).toBeLessThanOrEqual(
      readoutScrollCheck.clientHeight + 1,
    );

    // Sig-fig and notation controls (including trailing significant zeros and Fixed vs Auto)
    await input.fill("1");
    await page
      .getByTestId("sigfigs-control")
      .getByRole("button", { name: /^[3۳]$/ })
      .click();
    await expect(readout.locator('bdi[dir="ltr"]').first()).toHaveText("14.5");

    await page
      .getByTestId("sigfigs-control")
      .getByRole("button", { name: /^[4۴]$/ })
      .click();
    await expect(readout.locator('bdi[dir="ltr"]').first()).toHaveText("14.50");
    await expect(page.getByTestId("matrix-value-Pa")).toHaveText("100000");

    await page
      .getByTestId("notation-control")
      .getByRole("button", { name: /ثابت|Fixed/ })
      .click();
    await expect(readout.locator('bdi[dir="ltr"]').first()).toHaveText("14.5038");
    await expect(page.getByTestId("matrix-value-Pa")).toHaveText("100000.0000");

    await page
      .getByTestId("notation-control")
      .getByRole("button", { name: /علمی|Scientific/ })
      .click();
    await expect(readout.locator('bdi[dir="ltr"]').first()).toHaveText("1.450e+1");
    await expect(page.getByTestId("matrix-value-Pa")).toHaveText("1.000e+5");

    await page
      .getByTestId("notation-control")
      .getByRole("button", { name: /خودکار|Auto/ })
      .click();
    await page
      .getByTestId("sigfigs-control")
      .getByRole("button", { name: /کامل|Full/ })
      .click();
    await expect(page.getByTestId("matrix-value-Pa")).toHaveAttribute("dir", "ltr");
    const matrixPaMetrics = await page.getByTestId("matrix-value-Pa").evaluate((el) => ({
      dir: el.getAttribute("dir"),
      scrollLeft: el.scrollLeft,
      text: el.textContent?.trim() ?? "",
    }));
    expect(matrixPaMetrics.dir).toBe("ltr");
    expect(matrixPaMetrics.scrollLeft).toBe(0);
    expect(matrixPaMetrics.text).toBe("100000");

    const copyBtnBox = await page.getByTestId("copy-unit-psi").boundingBox();
    const viewport = page.viewportSize();
    expect(copyBtnBox).not.toBeNull();
    expect(copyBtnBox?.x ?? -1).toBeGreaterThanOrEqual(0);
    expect((copyBtnBox?.x ?? 0) + (copyBtnBox?.width ?? 0)).toBeLessThanOrEqual(
      viewport?.width ?? 1280,
    );

    const matrixSearchBox = await page.getByRole("searchbox").first().boundingBox();
    expect(matrixSearchBox?.width ?? 0).toBeGreaterThanOrEqual(200);

    const unitTitleCount = await page.locator("table tbody td button[title]").count();
    expect(unitTitleCount).toBe(0);

    // QA-26: Full precision very long readout (10112 bar -> psi) steps font size down without vertical overflow
    await input.fill("10112");
    const longReadoutMetrics = await readout
      .locator('bdi[dir="ltr"]')
      .first()
      .evaluate((el) => ({
        fontSizePx: Number.parseFloat(window.getComputedStyle(el).fontSize),
        overflowY: window.getComputedStyle(el).overflowY,
        scrollHeight: el.scrollHeight,
        clientHeight: el.clientHeight,
        pageOverflow: document.documentElement.scrollWidth > window.innerWidth,
      }));
    expect(longReadoutMetrics.fontSizePx).toBeLessThanOrEqual(18);
    expect(longReadoutMetrics.overflowY).toBe("hidden");
    expect(longReadoutMetrics.scrollHeight).toBeLessThanOrEqual(
      longReadoutMetrics.clientHeight + 1,
    );
    expect(longReadoutMetrics.pageOverflow).toBe(false);

    // QA-29: Unified source unit dropdown shows symbol + Persian label without JetBrains Mono
    const sourceSelectMetrics = await page.getByTestId("from-unit-select").evaluate((el) => {
      const sel = el as HTMLSelectElement;
      return {
        fontFamily: window.getComputedStyle(sel).fontFamily.toLowerCase(),
        firstOptionText: sel.options[0]?.text ?? "",
      };
    });
    expect(sourceSelectMetrics.firstOptionText).toContain("—");
    expect(sourceSelectMetrics.fontFamily).not.toContain("jetbrains mono");

    // Empty input is neutral (no alert, readout shows —); invalid input shows alert without row shift
    const swapBoxBefore = await page.getByTestId("swap-units-button").boundingBox();
    const toSelectBoxBefore = await page.getByTestId("to-unit-select").boundingBox();
    await input.fill("");
    await expect(page.locator('[role="alert"]')).toHaveCount(0);
    await expect(readout.locator('bdi[dir="ltr"]').first()).toHaveText("—");
    await input.fill("kkjk");
    await expect(page.locator('[role="alert"]')).toBeVisible();
    const swapBoxAfter = await page.getByTestId("swap-units-button").boundingBox();
    const toSelectBoxAfter = await page.getByTestId("to-unit-select").boundingBox();
    expect(Math.abs((swapBoxAfter?.y ?? 0) - (swapBoxBefore?.y ?? 0))).toBeLessThanOrEqual(1);
    expect(Math.abs((toSelectBoxAfter?.y ?? 0) - (toSelectBoxBefore?.y ?? 0))).toBeLessThanOrEqual(
      1,
    );

    await input.fill("25");
    await expect(readout).toContainText("362.594344");

    // Switch to Temperature and enter Persian digits ۱۰۰
    await page.getByTestId("quantity-option-temperature").click();
    await input.fill("۱۰۰");
    const persianFont = await input.evaluate((el) => window.getComputedStyle(el).fontFamily);
    expect(persianFont.toLowerCase()).not.toContain("jetbrains mono");
    await expect(readout.locator('bdi[dir="ltr"]').first()).toContainText("212");

    // Toggle Absolute vs ΔT: 10 °C -> °F is 50 (abs) vs 18 (ΔT), with <bdi dir="ltr"> around (ΔT)
    await input.fill("10");
    await expect(readout).toContainText("50");
    const deltaBtn = page.getByTestId("temp-mode-toggle").getByRole("button", { name: /ΔT/ });
    await expect(deltaBtn.locator('bdi[dir="ltr"]', { hasText: "(ΔT)" })).toBeVisible();
    await deltaBtn.click();
    await expect(readout).toContainText("18");

    expect(externalUrls).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("supports Ctrl+K live quick conversion in EN and FA and opens pre-populated converter on Enter", async ({
    page,
  }) => {
    await page.goto("./");

    // Dashboard shows active status and 10/10 KPI
    await expect(page.getByText(/10\/10|۱۰\/۱۰/).first()).toBeVisible();
    await expect(page.getByText("فعال").first()).toBeVisible();

    // Open Ctrl+K and convert "25 bar to psi"
    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    const combobox = dialog.getByRole("combobox");
    await combobox.fill("25 bar to psi");
    const liveRow = dialog.getByTestId("command-palette-live-result");
    await expect(liveRow).toBeVisible();
    await expect(liveRow).toContainText("≈");
    await expect(liveRow).toContainText("362.594");

    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#\/converter\?/);
    await expect(page.getByTestId("converter-input")).toHaveValue("25");
    await expect(page.getByTestId("converter-readout")).toContainText("362.594");

    // Exact conversion shows "=" and sub-zero temperature shows "(< 0 K)"
    await page.keyboard.press("Control+k");
    const checkDialog = page.getByRole("dialog");
    await checkDialog.getByRole("combobox").fill("50 in to mm");
    await expect(checkDialog.getByTestId("command-palette-live-result")).toContainText("= 1270 mm");

    await checkDialog.getByRole("combobox").fill("-300 C to K");
    await expect(checkDialog.getByTestId("command-palette-live-result")).toContainText("(< 0 K)");

    // Persian quick expression
    await checkDialog.getByRole("combobox").fill("۵۰ اینچ به میلی‌متر");
    const faLiveRow = checkDialog.getByTestId("command-palette-live-result");
    await expect(faLiveRow).toBeVisible();
    await expect(faLiveRow).toContainText("1270");
    await page.keyboard.press("Escape");
  });

  test("persists Dexie history and pinned units across reload", async ({ page }) => {
    await page.goto("./#/converter");

    // Save 25 bar -> psi
    await page.getByTestId("converter-input").fill("25");
    await expect(page.getByTestId("converter-readout")).toContainText("362.594");
    await page.getByTestId("save-history-button").click();
    await expect(page.getByTestId("converter-history-list")).toContainText("25 bar");

    // Pin atm in multi-unit matrix
    const pinAtm = page.getByTestId("pin-unit-atm");
    await pinAtm.click();
    await expect(pinAtm).toHaveAttribute("aria-pressed", "true");

    // Reload page and confirm both persist from Dexie
    await page.reload();
    await expect(page.getByTestId("converter-history-list")).toContainText("25 bar");
    await expect(page.getByTestId("pin-unit-atm")).toHaveAttribute("aria-pressed", "true");

    // Switch to length, then restore history entry back to pressure 25 bar -> psi
    await page.getByTestId("quantity-option-length").click();
    await expect(page.getByTestId("from-unit-select")).toHaveValue("mm");
    await page.getByTestId("converter-history-list").getByRole("button").first().click();
    await expect(page.getByTestId("converter-input")).toHaveValue("25");
    await expect(page.getByTestId("from-unit-select")).toHaveValue("bar");

    // Clear history and confirm empty state
    await page.getByTestId("clear-history-button").click();
    await expect(page.getByTestId("converter-history-list")).toHaveCount(0);
  });

  test("renders cleanly across all 4 styles, Outdoor High-Contrast, FA RTL/EN LTR, and mobile 390x844", async ({
    page,
  }) => {
    await page.goto("./#/converter");

    // Check zero font-mono on Persian text in FA RTL
    const monoPersian = await page.evaluate((reSource) => {
      const re = new RegExp(reSource);
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const bad: string[] = [];
      let node = walker.nextNode();
      while (node) {
        const text = node.textContent?.trim() ?? "";
        const parent = node.parentElement;
        if (text && parent && re.test(text)) {
          const style = window.getComputedStyle(parent);
          if (
            style.display !== "none" &&
            style.visibility !== "hidden" &&
            style.fontFamily.toLowerCase().includes("jetbrains mono")
          ) {
            bad.push(text);
          }
        }
        node = walker.nextNode();
      }
      return bad;
    }, PERSIAN_OR_ARABIC_RE.source);
    expect(monoPersian).toEqual([]);

    // Switch all 4 styles + assert no nested backdrop-filter
    await page.getByTestId("display-controls-trigger").click();
    for (const style of STYLES) {
      await page.getByTestId(`style-option-${style}`).click();
      await expect(page.locator("html")).toHaveAttribute("data-style", style);
      await assertNoNestedBackdropBlur(page);
    }

    // Outdoor High-Contrast: zero active blur & 2px solid borders
    await page.getByTestId("outdoor-contrast-toggle").click();
    const activeBlur = await page.evaluate(() => {
      let count = 0;
      for (const el of document.querySelectorAll<HTMLElement>("*")) {
        const s = window.getComputedStyle(el);
        const bf = s.backdropFilter || s.getPropertyValue("-webkit-backdrop-filter");
        if (bf && bf !== "none") count++;
      }
      return count;
    });
    expect(activeBlur).toBe(0);
    await expect(page.locator(".metra-surface").first()).toHaveCSS("border-top-width", "2px");
    await page.getByTestId("outdoor-contrast-toggle").click();
    await page.keyboard.press("Escape");

    // EN LTR parity: zero Persian leaked into visible UI
    await page.getByTestId("locale-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    const leakedPersian = await page.evaluate((reSource) => {
      const re = new RegExp(reSource);
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const leaks: string[] = [];
      let node = walker.nextNode();
      while (node) {
        const parent = node.parentElement;
        const text = node.textContent?.trim() ?? "";
        if (
          text &&
          parent &&
          re.test(text) &&
          !parent.closest('[data-allow-native-script="true"]')
        ) {
          const style = window.getComputedStyle(parent);
          if (style.display !== "none" && style.visibility !== "hidden") {
            leaks.push(text);
          }
        }
        node = walker.nextNode();
      }
      return leaks;
    }, PERSIAN_OR_ARABIC_RE.source);
    expect(leakedPersian).toEqual([]);

    // Mobile 390x844 ergonomics: zero horizontal overflow and single-line scientific notation
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByTestId("converter-input").fill("1");
    await page.getByTestId("notation-control").getByRole("button", { name: "Scientific" }).click();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);

    const sciCheck = await page.evaluate(() => {
      const cells = Array.from(document.querySelectorAll<HTMLElement>("table td bdi")).filter(
        (el) => /[eE][+-]?\d+/.test(el.textContent ?? ""),
      );
      if (cells.length === 0) return { count: 0, wrapped: 0 };
      let wrapped = 0;
      for (const el of cells) {
        const range = document.createRange();
        range.selectNodeContents(el);
        if (range.getClientRects().length > 1) {
          wrapped++;
        }
      }
      return { count: cells.length, wrapped };
    });
    expect(sciCheck.count).toBeGreaterThan(0);
    expect(sciCheck.wrapped).toBe(0);
  });
});
