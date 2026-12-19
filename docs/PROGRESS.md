# METRA v1.0 — Implementation Progress Tracker

**Repository:** `psloveGIT/METRA` | **Workspace:** `D:\METRA-v1` | **Orchestrator:** Gemini 4 Neon Extra High

| Phase | Milestone | Status | Automated 6 Gates | Independent Audit | Owner Sign-Off |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Phase 0** | Foundation, 4-Style Visual System & Offline PWA Shell | `READY FOR RE-AUDIT (STOP POINT 0)` | 6/6 PASSED (0 warnings) | Pending | Pending |
| **Phase 1** | Universal Unit Converter (`converter`) | `NOT STARTED` | Pending | Pending | Pending |
| **Phase 2** | Materials, Metallurgy & Polymers (`materials`) | `NOT STARTED` | Pending | Pending | Pending |
| **Phase 3** | Mechanical, Piping & Fluids (`mechanical`) | `NOT STARTED` | Pending | Pending | Pending |
| **Phase 4** | Instrumentation & Electrical (`instrumentation`, `electrical`) | `NOT STARTED` | Pending | Pending | Pending |
| **Phase 5** | Coatings, 213 RAL Classic & Reference Wiki (`coatings`, `reference-wiki`) | `NOT STARTED` | Pending | Pending | Pending |
| **Phase 6** | Project Workbench & Bilingual PDF Export (`workbench`) | `NOT STARTED` | Pending | Pending | Pending |

---

## Decision Log (Locked Pre-Phase 0)
- **Visual Identity:** 4 Distinct Selectable Signature Styles (`swiss-precision`, `blueprint-cad`, `anodized-panel`, `prism-glass`) + Light/Dark + Outdoor Sunlight High-Contrast (WCAG AAA) + Eye-Care Warm Filter.
- **Architecture:** 100% Static Offline-First PWA on GitHub Pages (Dexie IndexedDB, Workbox precaching, zero backend, zero CDN).
- **Source Policy:** Strict Zero-Wikipedia policy enforced by `guard:sources` + mandatory `standardRef` schema.
- **AI Toolchain:** 100% Gemini 4 Neon (Orchestrator Extra High + separate Auditor chat) + `context7`, `playwright`, and `metra-checks` MCP servers.

---

## Phase 0 Verification Notes
- **2026-12-18 (Initial Phase 0):** All 6 `metra-checks` gates passed cleanly (`guard:sources`: 71 files scanned; `check`: 89 files, 0 errors / 0 warnings; `typecheck`: strict TS clean across all workspaces; `test`: 7 files / 23 tests passed; `build`: Vite 8 + PWA v2.0.0 generated `dist/manifest.webmanifest` & `dist/sw.js` with 41 precached entries and self-hosted `.woff2` fonts; `test:e2e`: 7/7 Playwright specs passed).
- **2026-12-18 (Phase 0 Remediation Pass — 7 MAJOR, 13 MINOR, 2 ADVISORY & 9 Visual/UX QA fixes):**
  - `guard:sources`: **PASSED** (77 files scanned including `apps/web/index.html` and `apps/web/public`; zero disallowed external origins/sources; verified `standardRef` enforcement across datasets and formula directories).
  - `check`: **PASSED** (`biome check` across 95 files including `scripts/guard-sources.mjs` and `scripts/metra-checks-mcp.mjs`; `"preset": "recommended"`; 0 errors, 0 warnings, 0 deprecation info messages).
  - `typecheck`: **PASSED** across `@metra/engineering-core`, `@metra/standards-data`, and `@metra/web`.
  - `test`: **PASSED** (7 test files / 27 unit tests covering `Decimal.js` edge cases, numeric/comma normalization, publisher & planned standard references, search determinism, module isolation, and theme/comparison state).
  - `build`: **PASSED** with zero Rollup/Rolldown warnings (`vite v8.4.4`, `index`: `69.22 kB` / `19.21 kB` gzip; `vendor-react`: `217.84 kB`; `vendor-dexie`: `97.41 kB`; `vendor-zod`: `79.76 kB`; `vendor-decimal`: `31.88 kB`; `vendor-icons`: `12.70 kB`; lazy `CommandPalette`: `7.64 kB`; lazy `DisplayControlsDrawer`: `8.33 kB`; lazy `ComparisonDrawer`: `4.76 kB`; Workbox SW precache deduplicated to **38 unique entries / 963.35 KiB** with 0 duplicates in `apps/web/dist/sw.js`).
  - `test:e2e`: **PASSED** (7/7 Playwright E2E specs verifying zero external network requests, 4 signature styles, `prism-glass` Glass OFF vs Outdoor High-Contrast precedence, disabled Outdoor sliders, FA RTL / EN LTR parity, zero `font-mono` on Persian text/digits including `UnitInput`, cross-locale `ComparisonDrawer`, `Escape` overlay stack, unknown hash route 404, manifest icons, and mobile `390x844` layout).
  - **Pages Build Note:** `scripts/metra-checks-mcp.mjs` was updated to add `build:pages`, and `.github/workflows/deploy-pages.yml` now verifies `/METRA/` paths and zero SW precache duplicates; the live `metra-checks` MCP server still runs its pre-edit 6-gate schema until restarted, so run `pnpm run build:pages` via `cmd.exe` in `D:\METRA-v1` (and re-run `pnpm build && pnpm test:e2e` afterward to restore local `base: '/'` dist).
