import { expect, test } from "@playwright/test";

function attachGuards(page: import("@playwright/test").Page) {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  const externalOrigins: string[] = [];

  page.on("pageerror", (err) => pageErrors.push(String(err)));
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("request", (req) => {
    const url = req.url();
    if (url.startsWith("http://") || url.startsWith("https://")) {
      const host = new URL(url).hostname;
      if (host !== "127.0.0.1" && host !== "localhost") externalOrigins.push(url);
    }
  });

  return {
    assertClean() {
      expect(pageErrors, `pageerror: ${pageErrors.join("; ")}`).toEqual([]);
      expect(consoleErrors, `console.error: ${consoleErrors.join("; ")}`).toEqual([]);
      expect(externalOrigins, `external requests: ${externalOrigins.join("; ")}`).toEqual([]);
    },
  };
}

// 1x1 valid transparent PNG base64 for logo upload test
const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64",
);

test.describe("Phase 7B — 213 RAL, Interactive SVG Charts, Part Schematics, MOD-08 Pro & Unit Profile", () => {
  test("MOD-06 renders complete 213 RAL Classic palette & Dew Point envelope across 4 styles + Outdoor AAA", async ({
    page,
  }) => {
    const guard = attachGuards(page);
    await page.goto("/#/coatings?tab=ral");

    await expect(page.getByText("RAL-213")).toBeVisible();
    // QA-129: RAL series chip isolates `1xxx` in `<bdi dir="ltr">`
    await expect(page.locator('[data-testid="ral-series-1xxx"] bdi[dir="ltr"]')).toHaveText("1xxx");

    // QA-130: Sticky <th> uses 100% opaque solid background even in prism-glass mode
    await page.getByTestId("display-controls-trigger").click();
    await page.getByTestId("style-option-prism-glass").click();
    await page.keyboard.press("Escape");
    const stickyThStyle = await page
      .locator("table thead th")
      .first()
      .evaluate((el) => {
        const cs = getComputedStyle(el);
        return {
          position: cs.position,
          backgroundColor: cs.backgroundColor,
        };
      });
    expect(stickyThStyle.position).toBe("sticky");
    expect(stickyThStyle.backgroundColor).not.toMatch(
      /rgba\(\s*\d+,\s*\d+,\s*\d+,\s*0(\.\d+)?\s*\)/,
    );

    const searchInput = page.locator('input[type="search"]').first();
    await searchInput.fill("RAL 1000");
    await expect(page.getByText("RAL 1000").first()).toBeVisible();
    await searchInput.fill("RAL 9023");
    await expect(page.getByText("RAL 9023").first()).toBeVisible();

    // Switch to DFT/Dew Point chart
    await page.goto("/#/coatings?tab=dft");
    const dpSvg = page.getByTestId("dewpoint-envelope-svg");
    await expect(dpSvg).toBeVisible();
    const box = await dpSvg.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThan(200);
    expect(box?.height ?? 0).toBeGreaterThan(100);

    // M-03 regression: low humidity (RH = 5%) clamps live marker inside left Y-axis (>= PAD_L = 54)
    const rhInput = page.getByTestId("dew-rh-input");
    const prevRh = await rhInput.inputValue();
    await rhInput.fill("5");
    await expect(page.getByTestId("dewpoint-live-marker")).toBeVisible();
    const markerCx = Number(
      (await page.getByTestId("dewpoint-live-marker").getAttribute("cx")) ?? "0",
    );
    expect(markerCx).toBeGreaterThanOrEqual(54);
    await rhInput.fill(prevRh || "60");

    // Check Outdoor AAA toggle & 4 styles quickly without errors
    await page.getByTestId("display-controls-trigger").click();
    await page.getByTestId("style-option-blueprint-cad").click();
    await page.getByTestId("style-option-anodized-panel").click();
    await page.getByTestId("style-option-prism-glass").click();
    await page.getByTestId("outdoor-contrast-toggle").click();
    await page.keyboard.press("Escape");
    const aaaBox = await dpSvg.boundingBox();
    expect(aaaBox?.width ?? 0).toBeGreaterThan(200);

    // Ensure no Persian text uses JetBrains Mono
    const badMono = await page.evaluate(() => {
      const els = Array.from(document.querySelectorAll("*"));
      const faRe = /[\u0600-\u06FF]/;
      const offenders: string[] = [];
      for (const el of els) {
        if (el.children.length > 0) continue;
        const txt = el.textContent?.trim() ?? "";
        if (!faRe.test(txt)) continue;
        const ff = getComputedStyle(el).fontFamily.toLowerCase();
        if (ff.includes("jetbrains")) offenders.push(txt.slice(0, 30));
      }
      return offenders;
    });
    expect(badMono).toEqual([]);

    guard.assertClean();
  });

  test("renders all 3 interactive charts & 11 industrial part SVGs across MOD-03, MOD-04, MOD-05 & MOD-09", async ({
    page,
  }) => {
    const guard = attachGuards(page);

    const assertSvgVisible = async (testId: string) => {
      const loc = page.getByTestId(testId);
      await expect(loc).toBeVisible();
      const box = await loc.boundingBox();
      expect(box?.width ?? 0, `${testId} width`).toBeGreaterThan(80);
      expect(box?.height ?? 0, `${testId} height`).toBeGreaterThan(40);
    };

    // MOD-03
    await page.goto("/#/mechanical?tab=pipes&sub=fittings");
    await assertSvgVisible("fittings-olets-svg");

    await page.goto("/#/mechanical?tab=hydraulics&sub=darcy");
    await assertSvgVisible("hydraulics-curve-svg");

    await page.goto("/#/mechanical?tab=steam&sub=valves");
    await assertSvgVisible("valve-cutaway-svg");
    await page.getByTestId("valve-family-ball").click();
    await expect(page.getByTestId("valve-cutaway-svg")).toContainText("BALL CUTAWAY");

    await page.goto("/#/mechanical?tab=fasteners");
    await assertSvgVisible("fastener-schematic-svg");

    // MOD-04
    await page.goto("/#/instrumentation?tab=signal");
    await assertSvgVisible("loop-wiring-svg");

    await page.goto("/#/instrumentation?tab=rtd");
    await assertSvgVisible("rtd-wiring-svg");

    await page.goto("/#/instrumentation?tab=enclosure");
    await assertSvgVisible("enclosure-ingress-svg");

    // MOD-05
    await page.goto("/#/electrical?tab=cables&sub=sizer");
    await assertSvgVisible("cable-section-svg");

    await page.goto("/#/electrical?tab=earthing");
    await assertSvgVisible("cable-gland-svg");

    // MOD-09
    await page.goto("/#/plant-equipment?tab=pumps");
    await assertSvgVisible("pump-system-curve-svg");

    await page.goto("/#/plant-equipment?tab=psv");
    await assertSvgVisible("psv-orifice-cutaway-svg");

    await page.goto("/#/plant-equipment?tab=vessels");
    await assertSvgVisible("vessel-tank-schematic-svg");
    await assertSvgVisible("api-tank-schematic-svg");

    await page.goto("/#/plant-equipment?tab=vibration");
    await assertSvgVisible("bearing-section-svg");

    guard.assertClean();
  });

  test("MOD-08 Pro: template, logo upload, XLSX/CSV exports, revision control, freeze, offline QR import & unit profile", async ({
    page,
  }) => {
    const guard = attachGuards(page);
    await page.goto("/#/workbench?tab=projects");

    // Create project from template
    await page.getByTestId("wb-templates-btn").click();
    await page.getByTestId("wb-template-pump-motor-skid").click();
    await expect(page.getByTestId("wb-saved-sheet-card")).toHaveCount(2);

    // QA-134: Project subtitle keeps `Rev. 0` intact in `<bdi dir="ltr">` & sheet badges localize moduleId
    await expect(
      page.locator('[data-testid="wb-project-subtitle"] bdi[dir="ltr"]').first(),
    ).toContainText("Rev. 0");
    const sheetBadgeTexts = await page.getByTestId("wb-sheet-module-badge").allInnerTexts();
    for (const badgeText of sheetBadgeTexts) {
      expect(badgeText).not.toMatch(
        /\b(converter|mechanical|plant-equipment|instrumentation|electrical)\b/,
      );
    }

    // Freeze / unlock sheet 0 (and verify M-01: adjacent sheet cannot move frozen sheet)
    await page.getByTestId("wb-sheet-freeze-0").click();
    await expect(page.getByTestId("wb-sheet-note-0")).toBeDisabled();
    await expect(page.getByTestId("wb-sheet-delete-0")).toBeDisabled();
    await expect(page.getByTestId("wb-sheet-move-up-1")).toBeDisabled();
    await page.getByTestId("wb-sheet-freeze-0").click();
    await expect(page.getByTestId("wb-sheet-note-0")).toBeEnabled();
    await expect(page.getByTestId("wb-sheet-move-up-1")).toBeEnabled();

    // Add revision entry (IFC)
    await page.getByTestId("wb-add-revision-btn").click();
    await page.getByTestId("wb-rev-code-input").fill("Rev. B");
    await page.getByTestId("wb-rev-status-select").selectOption("IFC");
    await page.getByTestId("wb-rev-desc-input").fill("Issued for construction");
    await page.getByTestId("wb-save-revision-confirm").click();
    await expect(page.getByTestId("wb-active-doc-status")).toContainText("IFC");

    // Upload custom PNG logo via Edit Project modal
    await page.getByRole("button", { name: /ویرایش مشخصات|Edit Metadata/i }).click();
    await page.getByTestId("wb-logo-input").setInputFiles({
      name: "client-logo.png",
      mimeType: "image/png",
      buffer: TINY_PNG,
    });
    await expect(page.getByTestId("wb-logo-remove")).toBeVisible();
    await page.getByTestId("wb-save-project-confirm").click();

    // Offline QR share & round-trip import via hash URL
    await page.getByTestId("wb-sheet-share-0").click();
    const qrSvg = page.getByTestId("wb-share-qr-svg");
    await expect(qrSvg).toBeVisible();
    const qrBox = await qrSvg.boundingBox();
    expect(qrBox?.width ?? 0).toBeGreaterThan(100);
    const shareText = (await page.getByRole("dialog").innerText()).match(
      /https?:\/\/[^\s]+#\/workbench\?share=[A-Za-z0-9_-]+/,
    )?.[0];
    expect(shareText).toBeTruthy();
    await page.keyboard.press("Escape");

    // Switch to PDF Export tab & verify custom logo, status, revision table + PDF/XLSX/CSV binaries
    await page.getByTestId("workbench-tabs").getByRole("button", { name: /PDF/i }).click();
    await expect(page.getByTestId("iso7200-custom-logo")).toBeVisible();
    await expect(page.getByTestId("iso7200-doc-status")).toContainText("IFC");
    await expect(page.getByTestId("iso7200-revision-table")).toContainText("Rev. B");

    // PDF download
    const pdfDlPromise = page.waitForEvent("download");
    await page.getByTestId("workbench-download-pdf-btn").click();
    const pdfDl = await pdfDlPromise;
    expect(pdfDl.suggestedFilename().endsWith(".pdf")).toBe(true);
    const pdfPath = await pdfDl.path();
    const fs = await import("node:fs");
    const pdfBytes = fs.readFileSync(pdfPath ?? "");
    expect(pdfBytes.subarray(0, 7).toString("latin1")).toBe("%PDF-1.");
    expect(pdfBytes.length).toBeGreaterThan(2000);

    // XLSX download
    const xlsxDlPromise = page.waitForEvent("download");
    await page.getByTestId("wb-export-xlsx").click();
    const xlsxDl = await xlsxDlPromise;
    expect(xlsxDl.suggestedFilename().endsWith(".xlsx")).toBe(true);
    const xlsxPath = await xlsxDl.path();
    const xlsxBytes = fs.readFileSync(xlsxPath ?? "");
    expect(xlsxBytes[0]).toBe(0x50);
    expect(xlsxBytes[1]).toBe(0x4b);
    expect(xlsxBytes[2]).toBe(0x03);
    expect(xlsxBytes[3]).toBe(0x04);

    // CSV download (UTF-8 BOM)
    const csvDlPromise = page.waitForEvent("download");
    await page.getByTestId("wb-export-csv").click();
    const csvDl = await csvDlPromise;
    expect(csvDl.suggestedFilename().endsWith(".csv")).toBe(true);
    const csvPath = await csvDl.path();
    const csvBytes = fs.readFileSync(csvPath ?? "");
    expect(csvBytes[0]).toBe(0xef);
    expect(csvBytes[1]).toBe(0xbb);
    expect(csvBytes[2]).toBe(0xbf);

    // Navigate directly to shared QR URL → import modal
    if (shareText) {
      const hashPart = shareText.slice(shareText.indexOf("#"));
      await page.goto(`/${hashPart}`);
      await expect(page.getByTestId("wb-shared-import-modal")).toBeVisible();
      await page.getByTestId("wb-shared-import-confirm").click();
      await expect(page.getByTestId("wb-saved-sheet-card")).toHaveCount(3);
    }

    // Switch Global Unit Profile to US Imperial and confirm cues
    await page.getByTestId("display-controls-trigger").click();
    await page.getByTestId("unit-profile-control").getByRole("button").nth(2).click();
    await page.keyboard.press("Escape");

    await page.goto("/#/converter");
    await expect(page.getByTestId("unit-profile-quick-chip")).toBeVisible();
    await page.goto("/#/plant-equipment?tab=pumps");
    await expect(page.getByTestId("plant-unit-profile-cue")).toContainText("US gpm");

    // Verify 390×844 mobile zero horizontal overflow (Dew Point + Hydraulics Curve SVG QA-131)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#/coatings?tab=dft");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow).toBe(false);

    await page.goto("/#/mechanical?tab=hydraulics&sub=darcy");
    await expect(page.getByTestId("hydraulics-curve-svg")).toBeVisible();
    await expect(page.getByTestId("hydraulics-mult-grid")).toBeVisible();
    const hydOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(hydOverflow).toBe(false);

    guard.assertClean();
  });
});
