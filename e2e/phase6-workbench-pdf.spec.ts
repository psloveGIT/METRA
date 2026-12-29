import fs from "node:fs";
import { expect, type Page, test } from "@playwright/test";

const PERSIAN_RE = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
const STYLES = ["swiss-precision", "blueprint-cad", "anodized-panel", "prism-glass"] as const;

async function assertNoMonoPersian(page: Page): Promise<void> {
  const bad = await page.evaluate((reSrc) => {
    const re = new RegExp(reSrc);
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const out: string[] = [];
    let node = walker.nextNode();
    while (node) {
      const text = node.textContent?.trim() ?? "";
      const parent = node.parentElement;
      if (text && parent && re.test(text)) {
        const s = window.getComputedStyle(parent);
        if (s.display !== "none" && s.visibility !== "hidden") {
          if (s.fontFamily.toLowerCase().includes("jetbrains mono")) {
            out.push(text);
          }
        }
      }
      node = walker.nextNode();
    }
    return out;
  }, PERSIAN_RE.source);
  expect(bad).toEqual([]);
}

async function assertNoLeakedPersianInEn(page: Page): Promise<void> {
  const leaks = await page.evaluate((reSrc) => {
    const re = new RegExp(reSrc);
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const out: string[] = [];
    let node = walker.nextNode();
    while (node) {
      const text = node.textContent?.trim() ?? "";
      const parent = node.parentElement;
      if (text && parent && re.test(text) && !parent.closest('[data-allow-native-script="true"]')) {
        const s = window.getComputedStyle(parent);
        if (s.display !== "none" && s.visibility !== "hidden") {
          out.push(text);
        }
      }
      node = walker.nextNode();
    }
    return out;
  }, PERSIAN_RE.source);
  expect(leaks).toEqual([]);
}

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

