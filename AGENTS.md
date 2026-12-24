# METRA v1.0 — Master Agent Governance Constitution

> **Orchestrator / Builder:** Gemini 4 Neon Extra High (`Orchestrator Gemini 4 Neon Extra High`)
> **Independent Auditor:** Gemini 4 Neon (separate fresh conversation at the end of every phase)
> **Workspace Path:** `C:\Users\Arash\Projects\METRA-v1`
> **Repository:** `https://github.com/psloveGIT/METRA` | **PWA URL:** `https://psloveGIT.github.io/METRA/`

---

## 1. Non-Negotiable Architecture & Platform Laws

1. **100% Static Offline-First PWA (Zero Backend / Zero Server):**
   - METRA runs purely client-side as a Progressive Web App deployed to GitHub Pages (`base: '/METRA/'` in CI/production, `'/'` in local dev).
   - Do **NOT** introduce backend servers, Fastify, PostgreSQL, PGlite, Docker, or cloud databases.
   - All user state (bookmarks, conversion history, comparison trays, saved project calculation sheets, theme/language preferences) MUST be stored locally in **Dexie (IndexedDB)** / `localStorage`.
   - Full mobile installability (Android & iOS) is mandatory: valid `manifest.webmanifest`, maskable icons (`192x192`, `512x512`, Apple touch icon), and Workbox precaching of all assets, fonts, and datasets.

2. **Monorepo Structure (pnpm 12 + Node.js v26 LTS):**
   - `packages/engineering-core/` — Pure deterministic math (`Decimal.js`), unit conversion engine, engineering calculators (ITS-90, IEC 60751, ISO 286, Darcy-Weisbach, DFT/WFT, IEC/NEC cable sizing), Zod schemas, Persian/Arabic text normalization, and bilingual search indexing.
   - `packages/standards-data/` — Structured, Zod-validated engineering datasets (materials, pipes, flanges, fasteners, structural profiles, thermocouples/RTDs, cables, RAL Classic 213 colors, IP/NEMA/ATEX codes, ISO 8501, GD&T). Every dataset MUST include a verified `standardRef` object.
   - `apps/web/` — React + TypeScript (Strict) + Vite + Tailwind CSS v4 + `vite-plugin-pwa` + Dexie + Recharts/custom interactive SVG diagrams.
   - `scripts/` — `metra-checks-mcp.mjs` and `guard-sources.mjs`.
   - `e2e/` — Playwright end-to-end verification tests.

3. **Zero-Coupling Modular Plugin Registry:**
   - Core shell (`apps/web/src/core/`) MUST NEVER hardcode domain logic from any engineering discipline.
   - Every engineering department lives in its own isolated folder under `apps/web/src/modules/<module-id>/` and registers via a declarative manifest in `src/core/registry/moduleRegistry.ts` (declaring routes, bilingual metadata, icons, `Ctrl+K` search providers, and calculator widgets).
   - Removing or disabling any module folder MUST leave the core shell and all other modules compiling and running cleanly.

---

## 2. Zero-Wikipedia & Verified Engineering Sources Law

1. **Absolute Ban on Unverified Sources:**
   - **NEVER** cite, scrape, paraphrase, or copy tables/formulas from Wikipedia, Wikimedia, random blogs, or unverified forums.
   - Every dataset file in `packages/standards-data/` and every formula module in `packages/engineering-core/` MUST export a typed `standardRef` object conforming to `StandardReferenceSchema`:
     ```ts
     {
       standard: string;      // e.g. "ASME B36.10M", "IEC 60751", "NIST SP 811"
       edition: string;       // e.g. "2022", "2022 (Ed. 3.0)"
       publisher: string;     // e.g. "ASME", "IEC", "ISO", "ASTM", "BIPM", "NIST", "RAL gGmbH"
       clause?: string;       // e.g. "Table 2", "Section 5.1"
       verifiedByTest: true;
     }
     ```
   - Every UI card, engineering table, and calculator MUST display its `StandardBadge` showing the authoritative standard and edition.
2. **Exact Arithmetic & Reference Test Vectors:**
   - Floating-point JS math (`number` arithmetic) is forbidden for unit conversions and critical engineering formulas; use **`Decimal.js`**.
   - Every formula MUST have Vitest unit tests comparing outputs against published official reference check-points (e.g., NIST ITS-90 reference junctions, IEC 60751 PT100 table points, ASME B36.10M nominal pipe dimensions, ISO 286 tolerance grades).

---

## 3. 4-Style Signature Visual Design System Law

