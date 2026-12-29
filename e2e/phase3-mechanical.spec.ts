import { expect, test } from "@playwright/test";

test.describe("Phase 3 — MOD-03 Mechanical, Piping, Fluids & ISO 286", () => {
  test("navigates all 6 tabs, verifies pipes/flanges/fittings/steam/API 598/bolts, and zero external origins", async ({
    page,
  }) => {
    const externalRequests: string[] = [];
    page.on("request", (req) => {
      const url = new URL(req.url());
      if (
        url.protocol.startsWith("http") &&
        url.hostname !== "127.0.0.1" &&
        url.hostname !== "localhost"
      ) {
        externalRequests.push(req.url());
      }
    });

    await page.goto("./#/mechanical");
    await expect(page.getByTestId("mechanical-module-view")).toBeVisible();
    await expect(page.getByTestId("mech-standards-strip")).toBeVisible();

    // Companion #15: Sidebar FA module titles do not truncate on 1280px desktop
    const truncatedSidebarTitles = await page.evaluate(() => {
      const truncated: string[] = [];
      for (const span of document.querySelectorAll<HTMLElement>("aside nav button span.truncate")) {
        if (span.scrollWidth > span.clientWidth + 1) {
          truncated.push(span.textContent?.trim() ?? "");
        }
      }
      return truncated;
    });
    expect(truncatedSidebarTitles).toEqual([]);

    // 1) Pipes NPS 4" Sch 40 + PipeSectionSvg modal
    await expect(page.getByText("114.3").first()).toBeVisible();
    await expect(page.getByText("6.02").first()).toBeVisible();
    await expect(page.getByText("16.08").first()).toBeVisible();
    await page.getByTestId("inspect-pipe-nps-4").click();
    await expect(page.getByTestId("pipe-section-svg")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("pipe-section-svg")).toBeHidden();

    // Switch to Flanges Class 300 (ASME B16.5-2020 tf excl. RF = 30.2 mm) + FlangeBoltCircleSvg
    await page.getByRole("button", { name: /فلنج و گسکت|Flanges & Gaskets/i }).click();
    await page.getByTestId("flange-class-300").click();
    await expect(page.getByText("255").first()).toBeVisible();
    await expect(page.getByText("30.2").first()).toBeVisible();
    // Zero raw underscore t_f in table headers; QA-43 gasket unit (mm); QA-44b dedicated B16.5/B16.20 badge
    const flangeHeaderText = await page.locator("thead").innerText();
    expect(flangeHeaderText).not.toContain("t_f");
    expect(flangeHeaderText).toContain("OD/ID (mm)");
    await expect(
      page.getByRole("button", { name: /ASME B16\.5 \/ B16\.20 · 2020 \/ 2017/ }),
    ).toBeVisible();

    // QA-42: Class 900 & 1500 have zero missing "—" gasket cells
    await page.getByTestId("flange-class-900").click();
    await expect(page.getByText("206.4 / 102.6").first()).toBeVisible();
    const cl900Dashes = await page.locator("tbody tr td:nth-child(9)").allInnerTexts();
    expect(cl900Dashes.some((txt) => txt.trim() === "—")).toBe(false);
    await page.getByTestId("flange-class-1500").click();
    await expect(page.getByText("209.6 / 97.8").first()).toBeVisible();
    const cl1500Dashes = await page.locator("tbody tr td:nth-child(9)").allInnerTexts();
    expect(cl1500Dashes.some((txt) => txt.trim() === "—")).toBe(false);
    await page.getByTestId("flange-class-300").click();

    await page.getByTestId("inspect-flange-fl-4-300").click();
    await expect(page.getByTestId("flange-bolt-circle-svg")).toBeVisible();
    expect(await page.getByRole("dialog").innerText()).not.toContain("t_f");
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("flange-bolt-circle-svg")).toBeHidden();

    // Flange ComparisonDrawer (Class 300 NPS 4" vs NPS 6") + FA -> EN zero Persian leak
    const flangeSearch = page.getByRole("searchbox");
    await flangeSearch.fill('4"');
    await page.locator("tbody tr").first().getByRole("button").first().click();
    await flangeSearch.fill('6"');
    await page.locator("tbody tr").first().getByRole("button").first().click();
    await page
      .locator("header")
      .getByRole("button", { name: /سینی مقایسه|Compare/i })
      .click();
    const flDrawer = page.getByRole("dialog");
    await expect(flDrawer).toBeVisible();
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: /^EN$/i }).click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await page
      .locator("header")
      .getByRole("button", { name: /Compare/i })
      .click();
    const flEnDrawer = page.getByRole("dialog");
    await expect(flEnDrawer).toBeVisible();
    expect(/[\u0600-\u06FF]/.test((await flEnDrawer.innerText()).trim())).toBe(false);
    // Clear comparison items for the profiles test below
    await flEnDrawer.getByRole("button", { name: /Clear/i }).click();
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: /^FA$/i }).click();

    // Switch to Fittings & Olets (QA-44b dedicated ASME B16.9 & QA-45 MSS SP-97 in headerAction)
    await page.getByRole("button", { name: /اتصالات و اولت|Fittings & Olets/i }).click();
    await expect(page.getByText("Weldolet").first()).toBeVisible();
    await expect(page.getByText("152").first()).toBeVisible();
    await expect(page.getByRole("button", { name: /^ASME B16\.9 · 2018$/ })).toBeVisible();
    await expect(page.locator("header").getByRole("button", { name: /MSS SP-97/ })).toBeVisible();

    // Switch to Tube Gauges (BWG 16) — QA-44a dedicated TEMA / ASTM A179 / BS 3737 badge
    await page.getByRole("button", { name: /گیج تیوب|Tube Gauges/i }).click();
    await expect(page.getByText("1.651").first()).toBeVisible();
    await expect(page.getByRole("button", { name: /TEMA \/ ASTM A179 \/ BS 3737/ })).toBeVisible();

    // 2) Send Pipe ID -> Hydraulics (minor loss K + QA-44c Crane badge + QA-46 active roughness preset)
    await page.getByRole("button", { name: /رده‌های لوله|Pipe Schedules/i }).click();
    await page.getByTestId("send-pipe-id-nps-4").click();
    await expect(page.getByTestId("hyd-id-input")).toHaveValue("102.26");
    await expect(page.getByTestId("hyd-k-input")).toBeVisible();
    await expect(page.getByTestId("roughness-preset-commercial-steel")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.getByRole("button", { name: /^Crane TP-410 · 2018$/ })).toBeVisible();
    await page.getByTestId("hyd-k-input").fill("2.5");

    // Empty input neutrality in Hydraulics
    await page.getByTestId("hyd-flow-input").fill("");
    await expect(page.locator('[role="alert"]')).toHaveCount(0);
    await page.getByTestId("hyd-flow-input").fill("50");

    // Valve Cv/Kv tab — QA-44c IEC badge & QA-49 dynamic highlight switching
    await page.getByRole("button", { name: /شیر کنترل|Valve Cv/i }).click();
    await expect(page.getByRole("button", { name: /^IEC 60534-2-1 · 2011$/ })).toBeVisible();
    await page.getByTestId("valve-flow-input").fill("40");
    await page.getByTestId("valve-dp-input").fill("1");
    await expect(page.getByText("46.244").first()).toBeVisible();
    await expect(page.getByTestId("valve-readout-kv")).toHaveClass(/border-accent/);
    await page.getByRole("button", { name: /محاسبه دبی|Solve Flow/i }).click();
    await expect(page.getByTestId("valve-readout-flow")).toHaveClass(/border-accent/);
    await expect(page.getByTestId("valve-readout-kv")).not.toHaveClass(/border-accent/);
    await page.getByRole("button", { name: /محاسبه ΔP|Solve ΔP/i }).click();
    await expect(page.getByTestId("valve-readout-dp")).toHaveClass(/border-accent/);

    // 3) Steam IAPWS-IF97 (QA-50 header, QA-51 mode switch preservation, QA-52 dual invalid)
    await page
      .getByTestId("mechanical-tabs")
      .getByRole("button", { name: /بخار|Steam/i })
      .click();
    await page.getByTestId("steam-value-input").fill("10");
    await expect(page.getByText("179.89").first()).toBeVisible();
    const steamHeaders = await page.locator("thead").innerText();
    expect(steamHeaders).not.toContain("h_fg");
    expect(steamHeaders).toContain("kJ/(kg·K)");

    // QA-51: Switching Pressure 10 bar -> Temperature keeps 179.89 °C
    await page
      .getByTestId("steam-mode-toggle")
      .getByRole("button", { name: /دما|Temperature/i })
      .click();
    await expect(page.getByTestId("steam-value-input")).toHaveValue("179.89");
    await page
      .getByTestId("steam-mode-toggle")
      .getByRole("button", { name: /فشار|Pressure/i })
      .click();
    await expect(page.getByTestId("steam-value-input")).toHaveValue(/^10(?:\.00\d)?$/);

    await page.getByTestId("steam-quality-input").fill("0.85");
    await expect(page.getByTestId("steam-quality-input")).not.toHaveAttribute(
      "aria-invalid",
      "true",
    );
    await page.getByTestId("steam-quality-input").fill("1.5");
    await expect(page.getByTestId("steam-quality-input")).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByTestId("steam-value-input")).not.toHaveAttribute("aria-invalid", "true");

    // QA-52: Simultaneous invalid value + dryness fraction x marks BOTH fields aria-invalid
    await page.getByTestId("steam-value-input").fill("10415");
    await page.getByTestId("steam-quality-input").fill("14111");
    await expect(page.getByTestId("steam-value-input")).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByTestId("steam-quality-input")).toHaveAttribute("aria-invalid", "true");

    await page.getByTestId("steam-quality-input").fill("1");
    await page.getByTestId("steam-value-input").fill("250");
    await expect(page.getByText(/0\.006117/).first()).toBeVisible();
    await page.getByTestId("steam-value-input").fill("10");

    // QA-44d & QA-53: Separated Table 4/5 sub-cards, localized بدون نشت in FA, split API badges
    await page.getByRole("button", { name: /شیرآلات و تست|API Valves/i }).click();
    await expect(page.getByText("1.5 × CWP @ 38 °C")).toBeVisible();
    await expect(page.getByTestId("api598-table4-card")).toBeVisible();
    await expect(page.getByTestId("api598-table5-card")).toBeVisible();
    await expect(page.getByTestId("api598-table5-card")).toContainText("بدون نشت");
    await expect(page.getByTestId("api598-table5-card")).not.toContainText("non-check");
    await expect(page.getByRole("button", { name: /^API 598 ·/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /API 600 \/ 602 \/ 608 \/ 609/ })).toBeVisible();

    // 4) Bolts & Torque (QA-44e dynamic ISO/ASME badges & QA-55 dir="ltr" selects)
    await page
      .getByTestId("mechanical-tabs")
      .getByRole("button", { name: /پیچ|Bolts/i })
      .click();
    await expect(page.getByText("218.5").first()).toBeVisible();
    await expect(page.getByRole("button", { name: /ISO 898-1 \/ VDI 2230/ })).toBeVisible();
    await expect(page.getByTestId("bolt-metric-size")).toHaveAttribute("dir", "ltr");
    await expect(page.getByTestId("bolt-prop-class")).toHaveAttribute("dir", "ltr");
    await page.getByTestId("bolt-metric-size").selectOption("M20");
    await expect(page.getByText("441.0").first()).toBeVisible();
    const boltViewText = await page.getByTestId("mechanical-module-view").innerText();
    expect(boltViewText).not.toContain("F_preload");
    expect(await page.locator("thead").innerText()).not.toContain("A_s");

    // Switch to Imperial Stud mode: badge flips to ASME PCC-1 / ASTM A193 & selects are dir="ltr"
    await page.getByRole("button", { name: /استادبولت|Stud/i }).click();
    await expect(page.getByRole("button", { name: /ASME PCC-1 \/ ASTM A193/ })).toBeVisible();
    await expect(page.getByTestId("stud-size")).toHaveAttribute("dir", "ltr");
    await expect(page.getByTestId("stud-grade")).toHaveAttribute("dir", "ltr");
    const studOptText = await page.getByTestId("stud-size").evaluate((el) => {
      const sel = el as HTMLSelectElement;
      return Array.from(sel.options).map((o) => o.text);
    });
    expect(studOptText.some((txt) => txt.includes('1-1/8" 8-UN'))).toBe(true);
    await page.getByRole("button", { name: /متریک|Metric/i }).click();

    // Neutral empty utilization
    await page.getByTestId("bolt-util-input").fill("");
    await expect(page.locator('[role="alert"]')).toHaveCount(0);

    // 5) Structural Profiles: modal + nested StandardBadge Escape stack + ComparisonDrawer
    await page
      .getByTestId("mechanical-tabs")
      .getByRole("button", { name: /پروفیل|Profiles/i })
      .click();
    const profHeaderText = await page.locator("thead").innerText();
    expect(profHeaderText).not.toContain("I_y");
    expect(profHeaderText).not.toContain("W_y");

    const search = page.getByRole("searchbox");
    await search.fill("IPE 200");
    await expect(page.locator("tbody tr")).toHaveCount(1);
    await page.getByTestId("inspect-profile-ipe-200").click();
    await expect(page.getByTestId("profile-section-svg")).toBeVisible();
    // Open nested StandardBadge inside Profile detail modal
    await page
      .getByRole("dialog")
      .getByRole("button", { name: /EN 10365/i })
      .click();
    await expect(page.getByRole("dialog")).toHaveCount(2);
    // First Escape closes only topmost StandardBadge dialog
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(1);
    await expect(page.getByTestId("profile-section-svg")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);

    await page.locator("tbody tr").first().getByRole("button").first().click();
    await search.fill("HEB 200");
    await expect(page.locator("tbody tr")).toHaveCount(1);
    await page.locator("tbody tr").first().getByRole("button").first().click();

    const headerCompare = page.locator("header").getByRole("button", {
      name: /سینی مقایسه|Compare/i,
    });
    await expect(headerCompare).toContainText(/[2۲]/);
    await headerCompare.click();
    const drawer = page.getByRole("dialog");
    await expect(drawer.getByText("IPE 200").first()).toBeVisible();
    await expect(drawer.getByText("HEB 200").first()).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();

    // Switch to English, reopen ComparisonDrawer and verify zero leftover Persian inside comparison
    await page.getByRole("button", { name: /^EN$/i }).click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await page
      .locator("header")
      .getByRole("button", { name: /Compare/i })
      .click();
    const enDrawer = page.getByRole("dialog");
    await expect(enDrawer).toBeVisible();
    expect(/[\u0600-\u06FF]/.test((await enDrawer.innerText()).trim())).toBe(false);
    await page.keyboard.press("Escape");

    expect(externalRequests).toEqual([]);
  });

  test("verifies ISO 286 fits (clearance, interference, transition, narrow SVG anti-collision) across 4 styles", async ({
    page,
  }) => {
    await page.goto("./#/mechanical?tab=iso286");
    await page.getByTestId("iso286-diameter-input").fill("۵۰");
    await page.getByTestId("iso286-preset-H7-g6").click();
    await expect(page.getByText("+9 / +50")).toBeVisible();
    await expect(page.getByTestId("iso286-svg-diagram")).toBeVisible();

    // Interference H7/p6 & Transition H7/k6
    await page.getByTestId("iso286-preset-H7-p6").click();
    await expect(page.getByText("-42 / -1")).toBeVisible();
    await page.getByTestId("iso286-preset-H7-k6").click();
    await expect(page.getByText(/-18 \/ \+23/)).toBeVisible();

    // Narrow zone anti-collision: Ø10 H6/h5 labels must NOT overlap
    await page.goto("./#/mechanical?tab=iso286&d=10&hole=H6&shaft=h5");
    const esBox = await page.getByTestId("svg-hole-es").boundingBox();
    const eiBox = await page.getByTestId("svg-hole-ei").boundingBox();
    expect(esBox).not.toBeNull();
    expect(eiBox).not.toBeNull();
    if (esBox && eiBox) {
      expect(eiBox.y - esBox.y).toBeGreaterThanOrEqual(10);
    }

    // Out-of-range guard
    await page.getByTestId("iso286-diameter-input").fill("600");
    await expect(page.locator('[role="alert"]')).toHaveCount(1);

    // Neutral empty input
    await page.getByTestId("iso286-diameter-input").fill("");
    await expect(page.locator('[role="alert"]')).toHaveCount(0);
    await page.getByTestId("iso286-diameter-input").fill("50");

    // Verify all 4 styles + Outdoor High-Contrast keep SVG visible
    for (const style of ["swiss-precision", "blueprint-cad", "anodized-panel", "prism-glass"]) {
      await page.evaluate((s) => document.documentElement.setAttribute("data-style", s), style);
      await expect(page.getByTestId("iso286-svg-diagram")).toBeVisible();
    }
    await page.evaluate(() => document.documentElement.setAttribute("data-contrast", "outdoor"));
    await expect(page.getByTestId("iso286-svg-diagram")).toBeVisible();
  });

  test("supports Ctrl+K quick lookups without colliding with MOD-01/MOD-02 and fits 390x844 mobile", async ({
    page,
  }) => {
    await page.goto("./");
    await expect(page.getByText(/10\/10|۱۰\/۱۰/).first()).toBeVisible();
    const dialog = page.getByRole("dialog");

    for (const [query, expected] of [
      ["4 in sch 40", "114.3"],
      ["50 H7/g6", "+9"],
      ["600 H7/g6", "ISO 286"],
      ["IPE 200", "22.4"],
      ["steam 10 bar", "179.89"],
      ["steam 10 MPa", "311.00"],
      ["steam 250 bar", "0.006117"],
      ["M16 8.8", "218.5"],
      ["weldolet", "Weldolet"],
      ["25 bar to psi", "362.59"],
      ["316L", "AISI 316L"],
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

    // Mobile 390x844 zero horizontal page overflow
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("./#/mechanical?tab=iso286");
    await expect(page.getByTestId("iso286-svg-diagram")).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    );
    expect(overflow).toBe(false);
  });
});
