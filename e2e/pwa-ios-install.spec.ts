import { expect, test } from "@playwright/test";

const PERSIAN_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;

test.describe("iOS Standalone Safe-Area Fixed Header & PWA Install UX", () => {
  test("keeps fixed mobile header pinned on scroll, enforces zero overflow, and opens lazy install guide modal", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    const externalOrigins: string[] = [];

    page.on("pageerror", (err) => pageErrors.push(String(err)));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("request", (req) => {
      const url = req.url();
      if (/^https?:\/\//i.test(url)) {
        const host = new URL(url).hostname;
        if (host !== "127.0.0.1" && host !== "localhost") externalOrigins.push(url);
      }
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("./");

    const header = page.locator("header").first();
    await expect(header).toBeVisible();
    await expect(page.getByTestId("pwa-install-btn")).toBeVisible();

    // Scroll down 1200px and verify fixed header remains pinned at top & controls clickable
    await page.evaluate(() => window.scrollTo(0, 1200));
    const scrollPos = await page.evaluate(() => window.scrollY);
    expect(scrollPos).toBeGreaterThan(200);

    const headerBox = await header.boundingBox();
    expect(headerBox).not.toBeNull();
    expect(headerBox?.y ?? 999).toBeGreaterThanOrEqual(0);
    expect(headerBox?.y ?? 999).toBeLessThan(5);

    const overflowFa = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflowFa).toBe(false);

    // QA-128: Zero-count comparison badge is hidden on narrow mobile (no microscopic Persian dot)
    await expect(page.getByTestId("comparison-count-badge")).toBeHidden();

    // QA-128: Verify SlideDrawer header has >= 16px top padding & 100% opaque bg even in prism-glass
    await page.getByTestId("display-controls-trigger").click();
    await page.getByTestId("style-option-prism-glass").click();
    const drawerHeaderStyle = await page.getByTestId("slide-drawer-header").evaluate((el) => {
      const cs = getComputedStyle(el);
      return {
        paddingTop: Number.parseFloat(cs.paddingTop),
        backgroundColor: cs.backgroundColor,
      };
    });
    expect(drawerHeaderStyle.paddingTop).toBeGreaterThanOrEqual(15);
    expect(drawerHeaderStyle.backgroundColor).not.toMatch(
      /rgba\(\s*\d+,\s*\d+,\s*\d+,\s*0(\.\d+)?\s*\)/,
    );
    await page.keyboard.press("Escape");

    // Click top header Install button -> lazy modal opens with iOS Safari 3-step guide
    await page.getByTestId("pwa-install-btn").click();
    const modal = page.getByTestId("pwa-install-modal");
    await expect(modal).toBeVisible();
    await expect(modal).toContainText("iOS Safari");
    await expect(modal).toContainText("Add to Home Screen");

    // Zero font-mono on Persian text inside modal
    const badMono = await page.evaluate(() => {
      const faRe = /[\u0600-\u06FF]/;
      const offenders: string[] = [];
      for (const el of document.querySelectorAll('[data-testid="pwa-install-modal"] *')) {
        if (el.children.length > 0) continue;
        const txt = el.textContent?.trim() ?? "";
        if (!faRe.test(txt)) continue;
        if (getComputedStyle(el).fontFamily.toLowerCase().includes("jetbrains")) {
          offenders.push(txt.slice(0, 30));
        }
      }
      return offenders;
    });
    expect(badMono).toEqual([]);

    await page.keyboard.press("Escape");
    await expect(modal).toBeHidden();

    // Open mobile drawer while scrolled -> verify drawer Install button opens modal cleanly
    await page.getByTestId("mobile-menu-button").click();
    const drawerInstall = page.getByTestId("mobile-drawer-install-btn");
    await expect(drawerInstall).toBeVisible();
    await drawerInstall.click();
    await expect(modal).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(modal).toBeHidden();

    // Check Outdoor AAA high-contrast 2px header + zero horizontal overflow
    await page.getByTestId("display-controls-trigger").click();
    await page.getByTestId("outdoor-contrast-toggle").click();
    await page.keyboard.press("Escape");
    const overflowOutdoor = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflowOutdoor).toBe(false);

    // Switch to English LTR and verify zero Persian leak inside install modal
    await page.getByTestId("locale-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await page.getByTestId("pwa-install-btn").click();
    await expect(modal).toBeVisible();
    const enDialogText = await page.getByRole("dialog").innerText();
    expect(PERSIAN_RE.test(enDialogText)).toBe(false);
    await page.keyboard.press("Escape");
    await expect(modal).toBeHidden();

    // Verify AI trigger remains clickable while scrolled
    await page.getByTestId("ai-copilot-trigger").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");

    expect(pageErrors, `pageerror: ${pageErrors.join("; ")}`).toEqual([]);
    expect(consoleErrors, `console.error: ${consoleErrors.join("; ")}`).toEqual([]);
    expect(externalOrigins, `external requests: ${externalOrigins.join("; ")}`).toEqual([]);
  });
});
