import { expect, test } from "@playwright/test";

const PERSIAN_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
const STYLES = ["swiss-precision", "blueprint-cad", "anodized-panel", "prism-glass"] as const;

const ALL_ROUTES = [
  "#/",
  "#/converter",
  "#/materials",
  "#/mechanical",
  "#/instrumentation",
  "#/electrical",
  "#/coatings",
  "#/reference-wiki",
  "#/plant-equipment",
  "#/process-piping",
  "#/workbench",
] as const;

async function assertNoMonoPersian(page: import("@playwright/test").Page) {
  const offenders = await page.evaluate((reSource) => {
    const re = new RegExp(reSource);
    const bad: string[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      const text = node.textContent?.trim() ?? "";
      const parent = node.parentElement;
      if (text && parent && re.test(text)) {
        const style = window.getComputedStyle(parent);
        if (style.display !== "none" && style.visibility !== "hidden") {
          if (style.fontFamily.toLowerCase().includes("jetbrains mono")) {
            bad.push(`${text.slice(0, 40)} (${style.fontFamily})`);
          }
        }
      }
      node = walker.nextNode();
    }
    return bad;
  }, PERSIAN_RE.source);
  expect(offenders).toEqual([]);
}

async function assertNoLeakedPersianInEn(page: import("@playwright/test").Page) {
  const leaks = await page.evaluate((reSource) => {
    const re = new RegExp(reSource);
    const bad: string[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      const text = node.textContent?.trim() ?? "";
      const parent = node.parentElement;
      if (text && parent && re.test(text) && !parent.closest('[data-allow-native-script="true"]')) {
        const style = window.getComputedStyle(parent);
        if (style.display !== "none" && style.visibility !== "hidden") {
          bad.push(text.slice(0, 50));
        }
      }
      node = walker.nextNode();
    }
    return bad;
  }, PERSIAN_RE.source);
  expect(leaks).toEqual([]);
}

