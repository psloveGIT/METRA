import { expect, type Page, test } from "@playwright/test";

async function assertNoMonoPersian(page: Page) {
  const violations = await page.evaluate(() => {
    const persianRe = /[\u0600-\u06FF\u06F0-\u06F9]/;
    const nodes = document.querySelectorAll(".font-mono, kbd, code");
    const bad: string[] = [];
    for (const el of nodes) {
      const text = el.textContent?.trim() ?? "";
      if (text && persianRe.test(text)) bad.push(text.slice(0, 60));
    }
    return bad;
  });
  expect(violations).toEqual([]);
}

async function assertNoRawSubscripts(page: Page) {
  const leaks = await page.evaluate(() => {
    const rawSubRe = /\b(?:T_dew|T_air|T_steel|D_drill|D_major|R_z|V_paint|V_thinner|V_mixed)\b/;
    const text = document.body.textContent ?? "";
    return text.match(new RegExp(rawSubRe.source, "g")) ?? [];
  });
  expect(leaks).toEqual([]);
}

test.describe("Phase 5 — MOD-06 Coatings & MOD-07 Reference Wiki", () => {
  test("verifies MOD-06 RAL compare FA->EN, DFT/WFT, ISO 8502-4 Dew Point, Prep, Galvanic, Pipe SVG & Preservation", async ({
    page,
  }) => {
    const externalUrls: string[] = [];
    const allowedOrigin = "http://127.0.0.1:4173";
    page.on("request", (req) => {
      const url = req.url();
      if (!url.startsWith(allowedOrigin) && !url.startsWith("data:") && !url.startsWith("blob:")) {
        externalUrls.push(url);
      }
    });

    await page.goto("./#/coatings");
    await expect(page.getByTestId("coatings-standards-strip")).toBeVisible();
    await page.getByRole("searchbox").first().fill("RAL 7035");
    await expect(page.getByText("RAL 7035").first()).toBeVisible();
    await page.getByRole("searchbox").first().fill("");

    // Add 2 RAL shades to ComparisonDrawer, flip to EN and verify zero Persian leak
    const addBtns = page.getByRole("button", { name: /افزودن به مقایسه|Add to compare/i });
    await addBtns.nth(0).click();
    await addBtns.nth(1).click();
    await page.getByRole("button", { name: /^EN$/i }).click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await page
      .locator("header")
      .getByRole("button", { name: /Compare/i })
      .click();
    const drawer = page.getByRole("dialog");
    await expect(drawer).toBeVisible();
    expect(/[\u0600-\u06FF]/.test((await drawer.innerText()).trim())).toBe(false);
    await page.keyboard.press("Escape");

    // DFT/WFT + Dew Point tab
    await page.getByTestId("coatings-tabs").getByRole("button", { name: /DFT/i }).click();
    await expect(page.getByTestId("dft-readout-wft")).toContainText("166.7");
    await expect(page.getByTestId("dft-readout-paint")).toContainText("100.00");
    await expect(page.getByTestId("dew-readout-dp")).toContainText("16.70");
    await expect(page.getByTestId("dew-verdict-badge")).toContainText(/PASS/i);

    await page.getByTestId("dew-steel-input").fill("18");
    await expect(page.getByTestId("dew-verdict-badge")).toContainText(/DO NOT COAT/i);

    // Neutral empty input
    await page.getByTestId("dft-thickness-input").fill("");
    await expect(page.getByTestId("dft-readout-wft")).toContainText("—");
    await expect(page.locator('[role="alert"]')).toHaveCount(0);

    // Surface Prep & Galvanic Checker
    await page.getByTestId("coatings-tabs").getByRole("button", { name: /Prep/i }).click();
    await expect(page.getByText("SSPC-SP 10").first()).toBeVisible();
    await expect(page.getByText("C5").first()).toBeVisible();
    await expect(page.getByTestId("galvanic-delta-readout")).toContainText("0.63");

    // Pipe Marking SVG (ASME & DIN)
    await page.getByTestId("coatings-tabs").getByRole("button", { name: /Pipe/i }).click();
    await expect(page.getByTestId("pipe-band-svg")).toBeVisible();
    await page.getByTestId("pipe-marking-toggle").getByRole("button", { name: /DIN/i }).click();
    await expect(page.getByTestId("pipe-band-svg")).toBeVisible();

    // Preservation
    await page
      .getByTestId("coatings-tabs")
      .getByRole("button", { name: /Preservation/i })
      .click();
    await expect(page.getByText("Class A").first()).toBeVisible();

    await assertNoMonoPersian(page);
    await assertNoRawSubscripts(page);
    expect(externalUrls).toEqual([]);
  });

  test("verifies MOD-07 Encyclopedia, Glossary, Welding AWS, GD&T 14 SVGs, NDT compare FA->EN & Tap Drills", async ({
    page,
  }) => {
    await page.goto("./#/reference-wiki");
    await expect(page.getByTestId("wiki-standards-strip")).toBeVisible();
    await page.getByTestId("wiki-std-search").fill("TEMA");
    await expect(page.getByText("TEMA").first()).toBeVisible();
    await page.getByTestId("wiki-std-search").fill("ISIRI");
    await expect(page.getByText("ISIRI").first()).toBeVisible();

    await page
      .getByTestId("wiki-encyclopedia-subtabs")
      .getByRole("button", { name: /Glossary|واژه‌نامه/i })
      .click();
    await page.getByRole("searchbox").first().fill("PWHT");
    await expect(page.getByText("PWHT").first()).toBeVisible();

    // Welding AWS decoder
    await page
      .getByTestId("wiki-tabs")
      .getByRole("button", { name: /Welding|جوشکاری/i })
      .click();
    await expect(page.getByTestId("weld-readout-tensile")).toContainText("482.6");
    await page.getByTestId("weld-electrode-input").fill("E9018-B3");
    await expect(page.getByTestId("weld-readout-tensile")).toContainText("620.5");

    // GD&T 14 SVGs + Feature Control Frame SVG across 4 styles & Outdoor AAA
    await page.getByTestId("wiki-tabs").getByRole("button", { name: /GD&T/i }).click();
    await expect(page.getByTestId("gdt-fcf-svg")).toBeVisible();
    const gdtSvgs = await page.locator('[data-testid^="gdt-symbol-"]').count();
    expect(gdtSvgs).toBe(14);
    for (const style of ["swiss-precision", "blueprint-cad", "anodized-panel", "prism-glass"]) {
      await page.evaluate((s) => document.documentElement.setAttribute("data-style", s), style);
      const box = await page.getByTestId("gdt-fcf-svg").boundingBox();
      expect(box?.width ?? 0).toBeGreaterThan(0);
    }
    await page.evaluate(() => document.documentElement.setAttribute("data-contrast", "outdoor"));
    await expect(page.getByTestId("gdt-fcf-svg")).toBeVisible();

    // NDT ComparisonDrawer FA->EN zero Persian leak
    await page.getByTestId("wiki-tabs").getByRole("button", { name: /NDT/i }).click();
    const addBtns = page.getByRole("button", { name: /افزودن به مقایسه|Add to compare/i });
    await addBtns.nth(0).click();
    await addBtns.nth(3).click();
    await page.getByRole("button", { name: /^EN$/i }).click();
    await page
      .locator("header")
      .getByRole("button", { name: /Compare/i })
      .click();
    const drawer = page.getByRole("dialog");
    await expect(drawer).toBeVisible();
    expect(/[\u0600-\u06FF]/.test((await drawer.innerText()).trim())).toBe(false);
    await page.keyboard.press("Escape");

    // Workshop Tap Drills
    await page.getByTestId("wiki-tabs").getByRole("button", { name: /Tap/i }).click();
    await expect(page.getByTestId("tap-readout-drill")).toContainText("8.54");
    await expect(page.getByText("M10 × 1.5").first()).toBeVisible();

    await assertNoMonoPersian(page);
    await assertNoRawSubscripts(page);
  });

  test("supports non-colliding Ctrl+K quick lookups and fits 390x844 mobile across all 10 tabs", async ({
    page,
  }) => {
    await page.goto("./");
    await expect(page.getByText("7/9")).toBeVisible();
    const dialog = page.getByRole("dialog");

    for (const [query, expected] of [
      ["RAL 7035", "Light Grey|طوسی روشن"],
      ["Sa 2.5", "SSPC-SP 10"],
      ["Sa 2½", "SSPC-SP 10"],
      ["سندبلاست", "SSPC-SP 10"],
      ["IPS-G-GN-200", "Preservation|انبارداری"],
      ["E7018-1", "482.6"],
      ["E7018H4R", "482.6"],
      ["E9018-B91", "620.5"],
      ["NDT UT", "Ultrasonic|اولتراسونیک"],
      ["NDT RT", "Radiographic|رادیوگرافی"],
      ["M10 tap", "8.5"],
      ["قلاویز M10", "8.5"],
      ["استاندارد TEMA", "TEMA"],
      ["what is ASTM", "ASTM"],
      ["glossary PWHT", "PWHT"],
      // Ensure zero collision with MOD-01..MOD-05
      ["25 bar to psi", "362.59"],
      ["316L", "AISI 316L"],
      ["50 H7/g6", "\\+9"],
      ["steam 10 MPa", "311.00"],
      ["PT100 100 C", "138.506"],
      ["30 kW 400V", "54.7"],
      ["SMD 68S", "49.9"],
    ] as const) {
      await page.keyboard.press("Control+k");
      await expect(dialog).toBeVisible();
      await dialog.getByRole("combobox").fill(query);
      await expect(dialog.getByText(new RegExp(expected, "i")).first()).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
    }

    // ISO-286 must NOT trigger bogus ISA-5.1 or GD&T parse
    await page.keyboard.press("Control+k");
    await dialog.getByRole("combobox").fill("ISO-286");
    await expect(dialog.getByText(/Loop 286|لوپ 286/i)).toHaveCount(0);
    await page.keyboard.press("Escape");

    // Mobile 390x844 zero horizontal page overflow across ALL 10 Phase 5 tabs
    await page.setViewportSize({ width: 390, height: 844 });
    for (const [route, readyTestId] of [
      ["./#/coatings?tab=ral", "coatings-standards-strip"],
      ["./#/coatings?tab=dft", "dft-readout-wft"],
      ["./#/coatings?tab=prep", "galvanic-delta-readout"],
      ["./#/coatings?tab=piping", "pipe-band-svg"],
      ["./#/coatings?tab=preservation", "coatings-standards-strip"],
      ["./#/reference-wiki?tab=encyclopedia", "wiki-std-search"],
      ["./#/reference-wiki?tab=welding", "weld-readout-tensile"],
      ["./#/reference-wiki?tab=gdt", "gdt-fcf-svg"],
      ["./#/reference-wiki?tab=ndt", "wiki-standards-strip"],
      ["./#/reference-wiki?tab=workshop", "tap-readout-drill"],
    ] as const) {
      await page.goto(route);
      await expect(page.getByTestId(readyTestId)).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      );
      expect(overflow, `Horizontal overflow on ${route}`).toBe(false);
    }
  });
});
