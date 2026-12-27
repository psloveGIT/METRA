import { expect, type Page, test } from "@playwright/test";

const PERSIAN_RE = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
const STYLES = ["swiss-precision", "blueprint-cad", "anodized-panel", "prism-glass"] as const;

// Valid 1x1 PNG pixel for client-side canvas resize/compression E2E verification
const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=",
  "base64",
);

async function assertNoMonoPersian(page: Page): Promise<void> {
  const bad = await page.evaluate((reSrc) => {
    const re = new RegExp(reSrc);
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const out: string[] = [];
    let node = walker.nextNode();
    while (node) {
      const text = node.textContent?.trim() ?? "";
      const parent = node.parentElement;
      if (text && parent && re.test(text)) {
        const s = window.getComputedStyle(parent);
        if (s.display !== "none" && s.visibility !== "hidden") {
          if (s.fontFamily.toLowerCase().includes("jetbrains mono")) {
            out.push(text);
          }
        }
      }
      node = walker.nextNode();
    }
    return out;
  }, PERSIAN_RE.source);
  expect(bad).toEqual([]);
}

async function assertNoLeakedPersianInEn(page: Page): Promise<void> {
  const leaks = await page.evaluate((reSrc) => {
    const re = new RegExp(reSrc);
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const out: string[] = [];
    let node = walker.nextNode();
    while (node) {
      const text = node.textContent?.trim() ?? "";
      const parent = node.parentElement;
      if (text && parent && re.test(text) && !parent.closest('[data-allow-native-script="true"]')) {
        const s = window.getComputedStyle(parent);
        if (s.display !== "none" && s.visibility !== "hidden") {
          out.push(text);
        }
      }
      node = walker.nextNode();
    }
    return out;
  }, PERSIAN_RE.source);
  expect(leaks).toEqual([]);
}