METRA MUST NOT copy SAMAAN's visual identity. Instead, METRA ships with **4 distinct, selectable Signature Visual Styles** (switchable live without layout shift), each supporting **Light & Dark modes** plus **2 universal field overlays**:

1. **`swiss-precision` (Swiss Precision Instrument — Default):** Matte tactile surfaces, `1px` hairline structural grids, Mitutoyo/Linear precision aesthetic, calibration-orange / engineering-blue accents.
2. **`blueprint-cad` (Modern Blueprint CAD):** Subtle engineering dot-grid canvas, crisp title-block headers, CAD dimension-line accents, cobalt-blueprint dark & architectural-ivory light.
3. **`anodized-panel` (Anodized Instrument Panel):** Brushed titanium/aluminum matte hardware depth, recessed digital readout wells for live numeric outputs, micro-LED status indicators.
4. **`prism-glass` (Precision Prism Glass):** Contemporary high-craft frosted glass with sharp refractive 1px specular borders, subtle chromatic edge lighting, continuous **Glass Intensity slider (0%–100%)**, and instant **Glass OFF** hardware-safe toggle.

**Universal Environmental Overrides (Mandatory Across All 4 Styles):**
- **Outdoor Sunlight High-Contrast Mode (WCAG AAA):** Single-click toggle removing all translucency/blur/gradients, forcing solid high-contrast surfaces, heavier typography, and bold `2px` borders for direct sunlight legibility.
- **Blue-Light Eye-Care Warm Filter:** Smooth intensity slider (`0%–70%`) + optional night auto-schedule (`19:00–06:00`).

---

## 4. Strict Bilingual (Persian RTL / English LTR) & Zero-CDN Laws

1. **Zero External Network Requests:**
   - **ZERO** runtime requests to Google Fonts, CDNs, analytics, or external APIs.
   - Self-host `Vazirmatn` (Persian), `Inter` (English UI), and `JetBrains Mono` (engineering codes/formulas) directly inside the Vite bundle.
   - Enforced automatically by Playwright E2E (`e2e/phase0.spec.ts`).
2. **Strict BiDi & Typography Rules:**
   - `font-mono` (`JetBrains Mono`) is **STRICTLY FORBIDDEN** on Persian text or Persian digits. Reserve `font-mono` exclusively for English alphanumeric codes (`ASTM A312 TP316L`, `RAL 5015`, `Ex db IIC T4 Gb`, `4–20 mA`), Latin unit symbols, and formulas.
   - Enable `font-variant-numeric: tabular-nums` on all numeric readouts and engineering tables.
   - Wrap all metric units, ranges (`-40 to +250 °C`), percentages (`98.5%`), tolerances (`H7/g6`), and fractions inside `<bdi dir="ltr">...</bdi>` in Persian RTL mode.
   - Switching to English MUST cleanly flip `dir="ltr"` with zero leftover Persian strings.
   - Avoid `transition-all` (explicitly animate only `transform`, `opacity`, `border-color`, `background-color`) and never nest multiple `backdrop-filter` blur layers.

---

## 5. Windows `cmd.exe` & 6 Automated `metra-checks` Gates

- **CRITICAL WINDOWS GPO RULE:** NEVER invoke 64-bit Windows PowerShell (`powershell.exe` / `pwsh`). Always run commands via **`cmd.exe`** inside `C:\Users\Arash\Projects\METRA-v1`.
- **Mandatory 6 Verification Gates (via `metra-checks` MCP and `cmd.exe`):**
  1. `pnpm run guard:sources` — Zero Wikipedia/forbidden sources + mandatory `standardRef` validation.
  2. `pnpm check` — Biome lint & format check.
  3. `pnpm typecheck` — Strict TypeScript verification across all workspaces.
  4. `pnpm test` — Vitest unit & engineering accuracy test suite.
  5. `pnpm build` — Production Vite PWA build verification.
  6. `pnpm test:e2e` — Playwright E2E (zero external origins, 4 visual styles, RTL/LTR parity, mobile viewport).

---

## 6. Phase Discipline & Mandatory Stop Points

- Always read `docs/PROGRESS.md` and the phase specification in `docs/06-roadmap-and-acceptance.md` before writing code.
- Never silently skip acceptance criteria or weaken tests to make checks pass.
- At the end of every phase: update `docs/PROGRESS.md`, run all 6 gates via `metra-checks`, report exact `cmd.exe` verification commands, and STOP at the **Mandatory Owner Stop Point** for independent audit (by Gemini 4 Neon in a new conversation) and Owner visual sign-off before advancing.
