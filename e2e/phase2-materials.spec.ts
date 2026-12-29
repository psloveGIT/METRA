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

async function assertNoMonoPersian(page: Page): Promise<void> {
  const bad = await page.evaluate((reSource) => {
    const re = new RegExp(reSource);
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const violations: string[] = [];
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
          violations.push(`${text} (${style.fontFamily})`);
        }
      }
      node = walker.nextNode();
    }
    return violations;
  }, PERSIAN_OR_ARABIC_RE.source);
  expect(bad).toEqual([]);
}

async function assertNoLeakedPersianInEn(page: Page): Promise<void> {
  const leaks = await page.evaluate((reSource) => {
    const re = new RegExp(reSource);
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const found: string[] = [];
    let node = walker.nextNode();
    while (node) {
      const parent = node.parentElement;
      const text = node.textContent?.trim() ?? "";
      if (text && parent && re.test(text) && !parent.closest('[data-allow-native-script="true"]')) {
        const style = window.getComputedStyle(parent);
        if (style.display !== "none" && style.visibility !== "hidden") {
          found.push(text);
        }
      }
      node = walker.nextNode();
    }
    return found;
  }, PERSIAN_OR_ARABIC_RE.source);
  expect(leaks).toEqual([]);
}

test.describe("METRA Phase 2 — MOD-02 Materials, Metallurgy & ASTM E140 E2E", () => {
  test("explores materials by cross-standard codes, inspects detail modal, and compares cross-locale with zero leaks", async ({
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

    await page.goto("./#/materials");
    await expect(page.getByText("MOD-02")).toBeVisible();
    await assertNoMonoPersian(page);

    const searchBox = page.getByRole("searchbox");

    // Cross-standard lookup: 1.4404 -> AISI 316L
    await searchBox.fill("1.4404");
    await expect(page.getByTestId("inspect-grade-aisi-316l")).toBeVisible();

    // Cross-standard lookup: ISIRI 3132 -> S235JR
    await searchBox.fill("ISIRI 3132");
    await expect(page.getByTestId("inspect-grade-en-s235jr")).toBeVisible();

    // Cross-standard lookup: P91 -> ASTM A335 P91
    await searchBox.fill("P91");
    await expect(page.getByTestId("inspect-grade-astm-a335-p91")).toBeVisible();

    // Inspect AISI 316L Detail Sheet & verify nested StandardBadge Escape stack
    await searchBox.fill("316L");
    await page.getByTestId("inspect-grade-aisi-316l").click();
    const modal = page.getByTestId("material-detail-modal");
    await expect(modal).toBeVisible();
    await expect(modal).toContainText("S31603");
    await expect(modal).toContainText("1.4404");
    await expect(modal).toContainText("SUS316L");
    await expect(modal).toContainText("NACE MR0175");
    await modal.getByRole("button", { name: /ASTM A240/ }).click();
    await expect(page.getByTestId("standard-help-panel")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("standard-help-panel")).toHaveCount(0);
    await expect(modal).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(modal).toHaveCount(0);

    // Add AISI 316L (metallic alloy) and NBR (elastomer) to ComparisonDrawer
    await page
      .getByRole("row", { name: /AISI 316L/ })
      .getByRole("button", { name: /افزودن به مقایسه|Add to comparison/ })
      .click();
    await searchBox.fill("NBR");
    await page
      .getByRole("row", { name: /NBR \(Nitrile\)/ })
      .getByRole("button", { name: /افزودن به مقایسه|Add to comparison/ })
      .click();

    await page.getByTestId("open-compare-from-materials").click();
    const drawer = page.getByRole("dialog");
    await expect(drawer).toBeVisible();
    // QA-35: Wide desktop ComparisonDrawer & localized Persian footer counter (۲ / ۳)
    const drawerPanelBox = await drawer.locator(".metra-overlay-panel").boundingBox();
    expect(drawerPanelBox?.width ?? 0).toBeGreaterThanOrEqual(600);
    await expect(drawer).toContainText("۲ / ۳");
    await expect(drawer).toContainText("AISI 316L");
    await expect(drawer).toContainText("NBR (Nitrile)");
    await drawer.getByRole("checkbox").check();
    await expect(drawer).toContainText("S31603");
    await expect(drawer).toContainText("—");

    // Switch FA -> EN and verify ZERO Persian leaked inside drawer & page
    await page.keyboard.press("Escape");
    await page.getByTestId("locale-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await page.getByTestId("open-compare-from-materials").click();
    const enDrawer = page.getByRole("dialog");
    await expect(enDrawer).toBeVisible();
    const drawerText = await enDrawer.innerText();
    expect(PERSIAN_OR_ARABIC_RE.test(drawerText)).toBe(false);
    await page.keyboard.press("Escape");
    await assertNoLeakedPersianInEn(page);

    expect(externalUrls).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("converts ASTM E140 hardness (Tables 1, 1B, 2/3, Persian digits, neutral empty, single alert) and calculates PREN & CE/Pcm", async ({
    page,
  }) => {
    await page.goto("./#/materials");

    // Hardness tab (Table 1 HRC)
    await page.getByTestId("materials-tab-switcher").getByRole("button", { name: /E140/ }).click();
    const hInput = page.getByTestId("hardness-input");
    await hInput.fill("30");
    await expect(page.getByTestId("hardness-readout-HV")).toContainText("302");
    await expect(page.getByTestId("hardness-readout-HBW")).toContainText("286");
    await expect(page.getByTestId("hardness-readout-utsMpa")).toContainText("950");

    // Persian digits ۵۰ HRC (non-mono font check)
    await hInput.fill("۵۰");
    const fontFamily = await hInput.evaluate((el) => window.getComputedStyle(el).fontFamily);
    expect(fontFamily.toLowerCase()).not.toContain("jetbrains mono");
    await expect(page.getByTestId("hardness-readout-HV")).toContainText("513");
    await expect(page.getByTestId("hardness-readout-HBW")).toContainText("481");
    await expect(page.getByTestId("hardness-readout-utsMpa")).toContainText("1760");

    // Neutral empty input (no red border, no alert)
    await hInput.fill("");
    await expect(page.locator('[role="alert"]')).toHaveCount(0);
    await expect(hInput).not.toHaveAttribute("aria-invalid", "true");
    await expect(page.getByTestId("hardness-readout-HV")).toContainText("—");

    // Out-of-range check (no silent extrapolation & SINGLE alert element)
    await hInput.fill("75");
    await expect(page.locator('[role="alert"]')).toHaveCount(1);
    await expect(page.getByTestId("hardness-readout-HV")).toContainText("—");

    // Table 1B HRB: 80 HRB -> 150 HV / 150 HBW / 495 MPa
    await page.getByTestId("hardness-table-toggle").getByRole("button", { name: /1B|۱B/ }).click();
    await hInput.fill("80");
    await expect(page.getByTestId("hardness-readout-HV")).toContainText("150");
    await expect(page.getByTestId("hardness-readout-HBW")).toContainText("150");
    await expect(page.getByTestId("hardness-readout-utsMpa")).toContainText("495");

    // Tables 2 & 3 Austenitic Stainless: 30 HRC -> 311 HV / HBW omitted above 100 HRB
    await page
      .getByTestId("hardness-table-toggle")
      .getByRole("button", { name: /جداول ۲ و ۳|Tables 2 & 3/ })
      .click();
    await page.getByTestId("hardness-scale-select").selectOption("HRC");
    await hInput.fill("30");
    await expect(page.getByTestId("hardness-readout-HV")).toContainText("311");
    await expect(page.getByTestId("hardness-readout-HBW")).toContainText("—");
    // QA-37 & QA-38: Austenitic UTS caption explains ASTM E140 Tables 2 & 3; matching preset highlighted
    await expect(page.getByTestId("hardness-readout-utsMpa")).toContainText(
      /منتشر نشده|Not published/,
    );
    await expect(page.getByRole("button", { name: "30 HRC" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    // Calculators tab: PREN & CE/Pcm + neutral empty inputs
    await page.getByTestId("materials-tab-switcher").getByRole("button", { name: /PREN/ }).click();
    await page.getByTestId("pren-grade-select").selectOption("duplex-2205");
    await expect(page.getByTestId("pren-readout")).toContainText("35.78");
    await page.getByTestId("pren-grade-select").selectOption("super-duplex-2507");
    await expect(page.getByTestId("pren-readout")).toContainText("42.68");

    // QA-40 & QA-41: Manual edit switches dropdown to "custom"; invalid W keeps Save button visible & disabled
    await page.getByTestId("pren-w-input").fill("545254");
    await expect(page.getByTestId("pren-grade-select")).toHaveValue("custom");
    await expect(page.getByTestId("save-calc-pren")).toBeVisible();
    await expect(page.getByTestId("save-calc-pren")).toHaveAttribute("aria-disabled", "true");
    await page.getByTestId("pren-w-input").fill("0");

    // PREN empty required input is neutral
    await page.getByTestId("pren-cr-input").fill("");
    await expect(page.getByTestId("pren-cr-input")).not.toHaveAttribute("aria-invalid", "true");
    await expect(page.getByTestId("pren-readout")).toContainText("—");
    await expect(page.locator('[role="alert"]')).toHaveCount(0);

    await page.getByTestId("ce-grade-select").selectOption("api-5l-x65");
    await expect(page.getByTestId("ce-iiw-readout")).toContainText("0.382");
    await expect(page.getByTestId("ce-pcm-readout")).toContainText("0.185");

    // CE empty required input is neutral
    await page.getByTestId("ce-c-input").fill("");
    await expect(page.getByTestId("ce-c-input")).not.toHaveAttribute("aria-invalid", "true");
    await expect(page.getByTestId("ce-iiw-readout")).toContainText("—");
    await expect(page.locator('[role="alert"]')).toHaveCount(0);
  });

  test("supports Ctrl+K quick lookup, all 4 styles + Outdoor contrast, and mobile 390x844 layout", async ({
    page,
  }) => {
    await page.goto("./");
    await expect(page.getByText(/10\/10|۱۰\/۱۰/).first()).toBeVisible();

    const dialog = page.getByRole("dialog");

    // Ctrl+K -> 316L -> quick grade lookup
    await page.keyboard.press("Control+k");
    await dialog.getByRole("combobox").fill("316L");
    await expect(dialog.getByText("AISI 316L").first()).toBeVisible();
    await page.keyboard.press("Escape");

    // Ctrl+K -> A106B -> quick grade lookup
    await page.keyboard.press("Control+k");
    await dialog.getByRole("combobox").fill("A106B");
    await expect(dialog.getByText("ASTM A106 Gr. B").first()).toBeVisible();
    await page.keyboard.press("Escape");

    // Ctrl+K -> 30 HRC to MPa -> live UTS readout
    await page.keyboard.press("Control+k");
    await dialog.getByRole("combobox").fill("30 HRC to MPa");
    await expect(dialog.getByTestId("command-palette-live-result")).toContainText("950 MPa");
    await page.keyboard.press("Escape");

    // Ctrl+K -> 90 HRC to HBW -> out-of-range advisory
    await page.keyboard.press("Control+k");
    await dialog.getByRole("combobox").fill("90 HRC to HBW");
    await expect(dialog.getByTestId("command-palette-live-result")).toContainText("20–68 HRC");
    await page.keyboard.press("Escape");

    // Ctrl+K -> 25 bar to psi -> MOD-01 still converts cleanly
    await page.keyboard.press("Control+k");
    await dialog.getByRole("combobox").fill("25 bar to psi");
    await expect(dialog.getByTestId("command-palette-live-result")).toContainText("362.59");
    await page.keyboard.press("Escape");

    // Ctrl+K -> 2h to min -> no spurious materials match (MOD-01 has no time quantity)
    await page.keyboard.press("Control+k");
    await dialog.getByRole("combobox").fill("2h to min");
    await expect(dialog.getByTestId("command-palette-live-result")).toHaveCount(0);
    await page.keyboard.press("Escape");

    // Ctrl+K -> 1.4404 -> jumps to AISI 316L detail sheet
    await page.keyboard.press("Control+k");
    await dialog.getByRole("combobox").fill("1.4404");
    await expect(dialog.getByText("AISI 316L").first()).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#\/materials\?grade=aisi-316l/);
    await expect(page.getByTestId("material-detail-modal")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("material-detail-modal")).toHaveCount(0);

    // Ctrl+K -> 55 HRC to HBW -> live ASTM E140 readout
    await page.keyboard.press("Control+k");
    await dialog.getByRole("combobox").fill("55 HRC to HBW");
    await expect(dialog.getByTestId("command-palette-live-result")).toContainText("560 HBW");
    await page.keyboard.press("Escape");

    // Cycle all 4 visual styles + Outdoor High-Contrast
    await page.getByTestId("display-controls-trigger").click();
    for (const style of STYLES) {
      await page.getByTestId(`style-option-${style}`).click();
      await expect(page.locator("html")).toHaveAttribute("data-style", style);
      await assertNoNestedBackdropBlur(page);
    }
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

    // Mobile 390x844 ergonomics across all 3 tabs
    await page.setViewportSize({ width: 390, height: 844 });
    const tabBtns = page.getByTestId("materials-tab-switcher").getByRole("button");
    const count = await tabBtns.count();
    expect(count).toBe(3);
    for (let i = 0; i < count; i++) {
      await tabBtns.nth(i).click();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflow).toBe(false);
    }
  });
});
