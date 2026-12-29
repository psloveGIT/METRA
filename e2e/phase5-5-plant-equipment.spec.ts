import { expect, type Page, test } from "@playwright/test";

const PERSIAN_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
const RAW_SUBSCRIPT_RE =
  /(?:ΔT_[12]|F_t|R_f|P_set|K_d|Q_[12]|H_[12]|P_[12sv]|D_[12]|t_[dt]|S_[dt]|z_s|h_f|r_c|C_SI|C_US)/;

async function assertNoMonoPersian(page: Page) {
  const offenders = await page.evaluate(() => {
    const re = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
    const found: string[] = [];
    for (const el of document.querySelectorAll(".font-mono, code, pre")) {
      const text = el.textContent?.trim() ?? "";
      if (re.test(text)) found.push(text.slice(0, 60));
    }
    return found;
  });
  expect(offenders).toEqual([]);
}

async function assertNoLeakedPersianInEn(page: Page) {
  const bodyText = await page.locator("main").innerText();
  expect(PERSIAN_RE.test(bodyText)).toBe(false);
}

async function assertNoRawSubscripts(page: Page) {
  const bodyText = await page.locator("main").innerText();
  const match = bodyText.match(RAW_SUBSCRIPT_RE);
  expect(match, `Unexpected raw underscore subscript in UI: ${match?.[0]}`).toBeNull();
}