test.describe("METRA v2.0 — Phase 7D Production Hub & 10-Module Release Sweep", () => {
  test("renders METRA v2.0 Production Hub, workspace continuity, lazy verification lab, and 4 styles + Outdoor", async ({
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

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("./");

    // 1. Unified v2.0 branding — zero stale v1.0 / نسخه ۱.۰ copy
    await expect(page.getByText("METRA v2.0").first()).toBeVisible();
    await expect(page.locator("footer")).toContainText("METRA v2.0");
    const faBodyText = await page.locator("body").innerText();
    expect(faBodyText).not.toMatch(/METRA[- ]v1\.0|نسخه\s*۱\.۰|\bv1\.0\b/i);

    // 2. 10/10 active module cards + live workspace continuity cards
    await expect(page.getByText(/۱۰\/۱۰|10\/10/).first()).toBeVisible();
    await expect(page.getByTestId("dash-active-project-card")).toBeVisible();
    await expect(page.getByTestId("dash-bookmarks-strip")).toBeVisible();
    await expect(page.locator('[data-testid^="dash-module-card-"]')).toHaveCount(10);

    // 3. Lazy verification panel is collapsed by default (zero demo clutter)
    const verifyToggle = page.getByTestId("dash-verification-toggle");
    await expect(verifyToggle).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByTestId("dataset-tab-switcher")).toHaveCount(0);

    // 4. Quick actions: Ctrl+K, Alt+A, Workbench
    await page.getByTestId("dash-action-search").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);

    await page.getByTestId("dash-action-ai").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);

    await page.getByTestId("dash-action-workbench").click();
    await expect(page).toHaveURL(/#\/workbench/);
    await page.goto("./#/");

    // 5. Expand lazy Metrological Verification Panel & confirm CODATA + 0.1+0.2=0.3
    await page.getByTestId("dash-verification-toggle").click();
    await expect(page.getByTestId("dash-verification-toggle")).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await expect(page.getByTestId("dataset-tab-switcher")).toBeVisible();
    await expect(page.getByText("299792458")).toBeVisible();
    await expect(page.getByText("0.3").first()).toBeVisible();
    await assertNoMonoPersian(page);

    // 6. Switch to EN LTR — zero leaked Persian and zero stale v1.0
    await page.getByTestId("locale-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await assertNoLeakedPersianInEn(page);
    const enBodyText = await page.locator("body").innerText();
    expect(enBodyText).not.toMatch(/METRA[- ]v1\.0|\bv1\.0\b/i);

    // 7. Cycle all 4 visual styles + Light/Dark + Outdoor AAA on Production Dashboard
    await page.getByTestId("display-controls-trigger").click();
    for (const style of STYLES) {
      await page.getByTestId(`style-option-${style}`).click();
      await expect(page.locator("html")).toHaveAttribute("data-style", style);
    }
    await page.getByTestId("outdoor-contrast-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("data-contrast", "outdoor");
    await page.getByTestId("outdoor-contrast-toggle").click();
    await page.keyboard.press("Escape");

    await page.getByTestId("mode-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("data-mode", "light");
    await page.getByTestId("mode-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("data-mode", "dark");

    // 8. A-02: Verify IEC 60364 starter workflow chip lands directly on #/electrical?tab=cables (M-01)
    await page
      .getByTestId("dash-bookmarks-strip")
      .getByRole("button", { name: /IEC 60364/ })
      .click();
    await expect(page).toHaveURL(/#\/electrical\?tab=cables/);
    await expect(page.getByTestId("cbl-method-select")).toBeVisible();

    // 9. A-02: Load sample project, verify active project continuity card & ?tab=export PDF jump
    await page.goto("./#/workbench");
    await page.getByTestId("wb-load-sample-btn").click();
    await expect(page.getByTestId("wb-project-item-MTR-DEMO-01")).toBeVisible();

    await page.goto("./#/");
    const activeCard = page.getByTestId("dash-active-project-card");
    await expect(activeCard).toContainText("MTR-DEMO-01");
    await activeCard.getByRole("button", { name: /PDF \/ XLSX/ }).click();
    await expect(page).toHaveURL(/#\/workbench\?tab=export/);
    await expect(page.getByTestId("iso7200-sheet-preview")).toBeVisible();

    expect(externalUrls).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  for (const vp of [
    { name: "mobile 390x844", width: 390, height: 844 },
    { name: "tablet 768x1024", width: 768, height: 1024 },
  ] as const) {
    test(`passes overflow, fixed header, zero-error, zero-CDN, and BiDi checks across Dashboard + all 10 modules at ${vp.name}`, async ({
      page,
      baseURL,
    }) => {
      const allowedOrigin = new URL(baseURL ?? "http://127.0.0.1:4173/").origin;
      const externalUrls: string[] = [];
      const pageErrors: string[] = [];
      const consoleErrors: string[] = [];

      page.on("request", (req) => {
        const url = req.url();
        if (
          !url.startsWith(allowedOrigin) &&
          !url.startsWith("data:") &&
          !url.startsWith("blob:")
        ) {
          externalUrls.push(url);
        }
      });
      page.on("pageerror", (err) => pageErrors.push(err.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      });

      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const route of ALL_ROUTES) {
        await page.goto(`./${route}`);
        await page.waitForSelector("main", { state: "visible" });
        // Allow lazy module chunk to settle
        await page.waitForTimeout(120);

        const header = page.locator("header").first();
        await expect(header, `Header hidden on ${route} (${vp.name})`).toBeVisible();
        const headerBox = await header.boundingBox();
        expect(headerBox?.y ?? 999, `Header detached on ${route} (${vp.name})`).toBeLessThanOrEqual(
          5,
        );
        expect(
          headerBox?.y ?? -1,
          `Header clipped above top on ${route} (${vp.name})`,
        ).toBeGreaterThanOrEqual(0);

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1,
        );
        expect(overflow, `Horizontal overflow on ${route} (${vp.name})`).toBe(false);

        await assertNoMonoPersian(page);
      }

      expect(externalUrls).toEqual([]);
      expect(pageErrors).toEqual([]);
      expect(consoleErrors).toEqual([]);
    });
  }
});
