import { expect, type Page, test } from "@playwright/test";

const PERSIAN_OR_ARABIC_RE = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
const STYLES = ["swiss-precision", "blueprint-cad", "anodized-panel", "prism-glass"] as const;

async function assertNoNestedBackdropBlur(page: Page): Promise<void> {
  const nestedCount = await page.evaluate(() => {
    let violations = 0;
    const all = document.querySelectorAll<HTMLElement>("*");
    for (const el of all) {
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

test.describe("METRA Phase 0 — Zero-CDN, 4 Styles, BiDi, PWA & Mobile E2E", () => {
  test("enforces zero external network origins and zero console errors across interactions", async ({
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
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto("./");
    await expect(page.locator("html")).toHaveAttribute("data-style", "swiss-precision");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    await page.getByTestId("display-controls-trigger").click();
    for (const style of STYLES) {
      await page.getByTestId(`style-option-${style}`).click();
    }
    await page.getByTestId("outdoor-contrast-toggle").click();
    await page.getByTestId("outdoor-contrast-toggle").click();
    await page.keyboard.press("Escape");

    // QA-28: CommandPalette modal has comfortable desktop width (>= 640px)
    await page.keyboard.press("Control+k");
    const palettePanel = page.getByRole("dialog").locator(".metra-overlay-panel");
    await expect(palettePanel).toBeVisible();
    const paletteBox = await palettePanel.boundingBox();
    expect(paletteBox?.width ?? 0).toBeGreaterThanOrEqual(640);
    await page.keyboard.press("Escape");

    await page.getByTestId("locale-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    expect(externalUrls).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("switches all 4 styles, Light/Dark, and Prism Glass controls without nested backdrop-filter", async ({
    page,
  }) => {
    await page.goto("./");

    const initialFavicon = await page.locator("#metra-favicon").getAttribute("href");
    expect(initialFavicon).toBeTruthy();

    await page.getByTestId("display-controls-trigger").click();

    for (const style of STYLES) {
      await page.getByTestId(`style-option-${style}`).click();
      await expect(page.locator("html")).toHaveAttribute("data-style", style);
      await assertNoNestedBackdropBlur(page);
    }

    // Dynamic favicon updates when switching to blueprint-cad
    await page.getByTestId("style-option-blueprint-cad").click();
    const updatedFavicon = await page.locator("#metra-favicon").getAttribute("href");
    expect(updatedFavicon).toContain("data:image/svg+xml");
    expect(updatedFavicon).not.toBe(initialFavicon);

    // Prism Glass intensity slider and Glass switch toggle
    await page.getByTestId("style-option-prism-glass").click();
    await expect(page.locator("html")).toHaveAttribute("data-glass", "on");
    await assertNoNestedBackdropBlur(page);

    await page.getByTestId("glass-intensity-slider").fill("35");
    await page.getByTestId("glass-off-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("data-glass", "off");

    // Light/Dark toggle
    await page.keyboard.press("Escape");
    await page.getByTestId("mode-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("data-mode", "light");
    await page.getByTestId("mode-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("data-mode", "dark");
  });

  test("enforces Outdoor High-Contrast over Glass OFF, disables sliders, and applies Eye-Care filter", async ({
    page,
  }) => {
    await page.goto("./");
    await page.getByTestId("display-controls-trigger").click();
    await page.getByTestId("style-option-prism-glass").click();
    await page.getByTestId("eyecare-slider").fill("45");

    const alpha = await page.evaluate(() =>
      window.getComputedStyle(document.documentElement).getPropertyValue("--eyecare-alpha").trim(),
    );
    expect(Number(alpha)).toBeCloseTo(0.45, 2);

    const eyeCareBlendMode = await page.evaluate(() => {
      const overlay = document.getElementById("metra-eyecare-overlay");
      return overlay ? window.getComputedStyle(overlay).mixBlendMode : "";
    });
    expect(eyeCareBlendMode).toBe("multiply");

    // Turn Glass OFF first to verify Outdoor High-Contrast is NOT overridden by prism-glass Glass OFF
    await page.getByTestId("glass-off-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("data-glass", "off");

    await page.getByTestId("outdoor-contrast-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("data-contrast", "outdoor");

    await expect(page.getByTestId("glass-off-toggle")).toBeDisabled();
    await expect(page.getByTestId("glass-intensity-slider")).toBeDisabled();
    await expect(page.getByTestId("eyecare-slider")).toBeDisabled();

    const activeBlurCount = await page.evaluate(() => {
      let count = 0;
      for (const el of document.querySelectorAll<HTMLElement>("*")) {
        const s = window.getComputedStyle(el);
        const bf = s.backdropFilter || s.getPropertyValue("-webkit-backdrop-filter");
        if (bf && bf !== "none") count++;
      }
      return count;
    });
    expect(activeBlurCount).toBe(0);

    const darkBg = await page.evaluate(
      () => window.getComputedStyle(document.body).backgroundColor,
    );
    expect(darkBg).toBe("rgb(0, 0, 0)");
    await expect(page.locator(".metra-surface").first()).toHaveCSS(
      "background-color",
      "rgb(0, 0, 0)",
    );

    // Switch to light mode while keeping Glass OFF + Outdoor High-Contrast ON
    await page.keyboard.press("Escape");
    await page.getByTestId("mode-toggle").click();
    const lightBg = await page.evaluate(
      () => window.getComputedStyle(document.body).backgroundColor,
    );
    expect(lightBg).toBe("rgb(255, 255, 255)");
    await expect(page.locator(".metra-surface").first()).toHaveCSS(
      "background-color",
      "rgb(255, 255, 255)",
    );
  });

  test("maintains strict FA RTL / EN LTR parity, zero font-mono on Persian text, and UnitInput Persian digits", async ({
    page,
  }) => {
    await page.goto("./");
    await expect(page.locator("html")).toHaveAttribute("lang", "fa");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    const monoPersianViolations = await page.evaluate((reSource) => {
      const re = new RegExp(reSource);
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const bad: string[] = [];
      let node = walker.nextNode();
      while (node) {
        const text = node.textContent?.trim() ?? "";
        const parent = node.parentElement;
        if (text && parent && re.test(text)) {
          const style = window.getComputedStyle(parent);
          if (style.display !== "none" && style.visibility !== "hidden") {
            if (style.fontFamily.toLowerCase().includes("jetbrains mono")) {
              bad.push(`${text} (${style.fontFamily})`);
            }
          }
        }
        node = walker.nextNode();
      }
      return bad;
    }, PERSIAN_OR_ARABIC_RE.source);

    expect(monoPersianViolations).toEqual([]);

    // Verify UnitInput removes font-mono when Persian digits are entered and restores it for ASCII
    await page.getByTestId("dash-verification-toggle").click();
    const operandA = page.getByRole("textbox", { name: /عملوند اول|Operand A/ });
    await operandA.fill("۱۲٫۵");
    const persianInputFont = await operandA.evaluate(
      (el) => window.getComputedStyle(el).fontFamily,
    );
    expect(persianInputFont.toLowerCase()).not.toContain("jetbrains mono");

    await operandA.fill("12.5");
    const asciiInputFont = await operandA.evaluate((el) => window.getComputedStyle(el).fontFamily);
    expect(asciiInputFont.toLowerCase()).toContain("jetbrains mono");
    await expect(page.getByText("12.7")).toBeVisible();

    // Switch to English LTR and verify ZERO Persian/Arabic text leaks (excluding explicit native script switcher label)
    await page.getByTestId("locale-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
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

    // Verify zero English sidebar module title truncation on desktop
    const truncatedSidebarTitles = await page.evaluate(() => {
      const bad: string[] = [];
      for (const span of document.querySelectorAll<HTMLElement>("aside nav button span.truncate")) {
        if (span.scrollWidth > span.clientWidth + 1) {
          bad.push(`${span.textContent?.trim()} (${span.scrollWidth} > ${span.clientWidth})`);
        }
      }
      return bad;
    });
    expect(truncatedSidebarTitles).toEqual([]);
  });

  test("supports Ctrl+K Command Palette, unknown route 404, table filter, cross-locale ComparisonDrawer, and Escape overlay stack", async ({
    page,
  }) => {
    await page.goto("./");

    await expect(page.getByTestId("command-palette-trigger")).toBeVisible();
    await page.locator("main h3").first().click();

    // Open Command Palette via Ctrl+K and navigate to converter module
    await page.keyboard.press("Control+k");
    const paletteDialog = page.getByRole("dialog");
    await expect(paletteDialog).toBeVisible();
    await assertNoNestedBackdropBlur(page);

    const searchInput = paletteDialog.getByRole("combobox");
    await searchInput.fill("converter");
    await expect(paletteDialog.getByText("MOD-01")).toBeVisible();
    await page.keyboard.press("Enter");

    await expect(page).toHaveURL(/#\/converter$/);
    await expect(page.getByText("MOD-01")).toBeVisible();

    // Unknown hash route shows clean localized 404 view
    await page.goto("./#/does-not-exist");
    await expect(page.getByText("404")).toBeVisible();
    await page.getByRole("button", { name: /بازگشت به داشبورد|Back to Dashboard/ }).click();
    await expect(page).toHaveURL(/#\/$/);

    // Expand lazy Metrological Verification Panel before interacting with STD-REF table
    await page.getByTestId("dash-verification-toggle").click();

    // Filter table by exact constant value
    const tableSearch = page.getByRole("searchbox");
    await tableSearch.fill("299792458");
    await expect(page.getByText("6.62607015e-34")).toBeHidden();
    await expect(page.getByText("299792458")).toBeVisible();
    await tableSearch.fill("");

    // Cross-locale comparison: add c in FA, switch to EN, add h in EN
    await page
      .getByRole("row", { name: /299792458/ })
      .getByRole("button", { name: /افزودن به مقایسه|Add to comparison/ })
      .click();

    await page.getByTestId("locale-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    await page
      .getByRole("row", { name: /6\.62607015e-34/ })
      .getByRole("button", { name: "Add to comparison" })
      .click();

    await page.getByTestId("comparison-drawer-trigger").click();
    const drawer = page.getByRole("dialog");
    await expect(drawer).toBeVisible();
    await expect(drawer.getByText("299792458")).toBeVisible();
    await expect(drawer.getByText("6.62607015e-34")).toBeVisible();

    // Verify zero Persian leaked into ComparisonDrawer when viewed in EN
    const drawerText = await drawer.innerText();
    expect(PERSIAN_OR_ARABIC_RE.test(drawerText)).toBe(false);

    // Overlay Escape stack: open StandardBadge modal inside ComparisonDrawer, Escape closes only modal
    await drawer.getByRole("button", { name: "CODATA Recommended Values" }).first().click();
    const dialogs = page.getByRole("dialog");
    await expect(dialogs).toHaveCount(2);
    await page.keyboard.press("Escape");
    await expect(dialogs).toHaveCount(1);
    await expect(drawer).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialogs).toHaveCount(0);
  });

  test("serves valid PWA manifest and all declared icons", async ({ request, baseURL }) => {
    const base = baseURL ?? "http://127.0.0.1:4173/";
    const res = await request.get(new URL("manifest.webmanifest", base).toString());
    expect(res.ok()).toBe(true);
    const manifest = (await res.json()) as {
      short_name: string;
      display: string;
      icons: Array<{ sizes: string; purpose?: string; src: string }>;
    };

    expect(manifest.short_name).toBe("METRA");
    expect(manifest.display).toBe("standalone");
    expect(manifest.icons.some((i) => i.sizes === "192x192")).toBe(true);
    expect(manifest.icons.some((i) => i.sizes === "512x512")).toBe(true);
    expect(manifest.icons.some((i) => i.purpose === "maskable")).toBe(true);

    for (const icon of manifest.icons) {
      const iconRes = await request.get(new URL(icon.src, base).toString());
      expect(iconRes.ok()).toBe(true);
    }
  });

  test("renders cleanly at mobile 390x844 viewport across styles, RTL/LTR, and Outdoor mode", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("./");

    for (const style of STYLES) {
      await page.getByTestId("display-controls-trigger").click();
      await page.getByTestId(`style-option-${style}`).click();
      await page.keyboard.press("Escape");

      const overflowRtl = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflowRtl).toBe(false);
    }

    // Mobile nav drawer
    await page.getByTestId("mobile-menu-button").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");

    // Switch to English LTR on mobile
    await page.getByTestId("locale-toggle").click();
    const overflowLtr = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflowLtr).toBe(false);

    // Toggle Outdoor Contrast on mobile
    await page.getByTestId("display-controls-trigger").click();
    await page.getByTestId("outdoor-contrast-toggle").click();
    await page.keyboard.press("Escape");
    const overflowOutdoor = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflowOutdoor).toBe(false);
  });

  test("enforces mobile 390x844 layout integrity, 2x2 switcher, table filter/nowrap, and BiDi grouping", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("./");

    const ensureVerificationExpanded = async () => {
      const toggle = page.getByTestId("dash-verification-toggle");
      const expanded = await toggle.getAttribute("aria-expanded");
      if (expanded !== "true") {
        await toggle.click();
      }
      await expect(page.getByTestId("dataset-tab-switcher")).toBeVisible();
    };

    const assertMobileDashboardMetrics = async () => {
      await ensureVerificationExpanded();

      const headingWidths = await page.evaluate(() =>
        Array.from(document.querySelectorAll<HTMLElement>("[data-surface-card-heading]")).map(
          (el) => el.getBoundingClientRect().width,
        ),
      );
      expect(headingWidths.length).toBeGreaterThanOrEqual(3);
      for (const width of headingWidths) {
        expect(width).toBeGreaterThanOrEqual(200);
      }

      const codeHeights = await page.evaluate(() =>
        Array.from(document.querySelectorAll<HTMLElement>("[data-surface-card-code]")).map(
          (el) => el.getBoundingClientRect().height,
        ),
      );
      expect(codeHeights.length).toBeGreaterThanOrEqual(3);
      for (const height of codeHeights) {
        expect(height).toBeLessThanOrEqual(32);
      }

      // Verify the 4 signature visual style buttons render cleanly inside DisplayControlsDrawer on 390px mobile
      await page.getByTestId("display-controls-trigger").click();
      await expect(page.getByTestId("style-option-swiss-precision")).toBeVisible();
      const drawerStyleMetrics = await page.evaluate(() => {
        const buttons = Array.from(
          document.querySelectorAll<HTMLButtonElement>('[data-testid^="style-option-"]'),
        );
        return buttons.map((btn) => {
          const rect = btn.getBoundingClientRect();
          return {
            width: Math.round(rect.width),
            height: Math.round(rect.height),
            scrollWidth: btn.scrollWidth,
            clientWidth: btn.clientWidth,
          };
        });
      });
      expect(drawerStyleMetrics).toHaveLength(4);
      for (const m of drawerStyleMetrics) {
        expect(m.width).toBeGreaterThan(100);
        expect(m.scrollWidth).toBeLessThanOrEqual(m.clientWidth + 1);
      }
      await page.keyboard.press("Escape");

      const tabCount = await page.locator('[data-testid="dataset-tab-switcher"] button').count();
      expect(tabCount).toBe(3);
      for (let i = 0; i < tabCount; i++) {
        await page.locator('[data-testid="dataset-tab-switcher"] button').nth(i).click();
        const searchBox = await page.getByRole("searchbox").boundingBox();
        expect(searchBox).not.toBeNull();
        expect(searchBox?.width ?? 0).toBeGreaterThanOrEqual(200);
      }
      await page.locator('[data-testid="dataset-tab-switcher"] button').first().click();
    };

    // Assert in FA RTL (Standard)
    await assertMobileDashboardMetrics();

    // Verify scientific notation cells stay single-line and scroll hint appears
    await expect(page.getByTestId("table-scroll-hint")).toBeVisible();
    const sciValues = ["6.62607015e-34", "1.602176634e-19"] as const;
    for (const val of sciValues) {
      const metrics = await page.evaluate((target) => {
        const el = Array.from(document.querySelectorAll<HTMLElement>("table bdi")).find(
          (node) => node.textContent?.trim() === target,
        );
        if (!el) return null;
        const range = document.createRange();
        range.selectNodeContents(el);
        return {
          whiteSpace: window.getComputedStyle(el).whiteSpace,
          height: el.getBoundingClientRect().height,
          lineRects: range.getClientRects().length,
        };
      }, val);
      expect(metrics).not.toBeNull();
      expect(metrics?.whiteSpace).toBe("nowrap");
      expect(metrics?.height ?? 99).toBeLessThanOrEqual(28);
      expect(metrics?.lineRects).toBe(1);
    }

    // Mobile drawer contains bottom Offline PWA card
    await page.getByTestId("mobile-menu-button").click();
    const mobileDrawer = page.getByRole("dialog");
    await expect(mobileDrawer.getByText("آفلاین PWA")).toBeVisible();
    await page.keyboard.press("Escape");

    // Mobile Command Palette uses concise FA placeholder and hides keyboard footer
    await page.getByTestId("mobile-command-palette-trigger").click();
    const mobilePalette = page.getByRole("dialog");
    await expect(mobilePalette.getByRole("combobox")).toHaveAttribute(
      "placeholder",
      "جستجوی ماژول، استاندارد یا دستور...",
    );
    await expect(mobilePalette.locator("footer")).toBeHidden();
    await page.keyboard.press("Escape");

    // Assert in Outdoor High-Contrast FA RTL
    await page.getByTestId("display-controls-trigger").click();
    await page.getByTestId("outdoor-contrast-toggle").click();
    await page.keyboard.press("Escape");
    await assertMobileDashboardMetrics();

    // Assert BiDi single-<bdi dir="ltr"> grouping across dashboard and planned module views (FA RTL)
    const hasDashboardBidiChain = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>('bdi[dir="ltr"]')).some(
        (el) => el.textContent === "BIPM / CODATA / NIST",
      ),
    );
    expect(hasDashboardBidiChain).toBe(true);

    await page.goto("./#/materials");
    await expect(
      page.locator('bdi[dir="ltr"]', { hasText: /^ASTM E140 \(HRC \/ HRB \/ HBW \/ HV \/ UTS\)$/ }),
    ).toBeVisible();

    await page.goto("./#/instrumentation");
    await expect(page.locator('bdi[dir="ltr"]', { hasText: /^4–20 mA$/ }).first()).toBeVisible();

    // Assert in EN LTR
    await page.goto("./");
    await page.getByTestId("locale-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await assertMobileDashboardMetrics();
  });

  test("keeps desktop sticky sidebar pinned below header at bottom scroll", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("./");

    await page.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight);
    });

    const positions = await page.evaluate(() => {
      const header = document.querySelector("header");
      const aside = document.querySelector("aside");
      if (!header || !aside) return null;
      return {
        headerBottom: header.getBoundingClientRect().bottom,
        asideTop: aside.getBoundingClientRect().top,
      };
    });

    expect(positions).not.toBeNull();
    expect(positions?.asideTop ?? 0).toBeGreaterThanOrEqual((positions?.headerBottom ?? 0) - 1);
  });
});