- **2026-12-18 (STOP POINT 0 Surgical Cleanup):**
  - Applied final pre-sign-off hardening: CI `/METRA/` Playwright `basePath` when `GITHUB_ACTIONS === "true"` (`playwright.config.ts`); `ThemeProvider.tsx` lazy `useState(readInitialPreferences)` + `hydratedRef` / `dirtyRef` persistence gate; stable `onCloseRef` in `AppModal.tsx` and `SlideDrawer.tsx` `overlayStack` effects; clickable card body wrapper + `focus-visible` ring in `SurfaceCard.tsx`; empty-results ARIA (`aria-expanded={hasResults}`, conditional `aria-controls` / `aria-activedescendant`) in `CommandPalette.tsx`; dataset-driven `moduleId` in `DashboardView.tsx`; `normalizeZero()` `-0` → `+0` across arithmetic helpers (`decimal.ts`) + unit test (`decimal.test.ts`); JSON manifest validation (`start_url`, `scope`, `id`, relative `icons[*].src`) and relative `index.html` SW precache check in `.github/workflows/deploy-pages.yml`; and Outdoor `.metra-surface` `background-color` assertions in `e2e/phase0.spec.ts`.
  - Re-verified all 6 `metra-checks` gates (`guard:sources`: **77 files scanned**; `check`: **95 files checked**, 0 errors / 0 warnings / 0 info; `typecheck`: clean; `test`: **7 test files / 28 tests passed**; `build`: zero-warning Vite 8.4.4 build, **38 SW precache entries / 964.38 KiB**; `test:e2e`: **7/7 Playwright E2E specs passed**). Ready for final Owner `pnpm run build:pages` check via `cmd.exe`.
- **2026-12-19 (Mobile + Desktop Visual Polish Pass — iOS Safari 390px & Desktop Chrome):**
  - `SurfaceCard.tsx` responsive header stacking (`flex-col md:flex-row`), non-wrapping code badge (`whitespace-nowrap shrink-0`), full-width mobile header actions; `SegmentedControl.tsx` Safari-safe inner grid (`grid-cols-2 sm:grid-cols-4` on Live Style Switcher, wrapping centered labels without ellipsis); `EngineeringTable.tsx` stacked mobile filter toolbar (`w-full sm:max-w-xs`), `nowrap` numeric/code/unit/standard columns, horizontal overflow swipe hint (`table-scroll-hint`) + theme scroll-fade gradients (hidden under Outdoor High-Contrast).
  - `AppShell.tsx` moved `<footer>` into the main flex column so desktop sticky `<aside>` is never clipped by the footer at bottom scroll, upgraded Compare header badge readability (`22px` pill, `13px` bold, non-mono Persian `۰`), added `min-h-dvh` & `env(safe-area-inset-bottom)` clearance, pinned `offlineStatusCard` to the mobile nav drawer bottom, and updated `CommandPalette.tsx` mobile concise placeholder, non-wrapping row headers, and desktop-only footer hints (`hidden sm:flex`).
  - Grouped multi-token LTR chains (`ASTM E140 (HRC / HRB / HBW / HV / UTS)`, `RTD (PT100/PT1000)`, `BIPM / CODATA / NIST`) inside single `<bdi dir="ltr">` spans via `bidi.ts` + `styles.css` isolation rules and unit coverage (`bidi.test.ts`).
  - Re-verified all 6 `metra-checks` gates (`guard:sources`: **79 files scanned**; `check`: **97 files checked**, 0 errors / 0 warnings / 0 info; `typecheck`: clean; `test`: **8 test files / 30 tests passed**; `build`: zero-warning Vite 8.4.4 build, **38 SW precache entries / 972.71 KiB**; `test:e2e`: **9/9 Playwright E2E specs passed** including 390x844 mobile regression & desktop sticky sidebar assertions). Ready for final Owner `pnpm run build:pages` check via `cmd.exe`.
- **2026-12-19 (Stale Lazy-Chunk Recovery & ErrorBoundary):**
  - Added `apps/web/src/core/runtime/chunkRecovery.ts` (`vite:preloadError`, `unhandledrejection`, and `error` listeners with a 30s `sessionStorage` reload-loop guard plus `resetCacheAndReload` clearing Service Worker registrations and Cache Storage without touching Dexie), wired on boot in `apps/web/src/main.tsx`.
  - Added global bilingual `<AppErrorBoundary>` (`fullscreen` around root in `App.tsx`, `inline` on active module `<Suspense>` keyed by route, and `overlay` on lazy drawer/palette `<Suspense>` boundaries in `AppShell.tsx`) with safe locale resolution, FA RTL / EN LTR recovery card, Reload App, and Reset Cache & Reload actions.
  - Aligned English-only `notes` inside the `StandardBadge.tsx` modal with `dir="ltr"` and `text-left` when `!hasPersianOrArabic(refData.notes)`.
  - Split `apps/web/tsconfig.test.json` for `src/**/*.test.ts` (DOM + JSX + Node types) so `tsconfig.node.json` stays Node-only for `vite.config.ts`.
  - Re-verified all 6 `metra-checks` gates (`guard:sources`: **83 files scanned**; `check`: **102 files checked**, 0 errors / 0 warnings / 0 info; `typecheck`: clean across all workspaces and `tsconfig.test.json`; `test`: **10 test files / 39 tests passed** including `chunkRecovery.test.ts` (4) and `AppErrorBoundary.test.ts` (5); `build`: zero-warning Vite 8.4.4 build, **38 SW precache entries / 981.39 KiB**; `test:e2e`: **9/9 Playwright E2E specs passed**). Ready for final Owner `pnpm run build:pages` check via `cmd.exe`.
