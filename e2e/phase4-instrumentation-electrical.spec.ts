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
      /\b(?:R_max|R_tot|R_total|V_s|V_min|P_in|P_shaft|Q_c|cosφ_1|cosφ_2|I_z|k_1|k_2|PFD_avg)\b/;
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
    await expect(page.getByTestId("save-calc-loop-budget")).toBeVisible();
    await expect(page.getByText("حاشیه ولتاژ")).toBeVisible();
    await expect(page.getByText("مقاومت بار / کارت AI")).toBeVisible();

    // QA-56: Switching 0–20 mA -> 0–10 V remaps proportionally and OOR shows warning pill
    await page
      .getByTestId("inst-signal-type")
      .getByRole("button", { name: /0–20 mA/i })
      .click();
    await page.getByTestId("inst-signal-input").fill("12");
    await page
      .getByTestId("inst-signal-type")
      .getByRole("button", { name: /0–10 V/i })
      .click();
    await expect(page.getByTestId("inst-signal-input")).toHaveValue("6");
    await page.getByTestId("inst-signal-input").fill("12");
    await expect(page.getByTestId("inst-signal-oor-status")).toBeVisible();
    await page
      .getByTestId("inst-signal-type")
      .getByRole("button", { name: /4–20 mA/i })
      .click();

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

    // RTD solver with Persian digits + QA-64/QA-65 continuity & exact table rounding
    await page.getByTestId("inst-tabs").getByRole("button", { name: /RTD/i }).click();
    await page.getByTestId("rtd-value-input").fill("۱۰۰");
    await expect(page.getByTestId("rtd-readout-ohm")).toContainText("138.506");
    await expect(page.getByText("692.528").first()).toBeVisible();
    await expect(page.getByText("1385.055").first()).toBeVisible();
    await page
      .getByTestId("rtd-mode-selector")
      .getByRole("button", { name: /مقاومت.*دما|Resistance.*Temp/i })
      .click();
    await expect(page.getByTestId("rtd-value-input")).toHaveValue("138.506");
    await page.getByTestId("rtd-type-selector").getByRole("button", { name: "PT500" }).click();
    await expect(page.getByTestId("rtd-value-input")).not.toHaveAttribute("aria-invalid", "true");
    await page.getByTestId("rtd-type-selector").getByRole("button", { name: "PT1000" }).click();
    await expect(page.getByTestId("rtd-value-input")).not.toHaveAttribute("aria-invalid", "true");
    await page
      .getByTestId("rtd-type-selector")
      .getByRole("button", { name: "PT100", exact: true })
      .click();

    // Thermocouple Type K CJC + QA-72 continuity + QA-66 zero English "to" in FA + ComparisonDrawer FA->EN zero Persian leak
    await page
      .getByTestId("inst-tabs")
      .getByRole("button", { name: /ITS-90|ترموکوپل/i })
      .click();
    await expect(page.getByTestId("tc-readout-mv")).toContainText("15.397");
    expect((await page.locator("main").innerText()).match(/\b\d+\s+to\s+\d+\b/)).toBeNull();
    await page
      .getByTestId("tc-mode-selector")
      .getByRole("button", { name: /ولتاژ.*دما|EMF.*Temp/i })
      .click();
    await expect(page.getByTestId("tc-value-input")).toHaveValue("15.397");
    await expect(page.getByTestId("tc-value-input")).not.toHaveAttribute("aria-invalid", "true");
    await page
      .getByTestId("tc-mode-selector")
      .getByRole("button", { name: /دما.*ولتاژ|Temp.*EMF/i })
      .click();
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
    // QA-70: Flameproof translation must NOT contain "شعله‌پذیر"
    await page.getByTestId("inst-atex-input").fill("II 2G Ex db IIC T4 Gb");
    expect(await page.locator("main").innerText()).not.toContain("شعله‌پذیر");
    await expect(page.getByText(/محفظه ضدانفجار \/ ضدشعله|Flameproof/i).first()).toBeVisible();

    // ISA-5.1 & KKS decoder + QA-69 non-crushed headings & dedicated badges
    await page
      .getByTestId("inst-tabs")
      .getByRole("button", { name: /Tags|ISA/i })
      .click();
    await expect(page.getByTestId("inst-isa-result")).toContainText("PT-101A");
    await expect(page.getByTestId("inst-kks-result")).toContainText("10LBA10AA001");
    await expect(page.getByRole("button", { name: /ISA-5\.1 · 2022/ }).first()).toBeVisible();
    await expect(page.getByRole("button", { name: /VGB-B 105 \(KKS\)/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /IEC 61508 \/ IEC 61511/ })).toBeVisible();
    const headingWidths = await page.evaluate(() =>
      Array.from(document.querySelectorAll("[data-surface-card-heading]")).map(
        (el) => el.getBoundingClientRect().width,
      ),
    );
    for (const w of headingWidths) {
      expect(w).toBeGreaterThanOrEqual(160);
    }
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
    await expect(page.getByTestId("save-calc-pf-correction")).toBeVisible();
    // QA-76: PF correction bank cites IEEE Std 141 + IEC 60831-1, not IEC 60034-1
    await expect(page.getByRole("button", { name: /IEEE Std 141/ }).first()).toBeVisible();
    await expect(page.getByRole("button", { name: /IEC 60831-1/ }).first()).toBeVisible();

    // QA-74 & QA-75: DC + Solve for Power highlights P_shaft = 20.46 kW, P_in = 22.00 kW, disabled cosφ
    await page.getByTestId("elec-power-system").getByRole("button", { name: "DC" }).click();
    await expect(page.getByTestId("elec-pf-input")).toBeDisabled();
    await expect(page.getByText(/ثابت = ۱ در DC|Fixed = 1 in DC/)).toBeVisible();
    await expect(page.getByText(/ولتاژ DC|DC Voltage/).first()).toBeVisible();
    await page
      .getByTestId("elec-power-solve")
      .getByRole("button", { name: /توان|Power/i })
      .click();
    await expect(page.getByTestId("elec-readout-pshaft")).toContainText("20.46");
    await expect(page.getByTestId("elec-readout-pshaft")).toHaveClass(/border-accent/);
    await expect(page.getByTestId("elec-readout-pin")).toContainText("22.00");
    await page
      .getByTestId("elec-power-solve")
      .getByRole("button", { name: /جریان|Current/i })
      .click();
    await page
      .getByTestId("elec-power-system")
      .getByRole("button", { name: /۳ فاز|3-Phase/i })
      .click();

    // Empty input neutral
    await page.getByTestId("elec-kw-input").fill("");
    await expect(page.getByTestId("elec-readout-current")).toContainText("—");
    await expect(page.locator('[role="alert"]')).toHaveCount(0);

    // Cable sizing + QA-77..81, QA-83 + ComparisonDrawer FA->EN zero leak + ISIRI + NEC
    await page
      .getByTestId("elec-tabs")
      .getByRole("button", { name: /کابل|Cable/i })
      .click();
    await expect(page.getByTestId("cbl-recommended-size")).toBeVisible();
    // QA-77: All 4 row-1 controls have aligned labels
    const row1 = page.getByTestId("cbl-row1-controls");
    for (const lbl of ["نوع شبکه", "جنس هادی", "عایق کابل", "روش نصب (IEC)"]) {
      await expect(row1.getByText(lbl)).toBeVisible();
    }
    // QA-78: Localized FA installation method options (no English "Clipped Direct")
    const methodText = await page.getByTestId("cbl-method-select").innerText();
    expect(methodText).toContain("روش");
    expect(methodText).toContain("نصب مستقیم");
    expect(methodText).not.toContain("Clipped Direct");
    // QA-79: Auto voltage default switch (400 -> 230 -> 400; custom 690 preserved)
    await expect(page.getByTestId("cbl-voltage-input")).toHaveValue("400");
    await page.getByTestId("cbl-system-control").getByRole("button", { name: "تک‌فاز" }).click();
    await expect(page.getByTestId("cbl-voltage-input")).toHaveValue("230");
    await page.getByTestId("cbl-system-control").getByRole("button", { name: "۳ فاز" }).click();
    await expect(page.getByTestId("cbl-voltage-input")).toHaveValue("400");
    await page.getByTestId("cbl-voltage-input").fill("690");
    await page.getByTestId("cbl-system-control").getByRole("button", { name: "تک‌فاز" }).click();
    await expect(page.getByTestId("cbl-voltage-input")).toHaveValue("690");
    await page.getByTestId("cbl-system-control").getByRole("button", { name: "۳ فاز" }).click();
    await page.getByTestId("cbl-voltage-input").fill("400");
    // QA-80: Absolute voltage drop rendered in caption (<p>), not value/unit row
    await expect(page.getByTestId("cbl-readout-drop").locator("p")).toContainText("افت مطلق:");
    // QA-81: IEC headers include (A)
    await expect(page.getByRole("columnheader", { name: /PVC C \(A\)/ })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /XLPE C \(A\)/ })).toBeVisible();

    const compareBtns = page.getByRole("button", { name: /افزودن به مقایسه|Add to compare/i });
    await compareBtns.nth(0).click();
    await compareBtns.nth(1).click();

    await page.getByTestId("elec-cable-subtabs").getByRole("button", { name: /ISIRI/i }).click();
    await expect(page.getByText("ISIRI 3569-1").first()).toBeVisible();
    await expect(page.getByRole("button", { name: /DIN VDE 0276/ }).first()).toBeVisible();
    await page.getByTestId("elec-cable-subtabs").getByRole("button", { name: /NEC/i }).click();
    await expect(page.getByText("14 AWG").first()).toBeVisible();
    // QA-81 & QA-83: NEC headers include مقطع (mm²) and (A)
    await expect(page.getByRole("columnheader", { name: /مقطع \(mm²\)/ })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Cu 75 °C \(A\)/ })).toBeVisible();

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

    // Switch back to FA to verify QA-82, QA-84..88, QA-91 in Persian RTL
    await page.getByTestId("locale-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    // Transformer vector clock SVG + QA-82 localized phase shifts & IEC 60076-1 badge
    await page
      .getByTestId("elec-tabs")
      .getByRole("button", { name: /Vector|گروه برداری/i })
      .click();
    await expect(page.getByTestId("transformer-vector-clock-svg")).toBeVisible();
    const vgText = await page.locator("main").innerText();
    expect(vgText).not.toMatch(/\blead\b/i);
    expect(vgText).toContain("تقدم");
    expect(vgText).toContain("تأخر");
    expect(vgText).toContain("هم‌فاز");
    await expect(page.getByRole("button", { name: /IEC 60076-1/ }).first()).toBeVisible();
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

    // Earthing PE + Glands (QA-84 2-row form, QA-85 header, EN 62444 / DIN 40430 badges)
    await page
      .getByTestId("elec-tabs")
      .getByRole("button", { name: /Earthing|ارت/i })
      .click();
    await expect(page.getByTestId("pe-numeric-row")).toBeVisible();
    await expect(page.getByTestId("pe-conductor-row")).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /سایز آچار \(mm\)/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /EN 62444/ }).first()).toBeVisible();
    await expect(page.getByRole("button", { name: /DIN 40430/ }).first()).toBeVisible();
    await expect(page.getByTestId("pe-readout-adiabatic")).toContainText("55.0");
    await expect(page.getByTestId("pe-readout-recommended")).toContainText("70");

    // Resistor + SMD + SVG (QA-86 badges, QA-87 compact EIA-96 grid, QA-88/91 aligned hints)
    await page
      .getByTestId("elec-tabs")
      .getByRole("button", { name: /Resistor|مقاومت/i })
      .click();
    await expect(page.getByTestId("resistor-graphic-svg")).toBeVisible();
    await expect(page.getByTestId("resistor-band-selects")).toHaveAttribute("dir", "ltr");
    await expect(page.getByTestId("resistor-band-d1")).toContainText("(4)");
    await expect(page.getByTestId("resistor-band-tol")).toContainText("(±5%)");
    await expect(page.getByTestId("eia96-multiplier-strip")).toBeVisible();
    await expect(page.getByTestId("eia96-compact-grid")).toBeVisible();
    // QA-86: EIA-96 badge present on SMD/E96 & compact grid cards, absent on 4/5-band color card
    const eiaBadges = page.getByRole("button", { name: /EIA-96/ });
    await expect(eiaBadges).toHaveCount(2);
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
    await expect(page.getByText(/10\/10|۱۰\/۱۰/).first()).toBeVisible();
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
