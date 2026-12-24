# 07 — Antigravity Execution Guide & Phase Prompts (100% Gemini 4 Neon)

## 1. Model Roles in Google Antigravity
- **Builder / Orchestrator:** `Orchestrator Gemini 4 Neon Extra High`
- **Independent Auditor:** `Gemini 4 Neon` (ALWAYS in a separate **New Conversation**)
- **Automated Gate Runner:** `metra-checks` MCP + `cmd.exe` in `C:\Users\Arash\Projects\METRA-v1`
- *(Zero Claude usage — 100% Gemini 4 Neon end-to-end.)*

## 2. Standard End-of-Phase Cycle (4 Steps)
1. Send the Phase Prompt to **Orchestrator Gemini 4 Neon Extra High**.
2. Verify in `cmd.exe` inside `C:\Users\Arash\Projects\METRA-v1`:
   ```cmd
   pnpm run guard:sources
   pnpm check
   pnpm typecheck
   pnpm test
   pnpm build
   pnpm test:e2e
   ```
3. Open a **New Conversation** with **Gemini 4 Neon** and send the Independent Auditor Prompt. Fix any Critical/Major items before committing.
4. Commit & Push to publish live PWA on GitHub Pages (`https://psloveGIT.github.io/METRA/`):
   ```cmd
   git add .
   git commit -m "Complete Phase X"
   git push -u origin main
   ```

---

## 3. Ready-to-Copy Prompts

### A) Phase 0 Prompt (Send to Orchestrator Gemini 4 Neon Extra High)
```text
Read AGENTS.md, all files in docs/ (01 through 07 + PROGRESS.md), and all rules in .agents/rules/*.md.

Implement Phase 0 (Foundation, 4-Style Signature Visual System, Core UI Primitives, Zero-Coupling Plugin Registry & Offline PWA Shell) of METRA v1.0 completely and cleanly.

Requirements for Phase 0:
1. Initialize pnpm 12 monorepo workspace in C:\Users\Arash\Projects\METRA-v1 (packages/engineering-core, packages/standards-data, apps/web, e2e/) with strict TypeScript, Biome (pnpm check), Vitest (pnpm test), Playwright using local msedge/chrome (pnpm test:e2e), Zod, Decimal.js, and root script "guard:sources": "node scripts/guard-sources.mjs".
2. Ensure 100% clean pnpm install on Windows Node.js v26 without native C++ build tools. Do NOT introduce any backend server, Fastify, or SQL database — METRA is a 100% static offline-first PWA.
3. packages/engineering-core: Decimal.js precision wrappers, StandardReferenceSchema (Zod), Persian/Arabic text normalization helpers, and bilingual search engine core.
4. packages/standards-data: Typed registry skeleton with verified StandardReference metadata helper and sample verified unit/constant reference metadata passing guard:sources.
5. apps/web: React + Vite + Tailwind CSS v4 + self-hosted fonts (Vazirmatn, Inter, JetBrains Mono — ZERO external CDNs) + vite-plugin-pwa (full offline Workbox caching, installable mobile manifest, maskable SVG/PNG icons, non-intrusive update toast) + Dexie offline store skeleton + GitHub Pages base path ('/METRA/' when GITHUB_ACTIONS=true, '/' locally).
6. Build all 4 Distinct Signature Visual Styles selectable live from the UI without layout shift:
   - swiss-precision (Swiss Precision Instrument: matte, 1px hairline grids, calibration ticks, Graphite Lab dark / Drafting Paper light)
   - blueprint-cad (Modern Blueprint CAD: engineering dot-grid canvas, title-block headers, Cobalt Blueprint dark / Architectural Ivory light)
   - anodized-panel (Anodized Instrument Panel: brushed titanium/silver hardware depth, recessed digital readout wells, micro-LED status dots)
   - prism-glass (Precision Prism Glass: optical frosted glass with sharp 1px refractive prism edges, continuous Glass Intensity slider 0-100%, and instant Glass OFF toggle — never nested blurs)
   Plus universal overrides across all 4 styles: Light/Dark toggle, Outdoor Sunlight High-Contrast (WCAG AAA solid 2px borders), and Blue-Light Eye-Care warm filter (0-70% slider + night auto-schedule).
7. Build permanent shared UI primitives (MetraLogo + DynamicFavicon, SurfaceCard, ReadoutDisplay, StandardBadge, TechValue with <bdi dir="ltr">, EngineeringTable, CommandPalette Ctrl+K, ComparisonDrawer, UnitInput, SegmentedControl, SlideDrawer, AppModal, MicroLedStatus) and the Zero-Coupling moduleRegistry.ts + bilingual (FA RTL / EN LTR) Phase 0 Dashboard Shell.
8. Add .github/workflows/ci.yml (guard:sources, check, typecheck, test, build) and .github/workflows/deploy-pages.yml (deploys static PWA to GitHub Pages).
9. Add Playwright E2E tests verifying ZERO external origin requests, clean rendering across all 4 styles + Outdoor Contrast + FA RTL / EN LTR, no font-mono on Persian text/digits, and mobile viewport (390x844) ergonomics.
10. Run all 6 verification gates via metra-checks MCP and update docs/PROGRESS.md.

IMPORTANT: NEVER invoke 64-bit Windows PowerShell (blocked by Group Policy). Use cmd.exe exclusively and provide exact cmd.exe commands for me to verify in C:\Users\Arash\Projects\METRA-v1.
```