test.describe("Phase 5.5 — MOD-09 Plant & Power Equipment", () => {
  test("verifies all 6 tabs, zero external origins, SVGs across 4 styles + Outdoor AAA, and FA->EN zero leak", async ({
    page,
  }) => {
    const externalUrls: string[] = [];
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    page.on("request", (req) => {
      const url = req.url();
      if (/^https?:\/\//i.test(url) && !url.startsWith("http://127.0.0.1")) {
        externalUrls.push(url);
      }
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    // 1. TEMA tab & live SVG (QA-99 localized SVG + QA-104 Kettle weir)
    await page.goto("./#/plant-equipment?tab=tema");
    await expect(page.getByTestId("plant-standards-strip")).toBeVisible();
    await expect(page.getByTestId("tema-exchanger-svg")).toBeVisible();
    await expect(page.getByTestId("tema-exchanger-svg")).toContainText("هد جلو");
    await page.getByRole("button", { name: "AKT" }).click();
    await expect(page.getByTestId("tema-kettle-weir")).toBeVisible();
    await assertNoMonoPersian(page);
    await assertNoRawSubscripts(page);

    // Test Outdoor AAA + all 4 signature styles
    for (const style of ["swiss-precision", "blueprint-cad", "anodized-panel", "prism-glass"]) {
      await page.evaluate((s) => {
        document.documentElement.setAttribute("data-style", s);
      }, style);
      await expect(page.getByTestId("tema-exchanger-svg")).toBeVisible();
    }
    await page.evaluate(() => {
      document.documentElement.setAttribute("data-contrast", "outdoor");
    });
    const frameStrokeWidth = await page
      .locator('[data-testid="tema-exchanger-svg"] .metra-svg-frame')
      .first()
      .evaluate((el) => getComputedStyle(el).strokeWidth);
    expect(frameStrokeWidth).toBe("2px");
    await page.evaluate(() => {
      document.documentElement.removeAttribute("data-contrast");
    });

    // Add 2 fouling items to ComparisonDrawer in FA (strictly asserting buttons exist)
    const compareButtons = page.getByRole("button", {
      name: /افزودن به مقایسه|Add to compare/i,
    });
    const compareCount = await compareButtons.count();
    expect(compareCount).toBeGreaterThanOrEqual(2);
    await compareButtons.nth(0).click();
    await compareButtons.nth(1).click();
    const openDialog = page.getByRole("dialog");
    if (await openDialog.isVisible()) {
      await page.keyboard.press("Escape");
      await expect(openDialog).toBeHidden();
    }

    // 2. PSV 520 tab + empty-input neutrality + high-backpressure advisory (M-02)
    await page.goto("./#/plant-equipment?tab=psv");
    await expect(page.getByTestId("psv-mass-flow")).toBeVisible();
    await page.getByTestId("psv-backpressure").fill("4");
    await expect(page.getByTestId("psv-backpressure-warning")).toBeVisible();
    await page.getByTestId("psv-kb").fill("0.85");
    await expect(page.getByTestId("psv-backpressure-warning")).toBeHidden();
    await page.getByTestId("psv-mass-flow").fill("");
    await expect(page.getByTestId("psv-mass-flow")).not.toHaveAttribute("aria-invalid", "true");
    await assertNoMonoPersian(page);
    await assertNoRawSubscripts(page);

    // 3. Pumps 610 tab
    await page.goto("./#/plant-equipment?tab=pumps");
    await expect(page.getByText("OH2").first()).toBeVisible();
    await expect(page.getByText("BB5").first()).toBeVisible();
    await expect(page.getByText("VS6").first()).toBeVisible();
    await assertNoMonoPersian(page);
    await assertNoRawSubscripts(page);

    // 4. Vessels VIII / 650 tab (QA-106 distinct card titles)
    await page.goto("./#/plant-equipment?tab=vessels");
    await expect(page.getByText("UG-27").first()).toBeVisible();
    await expect(page.getByText("API 650").first()).toBeVisible();
    const vesselCardHeading = await page
      .getByText(/مخازن تحت فشار \(ASME VIII Div\. 1\)/)
      .first()
      .innerText();
    expect(vesselCardHeading).not.toContain("API 650");
    await assertNoMonoPersian(page);
    await assertNoRawSubscripts(page);

    // 5. Vibration & Bearings tab (QA-109 suffix explanations + QA-110 threshold bar)
    await page.goto("./#/plant-equipment?tab=vibration");
    await expect(page.getByTestId("vib-status-bar")).toContainText("Zone A");
    await expect(page.getByTestId("vib-status-bar")).toContainText("≤ 2.3");
    await page.getByTestId("bearing-code-input").fill("NU205ECP");
    await expect(page.getByText("25").first()).toBeVisible();
    await expect(page.getByTestId("bearing-suffix-explanations")).toContainText("ECP");
    await assertNoMonoPersian(page);
    await assertNoRawSubscripts(page);

    // 6. Rigging B30.9 tab + < 30° prohibited alert
    await page.goto("./#/plant-equipment?tab=rigging");
    await expect(page.getByTestId("sling-angle-svg")).toBeVisible();
    await page.getByTestId("sling-angle").fill("25");
    await expect(page.getByTestId("sling-prohibited-alert")).toBeVisible();
    await assertNoMonoPersian(page);
    await assertNoRawSubscripts(page);

    // Switch to EN LTR and verify zero Persian leaked
    await page.getByTestId("locale-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await assertNoLeakedPersianInEn(page);

    // Strictly verify ComparisonDrawer leaks zero Persian in EN mode (m-06)
    const compareHeaderBtn = page.locator("header").getByRole("button", { name: /Compare/i });
    await expect(compareHeaderBtn).toBeVisible();
    await compareHeaderBtn.click();
    const drawer = page.getByRole("dialog");
    await expect(drawer).toBeVisible();
    const drawerText = await drawer.innerText();
    expect(PERSIAN_RE.test(drawerText)).toBe(false);
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();

    expect(externalUrls).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("supports non-colliding Ctrl+K lookups and fits 390x844 mobile across all 6 tabs", async ({
    page,
  }) => {
    await page.goto("./");
    await expect(page.getByText(/10\/10|۱۰\/۱۰/).first()).toBeVisible();
    const dialog = page.getByRole("dialog");

    for (const [query, expected] of [
      ["TEMA AES", "AES"],
      ["PSV K", "1186"],
      ["OH2", "OH2"],
      ["BB5", "BB5"],
      ["6205-2RS", "25"],
      ["NU205", "25"],
      ["NU 208 ECP", "40"],
      ["ISO 20816 5.2", "Zone C"],
      ["vibration 5.2 mm/s", "Zone C"],
      ["ارتعاش ۵.۲", "Zone C"],
      ["sling 45", "1.414"],
      ["25 bar to psi", "psi"],
      ["316L", "316L"],
      ["6061-T6", "6061-T6"],
      ["N06625", "Inconel 625"],
      ["what is TEMA", "TEMA"],
      ["اسلینگ ۴۵", "1.414"],
      ["بلبرینگ ۶۲۰۵", "25"],
      ["RAL 7035", "Light Grey|طوسی روشن"],
      ["RAL 6011", "6011"],
      ["NDT UT", "Ultrasonic|اولتراسونیک"],
    ] as const) {
      await page.keyboard.press("Control+k");
      await expect(dialog).toBeVisible();
      await dialog.getByRole("combobox").fill(query);
      await expect(dialog).toContainText(new RegExp(expected, "i"));
      if (query === "6061-T6") {
        await expect(dialog).not.toContainText("Ø305");
      }
      if (query === "N06625") {
        await expect(dialog).not.toContainText("Ø125");
      }
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
    }

    // Mobile 390x844 horizontal overflow check across all 6 tabs
    await page.setViewportSize({ width: 390, height: 844 });
    for (const tab of ["tema", "psv", "pumps", "vessels", "vibration", "rigging"]) {
      await page.goto(`./#/plant-equipment?tab=${tab}`);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, `Horizontal overflow on tab=${tab}`).toBeLessThanOrEqual(1);
    }
  });
});