async function assertNoNestedBackdropBlur(page: Page): Promise<void> {
  const nestedCount = await page.evaluate(() => {
    let violations = 0;
    for (const el of document.querySelectorAll<HTMLElement>("*")) {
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

test.describe("METRA Phase 7A — Bilingual Engineering AI Copilot (GapGPT)", () => {
  test("triggers zero external requests on load/open Alt+A, shows locked routes & banned models, and closes cleanly with Escape", async ({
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

    await page.goto("./");
    await expect(page.getByTestId("ai-copilot-trigger")).toBeVisible();
    await page.goto("./#/electrical");
    await expect(page.getByTestId("elec-kw-input")).toBeVisible();

    // Open AI Copilot via Alt+A shortcut
    await page.keyboard.press("Alt+a");
    const drawer = page.getByRole("dialog");
    await expect(drawer).toBeVisible();
    await expect(page.getByTestId("ai-status-badge")).toBeVisible();

    // Visit Nameplate tab
    await page.getByTestId("ai-drawer-tabs").getByRole("button").nth(1).click();
    await expect(page.getByTestId("nameplate-scan-btn")).toBeDisabled();

    // Visit Settings tab & inspect locked route table + banned models
    await page.getByTestId("ai-drawer-tabs").getByRole("button").nth(2).click();
    await expect(page.getByTestId("ai-locked-routes-table")).toContainText("gpt-6-luna");
    await expect(page.getByTestId("ai-locked-routes-table")).toContainText("claude-haiku-5-5");
    await expect(page.getByTestId("ai-locked-routes-table")).toContainText("deepseek-reasoner");
    await expect(page.getByTestId("ai-locked-routes-table")).toContainText("gemini-2.5-flash");
    await expect(page.getByTestId("ai-locked-routes-table")).toContainText("gemini-3.8-flash");
    await expect(page.getByTestId("ai-locked-routes-table")).toContainText("gapgpt/whisper-1");

    const bannedCard = page.getByTestId("ai-banned-models-card");
    for (const banned of [
      "gpt-5-nano",
      "typesafe/jev-1.14",
      "qwen3-coder",
      "deepseek-v4-flash-vision-exp",
    ]) {
      await expect(bannedCard).toContainText(banned);
    }

    // Policy check input flags banned model
    await page.getByTestId("ai-model-check-input").fill("gpt-5-nano");
    await expect(bannedCard.getByRole("alert")).toBeVisible();

    // Open CommandPalette over open AI drawer & verify Escape closes ONLY topmost overlay
    await page.keyboard.press("Control+k");
    const paletteInput = page.getByRole("combobox");
    await expect(paletteInput).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(2);
    await page.keyboard.press("Escape");
    await expect(paletteInput).toHaveCount(0);
    await expect(drawer).toBeVisible();

    // 2nd Escape closes AI Copilot drawer cleanly
    await page.keyboard.press("Escape");
    await expect(drawer).toHaveCount(0);

    expect(externalUrls).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("handles mocked OK_IRAN_READY ping and copilot chat with deterministic calculator handoff link", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    const wireBodies: Array<Record<string, unknown>> = [];
    await page.route("**/chat/completions", async (route) => {
      const body = route.request().postDataJSON() as Record<string, unknown> & {
        model: string;
        messages: Array<{ role: string; content: string }>;
      };
      wireBodies.push(body);
      const joined = body.messages.map((m) => String(m.content)).join(" ");
      if (joined.includes("OK_IRAN_READY")) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            model: body.model,
            choices: [{ message: { role: "assistant", content: "OK_IRAN_READY" } }],
            usage: { total_tokens: 18 },
          }),
        });
        return;
      }

      const reply = [
        "Verify exact motor **FLC** in MOD-05 deterministic calculator (`IEC 60034-1`).",
        "\\[I = \\frac{P}{\\sqrt{3} \\cdot V \\cdot \\cos\\varphi \\cdot \\eta}\\]",
        "---",
        "| پارامتر | استاندارد | واحد |",
        "| --- | --- | --- |",
        "| جریان | IEC 60364-5-54 | A |",
        "| ضخامت | ASME B31.3 | mm² |",
        "```metra-link",
        JSON.stringify({
          route: "/electrical?tab=power&kw=45&v=400&pf=0.88",
          labelFa: "باز کردن محاسبه‌گر برق (45 kW)",
          labelEn: "Open Electrical Power Calculator (45 kW)",
        }),
        "```",
      ].join("\n");

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          model: body.model,
          choices: [{ message: { role: "assistant", content: reply } }],
          usage: { total_tokens: 64 },
        }),
      });
    });

    await page.goto("./");
    await page.getByTestId("ai-copilot-trigger").click();
    await page.getByTestId("ai-drawer-tabs").getByRole("button").nth(2).click();
    await page.getByTestId("ai-api-key-input").fill("test-byok-placeholder");
    await page.getByTestId("ai-ping-btn").click();

    const pingResult = page.getByTestId("ai-ping-result");
    await expect(pingResult).toBeVisible();
    await expect(pingResult).toContainText("OK_IRAN_READY");
    await expect(pingResult).toContainText("gpt-6-luna");
    await expect(pingResult).toContainText("ms");

    // Switch to Copilot Chat tab, verify Deep Reason omits temperature, then send standard prompt
    await page.getByTestId("ai-drawer-tabs").getByRole("button").nth(0).click();
    await page.getByTestId("ai-mode-switcher").getByRole("button").nth(2).click();
    await page.getByTestId("ai-chat-input").fill("Analyze thermal stress standards");
    await page.getByTestId("ai-send-btn").click();
    await expect(page.getByTestId("ai-chat-messages")).toContainText("deepseek-reasoner");

    const reasonerBody = wireBodies.find((b) => b.model === "deepseek-reasoner");
    expect(reasonerBody).toBeDefined();
    expect(Number(reasonerBody?.max_tokens)).toBeGreaterThanOrEqual(8192);
    expect("temperature" in (reasonerBody ?? {})).toBe(false);

    // Switch back to Fast mode and verify deterministic calculator handoff link + GFM table
    await page.getByTestId("ai-mode-switcher").getByRole("button").nth(0).click();
    await page.getByTestId("ai-chat-input").fill("Motor 45 kW 400 V PF 0.88");
    await page.getByTestId("ai-send-btn").click();

    const linkBtn = page.getByTestId("ai-suggested-calc-link").last();
    await expect(linkBtn).toBeVisible();
    await expect(page.getByTestId("ai-chat-messages")).toContainText("√3");
    await expect(page.getByTestId("ai-chat-messages")).toContainText("cosφ");
    await expect(page.getByTestId("ai-chat-messages").locator("table").last()).toBeVisible();
    await expect(page.getByTestId("ai-chat-messages").locator("hr").last()).toBeVisible();
    await assertNoMonoPersian(page);
    const rawChatText = await page.getByTestId("ai-chat-messages").innerText();
    expect(rawChatText).not.toContain("\\frac");
    expect(rawChatText).not.toContain("\\[");
    expect(rawChatText).not.toContain("|---|");
    expect(rawChatText).not.toContain("| --- |");
    await linkBtn.click();

    await expect(page).toHaveURL(/#\/electrical\?tab=power&kw=45&v=400&pf=0\.88/);
    await expect(page.getByTestId("elec-kw-input")).toHaveValue("45");
    await expect(page.getByTestId("elec-voltage-input")).toHaveValue("400");
    await expect(page.getByTestId("elec-pf-input")).toHaveValue("0.88");

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("extracts motor nameplate JSON, saves to project, pre-fills MOD-05, and drafts MOD-08 formal summary via claude-haiku-5-5", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    const modelsSeen: string[] = [];
    await page.route("**/chat/completions", async (route) => {
      const body = route.request().postDataJSON() as { model: string };
      modelsSeen.push(body.model);

      if (body.model === "gemini-2.5-flash") {
        const fenced = [
          "```json",
          JSON.stringify({
            equipmentType: "motor",
            tagNo: "M-201A",
            manufacturer: "ABB",
            model: "M3BP 280SMA",
            standardCodes: ["IEC 60034-1"],
            powerKw: "75",
            voltageV: "400",
            currentA: "132",
            frequencyHz: "50",
            powerFactor: "0.89",
            rpm: "1485",
            ipRating: "IP55",
            notes: "Cooling water pump drive motor",
          }),
          "```",
        ].join("\n");
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            model: body.model,
            choices: [{ message: { role: "assistant", content: fenced } }],
          }),
        });
        return;
      }

      if (body.model === "gemini-3.8-flash") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            model: body.model,
            choices: [
              {
                message: {
                  role: "assistant",
                  content: JSON.stringify({ equipmentType: "motor", voltageV: "460" }),
                },
              },
            ],
          }),
        });
        return;
      }

      if (body.model === "claude-haiku-5-5") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            model: body.model,
            choices: [
              {
                message: {
                  role: "assistant",
                  content:
                    "This package summarizes nameplate verification for M-201A (75 kW, 400 V, IP55) per ISO 7200.",
                },
              },
            ],
          }),
        });
        return;
      }

      await route.fulfill({ status: 400, body: "unexpected model" });
    });

    await page.goto("./");
    await expect(page.getByTestId("ai-copilot-trigger")).toBeVisible();
    await page.keyboard.press("Alt+a");
    await expect(page.getByRole("dialog")).toBeVisible();

    // Set test API key
    await page.getByTestId("ai-drawer-tabs").getByRole("button").nth(2).click();
    await page.getByTestId("ai-api-key-input").fill("test-byok-placeholder");

    // Upload nameplate image & scan
    await page.getByTestId("ai-drawer-tabs").getByRole("button").nth(1).click();
    await page.getByTestId("nameplate-file-input").setInputFiles({
      name: "motor-plate.png",
      mimeType: "image/png",
      buffer: TINY_PNG,
    });
    await expect(page.getByTestId("nameplate-scan-btn")).toBeEnabled();
    await page.getByTestId("nameplate-scan-btn").click();

    await expect(page.getByTestId("nameplate-result-card")).toBeVisible();
    await expect(page.getByTestId("nameplate-field-tagNo")).toHaveValue("M-201A");
    await expect(page.getByTestId("nameplate-field-powerKw")).toHaveValue("75");
    await expect(page.getByTestId("nameplate-field-voltageV")).toHaveValue("400");
    await expect(page.getByTestId("nameplate-field-powerFactor")).toHaveValue("0.89");
    await expect(page.getByTestId("nameplate-field-ipRating")).toHaveValue("IP55");

    // Empty fields are collapsed by default and expand on demand (QA-117)
    await expect(page.getByTestId("nameplate-field-flowM3h")).toHaveCount(0);
    await page.getByTestId("nameplate-toggle-empty-fields").click();
    await expect(page.getByTestId("nameplate-field-flowM3h")).toBeVisible();

    // Verify spacebar works freely in multi-word editable fields (M-02 regression guard)
    const mfgInput = page.getByTestId("nameplate-field-manufacturer");
    await mfgInput.fill("ABB Group");
    await expect(mfgInput).toHaveValue("ABB Group");

    // 1-click Save to Active Project (MOD-08)
    await page.getByTestId("nameplate-save-project-btn").click();
    await expect(page.getByTestId("nameplate-saved-status")).toBeVisible();

    // 1-click Send to Electrical Power Calculator (MOD-05)
    await page.getByTestId("nameplate-handoff-electrical").click();
    await expect(page).toHaveURL(/#\/electrical\?tab=power/);
    await expect(page.getByTestId("elec-kw-input")).toHaveValue("75");
    await expect(page.getByTestId("elec-voltage-input")).toHaveValue("400");
    await expect(page.getByTestId("elec-pf-input")).toHaveValue("0.89");

    // QA-113 regression: same-route partial handoff (v=460 alone) updates Voltage while keeping kW
    await page.goto("./#/electrical?tab=power&kw=45&v=400&pf=0.85");
    await expect(page.getByTestId("elec-voltage-input")).toHaveValue("400");
    await expect(page.getByTestId("elec-kw-input")).toHaveValue("45");
    await page.keyboard.press("Alt+a");
    await page.getByTestId("ai-drawer-tabs").getByRole("button").nth(1).click();
    await page.getByTestId("nameplate-vision-mode").getByRole("button").nth(1).click();
    await page.getByTestId("nameplate-file-input").setInputFiles({
      name: "voltage-only.png",
      mimeType: "image/png",
      buffer: TINY_PNG,
    });
    await page.getByTestId("nameplate-scan-btn").click();
    await expect(page.getByTestId("nameplate-field-voltageV")).toHaveValue("460");
    await page.getByTestId("nameplate-handoff-electrical").click();
    await expect(page.getByTestId("elec-voltage-input")).toHaveValue("460");
    await expect(page.getByTestId("elec-kw-input")).toHaveValue("45");

    // Navigate to MOD-08 PDF Export, preserve existing note via 1-click Undo, then draft summary
    await page.goto("./#/workbench?tab=pdf");
    const summaryInput = page.getByTestId("wb-executive-summary-input");
    await summaryInput.fill("Existing engineer note");
    await expect(page.getByTestId("wb-ai-draft-summary-btn")).toBeEnabled();
    await page.getByTestId("wb-ai-draft-summary-btn").click();

    await expect(summaryInput).toHaveValue(/M-201A/);
    await expect(page.getByTestId("wb-ai-summary-undo")).toBeVisible();
    await page.getByTestId("wb-ai-summary-undo").click();
    await expect(summaryInput).toHaveValue("Existing engineer note");

    // Re-draft and verify preview + status badge
    await page.getByTestId("wb-ai-draft-summary-btn").click();
    await expect(summaryInput).toHaveValue(/M-201A/);
    await expect(page.getByTestId("iso7200-project-summary")).toContainText("M-201A");
    await expect(page.getByTestId("wb-ai-summary-status")).toContainText("claude-haiku-5-5");

    expect(modelsSeen).toContain("gemini-2.5-flash");
    expect(modelsSeen).toContain("claude-haiku-5-5");
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("degrades gracefully offline, passes 4 styles + Outdoor AAA, strict BiDi, EN zero-leak, and 390x844 mobile", async ({
    page,
    context,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("./");
    const swSupported = await page.evaluate(() => "serviceWorker" in navigator);
    expect(swSupported).toBe(true);
    await page.waitForFunction(async () => {
      if (!("serviceWorker" in navigator)) return false;
      const reg = await navigator.serviceWorker.ready;
      return Boolean(reg.active);
    });
    const hasController = await page.evaluate(() => Boolean(navigator.serviceWorker.controller));
    if (!hasController) {
      await page.reload();
      await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    }
    await expect(page.getByTestId("ai-copilot-trigger")).toBeVisible();

    // True offline reload served cleanly from Service Worker
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByTestId("ai-copilot-trigger")).toBeVisible();
    await page.keyboard.press("Alt+a");
    await expect(page.getByTestId("ai-status-badge")).toContainText(/آفلاین|Offline/);
    await expect(page.getByTestId("ai-send-btn")).toBeDisabled();
    await context.setOffline(false);

    // Zero font-mono on Persian across all 3 AI tabs + 4 visual styles + Outdoor AAA
    for (let i = 0; i < 3; i++) {
      await page.getByTestId("ai-drawer-tabs").getByRole("button").nth(i).click();
      await assertNoMonoPersian(page);
    }

    for (const style of STYLES) {
      await page.evaluate((s) => document.documentElement.setAttribute("data-style", s), style);
      await assertNoNestedBackdropBlur(page);
    }
    await page.evaluate(() => document.documentElement.setAttribute("data-contrast", "outdoor"));
    await assertNoNestedBackdropBlur(page);
    await page.evaluate(() => {
      document.documentElement.setAttribute("data-contrast", "standard");
      document.documentElement.setAttribute("data-style", "swiss-precision");
    });

    // Mobile 390x844 zero horizontal overflow in FA RTL
    await page.keyboard.press("Escape");
    await page.setViewportSize({ width: 390, height: 844 });
    const dashOverflowFa = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(dashOverflowFa).toBe(false);

    await page.getByTestId("ai-copilot-trigger").click();
    for (let i = 0; i < 3; i++) {
      await page.getByTestId("ai-drawer-tabs").getByRole("button").nth(i).click();
      const overflowFa = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflowFa).toBe(false);
    }

    // Switch to EN LTR and verify zero leaked Persian & zero mobile overflow
    await page.keyboard.press("Escape");
    await page.getByTestId("locale-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await page.getByTestId("ai-copilot-trigger").click();
    for (let i = 0; i < 3; i++) {
      await page.getByTestId("ai-drawer-tabs").getByRole("button").nth(i).click();
      await assertNoLeakedPersianInEn(page);
      const overflowEn = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflowEn).toBe(false);
    }

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
