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

test.describe("Phase 7C — MOD-10 Process Piping, Guardrails & 4-Stage Pipelines", () => {
  test("auto-discovers MOD-10 (10/10 active), supports non-colliding Ctrl+K quick search, and checks empty-input neutrality", async ({
    page,
  }) => {
    const guard = attachGuards(page);
    await page.goto("./");
    await expect(page.getByText(/10\/10|۱۰\/۱۰/).first()).toBeVisible();

    const trigger = page.getByTestId("command-palette-trigger");
    await trigger.click();
    const input = page.getByRole("combobox");
    for (const [query, expected] of [
      ["B31.3", "MOD-10"],
      ["هیدروتست", "345"],
      ["ASTM C680", "C680"],
      ["ASTM C 680", "C680"],
      ["50 H7/g6", "+9"],
      ["SMD 68S", "49.9"],
      ["TEMA AES", "AES"],
    ] as const) {
      await input.fill(query);
      await expect(page.getByRole("dialog")).toContainText(expected);
    }
    await page.keyboard.press("Escape");

    // Empty-input neutrality on all 3 MOD-10 tabs
    await page.goto("/#/process-piping?tab=thickness");
    await page.getByTestId("b313-pressure-input").fill("");
    await expect(page.getByTestId("b313-out-t")).toContainText("—");
    await expect(page.getByTestId("b313-thick-wall-alert")).toBeHidden();

    await page.getByTestId("process-piping-tabs").getByRole("button").nth(1).click();
    await page.getByTestId("b313-test-p").fill("");
    await expect(page.getByTestId("b313-test-out-pt")).toContainText("—");

    await page.getByTestId("process-piping-tabs").getByRole("button").nth(2).click();
    await page.getByTestId("ins-thickness-input").fill("");
    await expect(page.getByTestId("ins-out-ts")).toContainText("—");

    guard.assertClean();
  });

  test("verifies B31.3 guardrails, §345 hydro/pneumatic, ASTM C680 SVG across 4 styles + Outdoor AAA, BiDi & 390×844 mobile", async ({
    page,
  }) => {
    const guard = attachGuards(page);
    await page.goto("/#/process-piping?tab=thickness");

    await expect(page.getByTestId("b313-out-schedule")).toContainText("Sch 30");
    // M-02: Weld strength factor W live update
    await page.getByTestId("b313-w-input").fill("0.8");
    const tWithW08Text = (await page.getByTestId("b313-out-t").textContent()) ?? "";
    const tWithW08Match = tWithW08Text.match(/(\d+(?:\.\d+)?)/);
    expect(Number(tWithW08Match?.[1] ?? 0)).toBeGreaterThan(3.5);
    await page.getByTestId("b313-w-input").fill("1.0");
    await page.getByTestId("b313-pressure-input").fill("700");
    await expect(page.getByTestId("b313-thick-wall-alert")).toBeVisible();
    await page.getByTestId("b313-pressure-input").fill("40");

    // Tab 2: Hydrostatic -> 0.90*Sy warning -> Pneumatic hazard
    await page.getByTestId("b313-send-to-hydrotest").click();
    await expect(page.getByTestId("b313-test-out-pt")).toBeVisible();
    await expect(page.getByTestId("b313-test-mill-tol-cue")).toBeVisible();
    await page.getByTestId("b313-test-p").fill("100");
    await expect(page.getByTestId("b313-yield-alert")).toBeVisible();

    await page.getByTestId("b313-test-mode").getByRole("button").nth(1).click();
    await expect(page.getByTestId("b313-pneumatic-warning")).toBeVisible();

    // Tab 3: ASTM C680 burn hazard, cold condensation & SVG across 4 styles + Outdoor AAA
    await page.getByTestId("process-piping-tabs").getByRole("button").nth(2).click();
    const svg = page.getByTestId("insulated-pipe-section-svg");
    await expect(svg).toBeVisible();

    await page.getByTestId("ins-thickness-input").fill("10");
    await expect(page.getByTestId("insulation-burn-guardrail")).toBeVisible();
    await page.getByTestId("ins-thickness-input").fill("75");

    // Cold service condensation guardrail
    await page.getByTestId("ins-material-select").selectOption("pir");
    await page.getByTestId("ins-tp-input").fill("5");
    await page.getByTestId("ins-ta-input").fill("32");
    await page.getByTestId("ins-rh-input").fill("80");
    await page.getByTestId("ins-thickness-input").fill("10");
    await expect(page.getByTestId("insulation-condensation-guardrail")).toBeVisible();
    await page.getByTestId("ins-thickness-input").fill("50");

    // 4 styles + Outdoor AAA
    await page.getByTestId("display-controls-trigger").click();
    await page.getByTestId("style-option-blueprint-cad").click();
    await page.getByTestId("style-option-anodized-panel").click();
    await page.getByTestId("style-option-prism-glass").click();
    await page.getByTestId("outdoor-contrast-toggle").click();
    await page.keyboard.press("Escape");
    const box = await svg.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThan(150);

    // M-01: Assert legend <text> containment inside legend box in FA RTL
    const assertLegendContainment = async (label: string) => {
      const violations = await page.evaluate(() => {
        const legendRect = document.querySelector('[data-testid="insulated-pipe-legend-box"]');
        const texts = document.querySelectorAll('[data-testid="insulated-pipe-legend"] text');
        if (!legendRect) return ["missing legend box"];
        const r = legendRect.getBoundingClientRect();
        const errs: string[] = [];
        for (const t of texts) {
          const tb = t.getBoundingClientRect();
          if (tb.left < r.left - 1 || tb.right > r.right + 1) {
            errs.push(
              `${t.textContent?.trim()}: [${tb.left.toFixed(1)}, ${tb.right.toFixed(1)}] vs [${r.left.toFixed(1)}, ${r.right.toFixed(1)}]`,
            );
          }
        }
        return errs;
      });
      expect(violations, `Legend text overflow (${label})`).toEqual([]);
    };
    await assertLegendContainment("FA RTL");

    // Zero font-mono on Persian text
    const badMono = await page.evaluate(() => {
      const faRe = /[\u0600-\u06FF]/;
      const offenders: string[] = [];
      for (const el of document.querySelectorAll('[data-testid="process-piping-module-view"] *')) {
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

    // 390×844 mobile zero horizontal overflow across all 3 tabs
    await page.setViewportSize({ width: 390, height: 844 });
    for (let i = 0; i < 3; i++) {
      await page.getByTestId("process-piping-tabs").getByRole("button").nth(i).click();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow, `MOD-10 tab ${i} horizontal overflow`).toBe(false);
    }

    // m-06: Switch to English (LTR), assert zero leaked Persian across all 3 tabs & legend containment
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.getByTestId("locale-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await page.getByTestId("process-piping-tabs").getByRole("button").nth(2).click();
    await assertLegendContainment("EN LTR");
    for (let i = 0; i < 3; i++) {
      await page.getByTestId("process-piping-tabs").getByRole("button").nth(i).click();
      const leakedFa = await page.evaluate(() => {
        const text =
          document.querySelector('[data-testid="process-piping-module-view"]')?.textContent ?? "";
        const m = text.match(/[\u0600-\u06FF]+/g);
        return m ?? [];
      });
      expect(leakedFa, `EN LTR leaked Persian on MOD-10 tab ${i}`).toEqual([]);
    }
    await page.getByTestId("locale-toggle").click();

    guard.assertClean();
  });

  test("executes full 4-stage cross-module pipeline MOD-10 -> MOD-03 -> MOD-09 -> MOD-05 -> MOD-08", async ({
    page,
  }) => {
    const guard = attachGuards(page);

    // Stage 1: MOD-10 B31.3 -> extract nominal ID (205.02 mm for NPS 8 Sch 30)
    await page.goto("/#/process-piping?tab=thickness");
    await expect(page.getByTestId("b313-out-id")).toContainText("205.02");
    await page.getByTestId("pipeline-mod10-to-mod03").click();

    // Stage 2: MOD-03 Hydraulics receives ID & displays API RP 14E guardrail
    await expect(page.getByTestId("hyd-id-input")).toHaveValue("205.02");
    await expect(page.getByTestId("hyd-erosional-guardrail")).toBeVisible();
    await page.getByTestId("pipeline-mod03-to-mod09").click();

    // Stage 3: MOD-09 Pump curve receives Q & H
    await expect(page.getByTestId("pump-q1")).toHaveValue("50");
    const h1Val = await page.getByTestId("pump-h1").inputValue();
    expect(Number(h1Val)).toBeGreaterThan(0);
    await page.getByTestId("pipeline-mod09-to-mod05").click();

    // Stage 4: MOD-05 Electrical receives shaft power kW
    await expect(page.getByTestId("elec-kw-input")).toBeVisible();
    const kwVal = await page.getByTestId("elec-kw-input").inputValue();
    expect(Number(kwVal)).toBeGreaterThan(0);

    // Stage 5: Save to MOD-08 Project Workbench & verify persistence
    await page.goto("/#/process-piping?tab=thickness");
    await page.getByTestId("save-calc-b313-thickness").click();
    await page
      .getByRole("button", { name: /ذخیره|Save/i })
      .last()
      .click();
    await page.goto("/#/workbench");
    await expect(page.getByText(/B31\.3/).first()).toBeVisible();

    guard.assertClean();
  });
});