### B) Phases 1–6 Prompt Template (Send to Orchestrator Gemini 4 Neon Extra High)
```text
Read AGENTS.md, docs/PROGRESS.md, .agents/rules/*.md, and all specifications for Phase [X] in docs/05-module-specifications.md and docs/06-roadmap-and-acceptance.md.

Plan and implement Phase [X] of METRA v1.0 cleanly with:
- 100% zero-coupling plugin modularity (registering via moduleRegistry.ts)
- Zero Wikipedia / verified standards only (mandatory standardRef + StandardBadge on every table/calculator)
- Decimal.js exact arithmetic with Vitest unit tests verified against official standard reference points
- Full visual parity across all 4 Signature Styles (swiss-precision, blueprint-cad, anodized-panel, prism-glass), Light/Dark, and Outdoor Sunlight High-Contrast
- Strict Persian RTL / English LTR accuracy (tabular-nums, <bdi dir="ltr"> isolation, zero font-mono on Persian text/digits)
- Zero external CDN requests

Run all 6 gates via metra-checks MCP, update docs/PROGRESS.md, and STOP at STOP POINT [X] with exact cmd.exe verification commands. Do NOT invoke 64-bit Windows PowerShell.
```

### C) Independent Auditor Prompt (Send to Gemini 4 Neon in a NEW Conversation)
```text
Act as an independent, strict Senior Engineering Architecture, Standards Compliance & Bilingual UX Auditor for METRA v1.0.

Read AGENTS.md, docs/PROGRESS.md, .agents/rules/*.md, and the relevant docs/ specs for the phase just completed.
Inspect every file created or modified in the latest phase directly (do NOT blindly trust the builder's summary). Check specifically for:
1. Engineering Accuracy & Zero-Wikipedia Compliance: Verify all datasets declare valid standardRef metadata, zero Wikipedia/unverified sources exist, Decimal.js is used for critical math, and Vitest tests actually validate authoritative standard check-points.
2. Zero-Coupling Modularity & Offline PWA Integrity: Verify modules do not cross-import each other, zero backend dependencies leaked in, and zero external CDN/network requests occur.
3. 4-Style Visual Parity: Verify swiss-precision, blueprint-cad, anodized-panel, and prism-glass (plus Light/Dark, Outdoor Sunlight High-Contrast WCAG AAA, Glass OFF, and Eye-Care filter) all render cleanly with no nested backdrop-filters and no transition-all performance issues.
4. Persian RTL / English LTR & Typography Compliance: Check for forbidden font-mono on Persian text/digits, missing <bdi dir="ltr"> on units/ranges/percentages, leftover Persian in English mode, and mobile viewport (390x844) overflow.

Output a prioritized Persian audit report (Critical / Major / Minor) with exact file paths and line numbers. Do not edit code until I approve the fix list.
```

### D) Independent QA & Math Verification Prompt (Optional Deep Test Pass)
```text
Act as an independent QA & Engineering Verification Engineer for METRA v1.0.
Read docs/04-standards-and-source-policy.md, docs/05-module-specifications.md, and docs/06-roadmap-and-acceptance.md for the current phase.
Write rigorous Vitest reference-vector tests (checking NIST/ASME/ISO/IEC boundary conditions and inverse formulas) and Playwright E2E tests (using local msedge/chrome) covering all 4 styles, offline PWA behavior, Ctrl+K search, RTL/LTR switching, and zero-external-origin compliance.
Do NOT weaken production math or tests to force a pass — report real discrepancies clearly in Persian with reproduction steps.
```