test.describe("METRA Phase 6 — MOD-08 Project Workbench, ISO 7200 PDF, Dexie v4 & Offline PWA", () => {
  test("shows 10/10 active modules, METRA v2.0 badge, persists snapshots/bookmarks, and passes 4 styles + Outdoor", async ({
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
    await expect(page.getByText("METRA v2.0").first()).toBeVisible();

    // Save calculation snapshot from MOD-01 Converter into a new project
    await page.goto("./#/converter");
    await expect(page.getByTestId("save-calc-converter")).toBeVisible();

    // Toggle global bookmark from contextual module bar
    await expect(page.getByTestId("global-bookmark-toggle")).toBeVisible();
    await page.getByTestId("global-bookmark-toggle").click();

    await page.getByTestId("save-calc-converter").click();
    await page.getByTestId("save-modal-project-code").fill("MTR-E2E-01");
    await page.getByTestId("save-modal-project-title").fill("Unit 2 Pressure Check");
    await page.getByTestId("save-sheet-note-input").fill("Header line verification");
    await page.getByTestId("confirm-save-sheet-btn").click();
    await page.getByTestId("open-in-workbench-btn").click();

    await expect(page).toHaveURL(/#\/workbench\?tab=projects/);
    await expect(page.getByTestId("wb-project-item-MTR-E2E-01")).toBeVisible();
    await expect(page.getByTestId("wb-project-item-MTR-PRJ-001")).toHaveCount(0);
    await expect(page.getByTestId("wb-saved-sheet-card")).toHaveCount(1);
    // QA-112: Localized MOD-01 mode ("خطی", never raw "linear")
    await expect(page.getByTestId("wb-saved-sheet-card").first()).toContainText("خطی");
    await expect(page.getByTestId("wb-saved-sheet-card").first()).not.toContainText("linear");

    // Save a second snapshot from MOD-04 RTD tab into existing project
    await page.goto("./#/instrumentation?tab=rtd");
    await expect(page.getByTestId("save-calc-rtd")).toBeVisible();
    await page.getByTestId("save-calc-rtd").click();
    await page.getByTestId("confirm-save-sheet-btn").click();
    await page.getByTestId("open-in-workbench-btn").click();
    await expect(page.getByTestId("wb-saved-sheet-card")).toHaveCount(2);

    // Reload page completely and confirm Dexie v4 persistence
    await page.reload();
    await expect(page.getByTestId("wb-project-item-MTR-E2E-01")).toBeVisible();
    await expect(page.getByTestId("wb-saved-sheet-card")).toHaveCount(2);

    // Verify all 4 signature styles + Outdoor High-Contrast without nested backdrop blur
    for (const style of STYLES) {
      await page.evaluate((s) => document.documentElement.setAttribute("data-style", s), style);
      await assertNoNestedBackdropBlur(page);
    }
    await page.evaluate(() => document.documentElement.setAttribute("data-contrast", "outdoor"));
    await assertNoNestedBackdropBlur(page);
    await page.evaluate(() => {
      document.documentElement.setAttribute("data-contrast", "standard");
      document.documentElement.setAttribute("data-style", "swiss-precision");
    });

    // Bookmarks tab persists the bookmarked MOD-01 route with localized module filter label
    await page
      .getByTestId("workbench-tabs")
      .getByRole("button", { name: /نشانک‌ها|Bookmarks/ })
      .click();
    await expect(page.getByTestId("wb-bookmark-card")).toHaveCount(1);
    await assertNoMonoPersian(page);

    // Backup tab KPI readouts localized in FA without font-mono Persian
    await page
      .getByTestId("workbench-tabs")
      .getByRole("button", { name: /پشتیبان|Backup/ })
      .click();
    await assertNoMonoPersian(page);

    // Switch to EN LTR and verify zero leaked Persian
    await page.getByTestId("locale-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await assertNoLeakedPersianInEn(page);

    expect(externalUrls).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("renders ISO 7200 FA/EN/Bilingual preview, downloads real PDF, and verifies JSON delete+restore round-trip", async ({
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

    await page.goto("./#/workbench");
    await page.getByTestId("wb-load-sample-btn").click();
    await expect(page.getByTestId("wb-project-item-MTR-DEMO-01")).toHaveCount(1);
    // QA-31: Sample project loads Persian title in FA mode
    await expect(page.getByTestId("wb-project-item-MTR-DEMO-01")).toContainText("پکیج آب تغذیه");
    await expect(page.getByTestId("wb-saved-sheet-card")).toHaveCount(4);

    // Clicking Load Sample again selects existing project instead of duplicating MTR-DEMO-01
    await page.getByTestId("wb-load-sample-btn").click();
    await expect(page.getByTestId("wb-project-item-MTR-DEMO-01")).toHaveCount(1);

    // Switch to PDF Export tab
    await page.getByTestId("workbench-tabs").getByRole("button", { name: /PDF/ }).click();
    const preview = page.getByTestId("iso7200-sheet-preview");
    await expect(preview).toBeVisible();
    await expect(preview).toHaveAttribute("dir", "rtl");
    await expect(preview).toContainText("چندرشته‌ای");
    // QA-30 & QA-32: Distinct bordered sub-cards & aligned METRA v2.0 header
    await expect(preview.getByText("METRA v2.0").first()).toBeVisible();
    await expect(preview.locator("div.border-slate-200").first()).toBeVisible();
    await expect(preview.locator("div.border-blue-200\\/80").first()).toBeVisible();
    // QA-33: Report option checkboxes stay on a single row on desktop
    const optionYs = await page
      .locator('label:has(input[type="checkbox"])')
      .evaluateAll((els) => els.slice(0, 3).map((el) => el.getBoundingClientRect().y));
    if (optionYs.length === 3) {
      expect(Math.max(...optionYs) - Math.min(...optionYs)).toBeLessThanOrEqual(4);
    }

    // Toggle EN LTR and Bilingual preview
    await page
      .getByTestId("pdf-lang-toggle")
      .getByRole("button", { name: /English/ })
      .click();
    await expect(preview).toHaveAttribute("dir", "ltr");
    await expect(preview).toContainText("Prepared By");
    await page
      .getByTestId("pdf-lang-toggle")
      .getByRole("button", { name: /دوزبانه|Bilingual/ })
      .click();
    await expect(preview).toContainText("Engineering Calculation Sheet");
    await expect(preview).toContainText("ورودی‌ها");
    await expect(preview).toContainText("نتایج");
    await expect(preview).toContainText("تصویب‌کننده");

    // Trigger real offline PDF binary download
    const downloadPromise = page.waitForEvent("download");
    await page.getByTestId("workbench-download-pdf-btn").click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.pdf$/i);

    const tmpPath = await download.path();
    expect(tmpPath).not.toBeNull();
    if (tmpPath) {
      const bytes = fs.readFileSync(tmpPath);
      expect(bytes.byteLength).toBeGreaterThan(2000);
      expect(bytes.subarray(0, 7).toString("ascii")).toBe("%PDF-1.");
    }
    await expect(page.getByTestId("workbench-pdf-status")).toBeVisible();

    // Backup tab: export JSON + reject invalid JSON upload
    await page
      .getByTestId("workbench-tabs")
      .getByRole("button", { name: /پشتیبان|Backup/ })
      .click();

    const jsonDownloadPromise = page.waitForEvent("download");
    await page.getByTestId("workbench-export-json-btn").click();
    const jsonDownload = await jsonDownloadPromise;
    expect(jsonDownload.suggestedFilename()).toMatch(/\.json$/i);
    const jsonPath = await jsonDownload.path();
    expect(jsonPath).not.toBeNull();
    const exportedBuffer = jsonPath ? fs.readFileSync(jsonPath) : Buffer.alloc(0);

    await page.getByTestId("workbench-import-json-input").setInputFiles({
      name: "broken.json",
      mimeType: "application/json",
      buffer: Buffer.from("{not-valid-json"),
    });
    await expect(page.getByTestId("workbench-import-error")).toBeVisible();

    // Delete MTR-DEMO-01 and verify full restore round-trip from exported JSON
    await page
      .getByTestId("workbench-tabs")
      .getByRole("button", { name: /پروژه‌ها|Projects/ })
      .click();
    await page.getByRole("button", { name: /حذف پروژه|Delete Project/ }).click();
    await page.getByRole("button", { name: /تأیید حذف|Confirm Delete/ }).click();
    await expect(page.getByTestId("wb-project-item-MTR-DEMO-01")).toHaveCount(0);

    await page
      .getByTestId("workbench-tabs")
      .getByRole("button", { name: /پشتیبان|Backup/ })
      .click();
    await page.getByTestId("workbench-import-json-input").setInputFiles({
      name: "restore.json",
      mimeType: "application/json",
      buffer: exportedBuffer,
    });
    await expect(page.getByTestId("workbench-import-success")).toBeVisible();

    await page
      .getByTestId("workbench-tabs")
      .getByRole("button", { name: /پروژه‌ها|Projects/ })
      .click();
    await expect(page.getByTestId("wb-project-item-MTR-DEMO-01")).toHaveCount(1);
    await expect(page.getByTestId("wb-saved-sheet-card")).toHaveCount(4);

    expect(externalUrls).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("normalizes Persian-digit saves, passes Ctrl+K non-collision matrix, and fits 390x844 mobile", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("./");
    await expect(page.getByText(/10\/10|۱۰\/۱۰/).first()).toBeVisible();
    const dialog = page.getByRole("dialog");

    for (const [query, expected] of [
      ["workbench", "MOD-08"],
      ["pdf", "ISO 7200"],
      ["bookmark", "BOOKMARK|MOD-08"],
      ["backup", "DEXIE v5"],
      ["23224 CC/W33", "23224"],
      ["32010 X", "32010"],
      ["25 bar to psi", "362.59"],
      ["316L", "316L"],
      ["RAL 7035", "Light Grey|طوسی روشن"],
      ["N06625", "Inconel 625"],
    ] as const) {
      await page.keyboard.press("Control+k");
      await expect(dialog).toBeVisible();
      await dialog.getByRole("combobox").fill(query);
      await expect(dialog.getByText(new RegExp(expected, "i")).first()).toBeVisible();
      await page.keyboard.press("Escape");
    }

    // Type Persian digits "۵۰" in MOD-03 ISO 286, save to project, verify zero font-mono Persian & EN leak
    await page.goto("./#/mechanical?tab=iso286");
    await page.getByTestId("iso286-diameter-input").fill("۵۰");
    await page.getByTestId("save-calc-iso286").click();
    await page.getByTestId("save-modal-project-code").fill("MTR-FA-01");
    await page.getByTestId("save-modal-project-title").fill("ISO 286 Persian Digit Test");
    await page.getByTestId("confirm-save-sheet-btn").click();
    await page.getByTestId("open-in-workbench-btn").click();

    await expect(page.getByTestId("wb-saved-sheet-card")).toHaveCount(1);
    await assertNoMonoPersian(page);
    await page.getByTestId("locale-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await assertNoLeakedPersianInEn(page);

    // Mobile 390x844 zero horizontal overflow across all 4 MOD-08 tabs
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("./#/workbench");
    await page.getByTestId("wb-load-sample-btn").click();

    const tabs = page.getByTestId("workbench-tabs").getByRole("button");
    const tabCount = await tabs.count();
    expect(tabCount).toBe(4);
    for (let i = 0; i < tabCount; i++) {
      await tabs.nth(i).click();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflow).toBe(false);
    }

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("serves MOD-08 cleanly on true offline reload after Service Worker activates", async ({
    page,
    context,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("./");

    // Strictly require active Service Worker support (no silent skip)
    const swSupported = await page.evaluate(async () => {
      if (!("serviceWorker" in navigator)) return false;
      const reg = await navigator.serviceWorker.ready;
      return Boolean(reg.active);
    });
    expect(swSupported).toBe(true);

    await page.reload();
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, {
      timeout: 10_000,
    });

    // Save a project while online so we verify offline Dexie + SW together
    await page.goto("./#/workbench");
    await page.getByTestId("wb-load-sample-btn").click();
    await expect(page.getByTestId("wb-project-item-MTR-DEMO-01")).toBeVisible();

    // Force a real offline reload through the Service Worker
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByText("MOD-08")).toBeVisible();
    await expect(page.getByTestId("workbench-tabs")).toBeVisible();
    await expect(page.getByTestId("wb-project-item-MTR-DEMO-01")).toBeVisible();
    await context.setOffline(false);

    expect(pageErrors).toEqual([]);
  });
});
