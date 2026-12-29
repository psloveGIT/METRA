import { expect, type Page, test } from "@playwright/test";

const PERSIAN_OR_ARABIC_RE = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;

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

test.describe("METRA Standards Expansion & Built-in Help E2E", () => {
  test("auto-discovers MOD-09 between Phase 5 and Phase 6 and supports Ctrl+K navigation", async ({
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

    await page.goto("./");
    await expect(page.getByText(/10\/10|۱۰\/۱۰/).first()).toBeVisible();

    // Check module ordering in desktop sidebar: MOD-07 (P5) < MOD-09 (P5.5) < MOD-08 (P6)
    const navOrder = await page.evaluate(() => {
      const labels = Array.from(document.querySelectorAll("aside nav button")).map(
        (btn) => btn.textContent?.trim() ?? "",
      );
      return {
        wikiIdx: labels.findIndex(
          (t) => t.includes("دانشنامه مرجع") || t.includes("Reference Wiki"),
        ),
        plantIdx: labels.findIndex(
          (t) => t.includes("تجهیزات فرآیندی") || t.includes("Plant & Power"),
        ),
        workbenchIdx: labels.findIndex(
          (t) => t.includes("میزکار پروژه") || t.includes("Project Workbench"),
        ),
      };
    });
    expect(navOrder.wikiIdx).toBeGreaterThan(-1);
    expect(navOrder.plantIdx).toBeGreaterThan(navOrder.wikiIdx);
    expect(navOrder.workbenchIdx).toBeGreaterThan(navOrder.plantIdx);

    // Search TEMA via Ctrl+K and navigate to MOD-09
    await page.keyboard.press("Control+k");
    const palette = page.getByRole("dialog");
    await expect(palette).toBeVisible();
    await palette.getByRole("combobox").fill("TEMA");
    await expect(palette.getByText("MOD-09")).toBeVisible();
    await page.keyboard.press("Enter");

    await expect(page).toHaveURL(/#\/plant-equipment(\?.*)?$/);
    await expect(page.getByText("MOD-09")).toBeVisible();
    await expect(page.getByTestId("plant-standards-strip")).toBeVisible();
    await assertNoMonoPersian(page);

    // Switch to EN LTR and verify zero Persian leaked
    await page.getByTestId("locale-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.getByText("Process, Power-Plant & Factory Equipment")).toBeVisible();
    await assertNoLeakedPersianInEn(page);

    expect(externalUrls).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("lazily displays collapsible StandardBadge help panels across Dashboard, MOD-09, and MOD-04", async ({
    page,
  }) => {
    // 1. Dashboard CODATA badge (inside lazy Metrological Verification Panel)
    await page.goto("./");
    await page.getByTestId("dash-verification-toggle").click();
    await page
      .getByRole("button", { name: /CODATA Recommended Values/ })
      .first()
      .click();
    const codataModal = page.getByRole("dialog");
    await expect(codataModal).toBeVisible();
    const helpPanel = codataModal.getByTestId("standard-help-panel");
    await expect(helpPanel).toBeVisible();
    await expect(helpPanel).toContainText("CODATA");
    await expect(helpPanel).toContainText("299792458");
    await assertNoNestedBackdropBlur(page);
    await assertNoMonoPersian(page);

    // Verify collapse and expand toggle
    const toggle = codataModal.getByTestId("standard-help-toggle");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");

    // 2. MOD-09 badges: TEMA, API 610, IAPWS-IF97
    await page.goto("./#/plant-equipment");
    const mod9Cases = [
      { button: /TEMA Standards/, expected: "TEMA AES" },
      { button: /API 610/, expected: "API 650" },
      { button: /IAPWS-IF97/, expected: "IAPWS-IF97 (Region 4)" },
    ] as const;

    for (const tc of mod9Cases) {
      await page.getByRole("button", { name: tc.button }).first().click();
      const modal = page.getByRole("dialog");
      await expect(modal.getByTestId("standard-help-panel")).toBeVisible();
      await expect(modal.getByTestId("standard-help-panel")).toContainText(tc.expected);
      await assertNoMonoPersian(page);
      await page.keyboard.press("Escape");
    }

    // 3. MOD-04 specialized pattern routing: IEC 60529 -> IP, IEC 60079 -> ATEX/IECEx
    await page.goto("./#/instrumentation");
    await page
      .getByRole("button", { name: /IEC 60529/ })
      .first()
      .click();
    const ipModal = page.getByRole("dialog");
    await expect(ipModal.getByTestId("standard-help-panel")).toContainText("IP (IEC 60529)");
    await expect(ipModal.getByTestId("standard-help-panel")).toContainText("IP69K");
    await page.keyboard.press("Escape");

    await page
      .getByRole("button", { name: /IEC 60079 Series/ })
      .first()
      .click();
    const atexModal = page.getByRole("dialog");
    await expect(atexModal.getByTestId("standard-help-panel")).toContainText("ATEX / IECEx");
    await expect(atexModal.getByTestId("standard-help-panel")).toContainText("Ex db IIC T4 Gb");
    await page.keyboard.press("Escape");

    // 3b. QA-34: MOD-02 PREN badge shows localized Persian notesFa and true subscripts (no raw PREN_W)
    await page.goto("./#/materials");
    await page.getByTestId("materials-tab-switcher").getByRole("button", { name: /PREN/ }).click();
    await page
      .getByRole("button", { name: /NACE MR0175/ })
      .first()
      .click();
    const prenModal = page.getByRole("dialog");
    await expect(prenModal).toBeVisible();
    const prenModalText = await prenModal.innerText();
    expect(prenModalText).not.toContain("PREN_W");
    expect(prenModalText).toContain("مقاومت به خوردگی حفره‌ای");
    await assertNoMonoPersian(page);
    await page.keyboard.press("Escape");

    // 4. EN LTR mode on modal help panel: zero Persian text leaked
    await page.goto("./#/instrumentation");
    await page.getByTestId("locale-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await page
      .getByRole("button", { name: /IEC 60529/ })
      .first()
      .click();
    await expect(page.getByRole("dialog").getByTestId("standard-help-panel")).toContainText(
      "Ingress Protection (IP) Code",
    );
    await assertNoLeakedPersianInEn(page);
    await page.keyboard.press("Escape");

    // 5. Mobile 390x844 + Outdoor High-Contrast check with open modal help panel
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByTestId("display-controls-trigger").click();
    await page.getByTestId("outdoor-contrast-toggle").click();
    await page.keyboard.press("Escape");

    await page.goto("./#/plant-equipment");
    await page
      .getByRole("button", { name: /TEMA Standards/ })
      .first()
      .click();
    await expect(page.getByRole("dialog").getByTestId("standard-help-panel")).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
    await page.keyboard.press("Escape");
  });
});
