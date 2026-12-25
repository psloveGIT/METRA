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
    const rawSubRe =
      /\b(?:R_max|R_tot|R_total|V_s|V_min|P_in|Q_c|cosφ_1|cosφ_2|I_z|k_1|k_2|PFD_avg)\b/;
    const text = document.body.textContent ?? "";
    const match = text.match(new RegExp(rawSubRe.source, "g"));
    return match ?? [];
  });
  expect(leaks).toEqual([]);
}

test.describe("Phase 4 — MOD-04 Instrumentation & MOD-05 Electrical", () => {
  test("verifies MOD-04 signal loop, RTD, ITS-90 TC + ComparisonDrawer FA->EN, decoders & zero external origins", async ({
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

    await page.goto("./#/instrumentation");
    await expect(page.getByTestId("inst-standards-strip")).toBeVisible();
    await expect(page.getByTestId("inst-readout-pv")).toContainText("50");
    await expect(page.getByTestId("inst-namur-status")).toBeVisible();
    await expect(page.getByTestId("inst-loop-rmax")).toContainText("600");
    await expect(page.getByTestId("inst-loop-rmax-fault")).toContainText("558.1");

    // Square-root under-range 3.5 mA MUST keep NAMUR NE 43 banner visible
    await page
      .getByTestId("inst-signal-mode")
      .getByRole("button", { name: /Sqrt|جذرگیری/i })
      .click();
    await page.getByTestId("inst-signal-input").fill("3.5");
    await expect(page.getByTestId("inst-namur-status")).toBeVisible();
    await page
      .getByTestId("inst-signal-mode")
      .getByRole("button", { name: /Linear|خطی/i })
      .click();

    // Empty input must remain neutral (no alert, readout em-dash)
    await page.getByTestId("inst-signal-input").fill("");
    await expect(page.getByTestId("inst-readout-pv")).toContainText("—");
    await expect(page.locator('[role="alert"]')).toHaveCount(0);

    // RTD solver with Persian digits
    await page.getByTestId("inst-tabs").getByRole("button", { name: /RTD/i }).click();
    await page.getByTestId("rtd-value-input").fill("۱۰۰");
    await expect(page.getByTestId("rtd-readout-ohm")).toContainText("138.506");

    // Thermocouple Type K CJC + ComparisonDrawer FA->EN zero Persian leak
    await page
      .getByTestId("inst-tabs")
      .getByRole("button", { name: /ITS-90|ترموکوپل/i })
      .click();
    await expect(page.getByTestId("tc-readout-mv")).toContainText("15.397");
    // Out-of-range CJC binds aria-invalid strictly to tc-cjc-input
    await page.getByTestId("tc-cjc-input").fill("2000");
    await expect(page.getByTestId("tc-cjc-input")).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByTestId("tc-value-input")).not.toHaveAttribute("aria-invalid", "true");
    await page.getByTestId("tc-cjc-input").fill("25");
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

    // IP / IK / ATEX decoder
    await page
      .getByTestId("inst-tabs")
      .getByRole("button", { name: /IP \/ IK \/ ATEX/i })
      .click();
    await page.getByTestId("inst-ip-input").fill("IP69K");
    await expect(page.getByTestId("inst-ip-result")).toContainText("IP69K");
    await expect(page.getByTestId("inst-ik-result")).toContainText("IK08");
    await expect(page.getByTestId("inst-atex-result")).toContainText("IIC");
    // Conflict warning on mixed Gas/Dust ATEX marking
    await page.getByTestId("inst-atex-input").fill("II 2G Ex tb IIIC T4 Db");
    await expect(page.getByTestId("inst-atex-conflicts")).toBeVisible();

    // ISA-5.1 & KKS decoder
    await page
      .getByTestId("inst-tabs")
      .getByRole("button", { name: /Tags|ISA/i })
      .click();
    await expect(page.getByTestId("inst-isa-result")).toContainText("PT-101A");
    await expect(page.getByTestId("inst-kks-result")).toContainText("10LBA10AA001");
    await page.getByTestId("inst-isa-input").fill("LSL-201");
    await expect(page.getByTestId("inst-isa-result")).toContainText(/Low|پایین/i);

    await assertNoMonoPersian(page);
    await assertNoRawSubscripts(page);
    expect(externalUrls).toEqual([]);
  });

  test("verifies MOD-05 power, cables + ComparisonDrawer, transformer SVG, earthing & resistors across styles", async ({
    page,
  }) => {
    await page.goto("./#/electrical");
    await expect(page.getByTestId("elec-readout-current")).toContainText("54.7");
    await expect(page.getByTestId("elec-readout-kvar")).toContainText("55.32");

    // Empty input neutral
    await page.getByTestId("elec-kw-input").fill("");
    await expect(page.getByTestId("elec-readout-current")).toContainText("—");
    await expect(page.locator('[role="alert"]')).toHaveCount(0);

    // Cable sizing + ComparisonDrawer FA->EN zero leak + ISIRI + NEC
    await page
      .getByTestId("elec-tabs")
      .getByRole("button", { name: /کابل|Cable/i })
      .click();
    await expect(page.getByTestId("cbl-recommended-size")).toBeVisible();
    const compareBtns = page.getByRole("button", { name: /افزودن به مقایسه|Add to compare/i });
    await compareBtns.nth(0).click();
    await compareBtns.nth(1).click();

    await page.getByTestId("elec-cable-subtabs").getByRole("button", { name: /ISIRI/i }).click();
    await expect(page.getByText("ISIRI 3569-1").first()).toBeVisible();
    await page.getByTestId("elec-cable-subtabs").getByRole("button", { name: /NEC/i }).click();
    await expect(page.getByText("14 AWG").first()).toBeVisible();

    // Switch to EN and inspect drawer
    await page.getByRole("button", { name: /^EN$/i }).click();
    await page
      .locator("header")
      .getByRole("button", { name: /Compare/i })
      .click();
    const drawer = page.getByRole("dialog");
    await expect(drawer).toBeVisible();
    expect(/[\u0600-\u06FF]/.test((await drawer.innerText()).trim())).toBe(false);
    await page.keyboard.press("Escape");

    // Transformer vector clock SVG across 4 styles + Outdoor AAA
    await page
      .getByTestId("elec-tabs")
      .getByRole("button", { name: /Vector|گروه برداری/i })
      .click();
    await expect(page.getByTestId("transformer-vector-clock-svg")).toBeVisible();
    await expect(page.getByTestId("elec-parallel-result")).toContainText(/Direct|مستقیم/i);
    await page.getByTestId("elec-vg-select-a").selectOption("Dyn5");
    await page.getByTestId("elec-vg-select-b").selectOption("Yd1");
    await expect(page.getByTestId("elec-parallel-result")).toContainText(/cyclic|چرخه‌ای/i);
    await page.getByTestId("elec-vg-select-a").selectOption("Dyn11");
    await page.getByTestId("elec-vg-select-b").selectOption("Yd11");
    for (const style of ["swiss-precision", "blueprint-cad", "anodized-panel", "prism-glass"]) {
      await page.evaluate((s) => document.documentElement.setAttribute("data-style", s), style);
      await expect(page.getByTestId("transformer-vector-clock-svg")).toBeVisible();
    }
    await page.evaluate(() => document.documentElement.setAttribute("data-contrast", "outdoor"));
    await expect(page.getByTestId("transformer-vector-clock-svg")).toBeVisible();

    // Earthing PE + Glands
    await page
      .getByTestId("elec-tabs")
      .getByRole("button", { name: /Earthing|ارت/i })
      .click();
    await expect(page.getByTestId("pe-readout-adiabatic")).toContainText("55.0");
    await expect(page.getByTestId("pe-readout-recommended")).toContainText("70");

    // Resistor + SMD + SVG
    await page
      .getByTestId("elec-tabs")
      .getByRole("button", { name: /Resistor|مقاومت/i })
      .click();
    await expect(page.getByTestId("resistor-graphic-svg")).toBeVisible();
    await expect(page.getByTestId("resistor-readout-value")).toContainText("4.7 kΩ");
    await expect(page.getByTestId("smd-readout-value")).toContainText("10 kΩ");
    await page.getByTestId("smd-code-input").fill("68X");
    await expect(page.getByTestId("smd-readout-value")).toContainText("49.9 Ω");
    // Reverse-encode invalid input shows alert and returns neutral when cleared
    await page.getByTestId("resistor-reverse-input").fill("abc");
    await expect(page.getByTestId("resistor-reverse-input")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    await page.getByTestId("resistor-reverse-input").fill("");
    await expect(page.getByTestId("resistor-reverse-input")).not.toHaveAttribute(
      "aria-invalid",
      "true",
    );

    await assertNoMonoPersian(page);
    await assertNoRawSubscripts(page);
  });

  test("supports non-colliding Ctrl+K quick lookups and fits 390x844 mobile cleanly", async ({
    page,
  }) => {
    await page.goto("./");
    await expect(page.getByText("7/9")).toBeVisible();
    const dialog = page.getByRole("dialog");

    for (const [query, expected] of [
      ["PT100 100 C", "138.506"],
      ["Type K 400 C", "16.397"],
      ["12 mA", "50.00"],
      ["IP69K", "IP69K"],
      ["IK08", "5"],
      ["Ex d IIC T4", "ATEX"],
      ["PT-101A", "PT-101A"],
      ["10LBA10AA001", "LBA"],
      ["30 kW 400V", "54.7"],
      ["Dyn11", "330"],
      ["25 mm2 cable", "119"],
      ["AWG 10", "35"],
      ["SMD 472", "4.7"],
      ["SMD 68S", "49.9"],
      ["EIA 01C", "10"],
      ["M20 gland", "20.3"],
      // Verify zero collision with MOD-01/02/03
      ["25 bar to psi", "362.59"],
      ["316L", "AISI 316L"],
      ["50 H7/g6", "+9"],
    ] as const) {
      await page.keyboard.press("Control+k");
      await expect(dialog).toBeVisible();
      await dialog.getByRole("combobox").fill(query);
      await expect(
        dialog.getByText(new RegExp(expected.replace(/[+.]/g, "\\$&"))).first(),
      ).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
    }

    // Standard-prefix query "ISO-286" must NOT emit bogus ISA-5.1 parse
    await page.keyboard.press("Control+k");
    await expect(dialog).toBeVisible();
    await dialog.getByRole("combobox").fill("ISO-286");
    await expect(dialog.getByText(/Loop 286|لوپ 286/i)).toHaveCount(0);
    await page.keyboard.press("Escape");

    // Conversion query "5 mA to A" must NOT emit a 4-20 mA NAMUR quick-loop result
    await page.keyboard.press("Control+k");
    await expect(dialog).toBeVisible();
    await dialog.getByRole("combobox").fill("5 mA to A");
    await expect(dialog.getByText(/NAMUR:/i)).toHaveCount(0);
    await page.keyboard.press("Escape");

    // "AWG 10" deep-link pre-filters NEC table
    await page.goto("./#/electrical?tab=cables&sub=nec&awg=10%20AWG");
    await expect(page.getByText("10 AWG").first()).toBeVisible();
    await expect(page.getByText("14 AWG")).toHaveCount(0);

    await page.setViewportSize({ width: 390, height: 844 });
    for (const [route, readyTestId] of [
      ["./#/instrumentation?tab=signal", "inst-readout-pv"],
      ["./#/instrumentation?tab=rtd", "rtd-readout-ohm"],
      ["./#/instrumentation?tab=tc", "tc-readout-mv"],
      ["./#/instrumentation?tab=enclosure", "inst-ip-result"],
      ["./#/instrumentation?tab=tags", "inst-isa-result"],
      ["./#/electrical?tab=power", "elec-readout-current"],
      ["./#/electrical?tab=cables", "cbl-recommended-size"],
      ["./#/electrical?tab=transformer", "transformer-vector-clock-svg"],
      ["./#/electrical?tab=earthing", "pe-readout-adiabatic"],
      ["./#/electrical?tab=resistor", "resistor-graphic-svg"],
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
