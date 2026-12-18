# 06 — Phased Implementation Roadmap & Acceptance Criteria

Every phase ends with:
1. Updating `docs/PROGRESS.md`
2. Passing all 6 `metra-checks` gates (`guard:sources`, `check`, `typecheck`, `test`, `build`, `test:e2e`)
3. Independent Audit by **Gemini 4 Neon** in a fresh conversation
4. **Mandatory Owner Stop Point** before advancing to the next phase

---

## Phase 0 — Foundation, 4-Style Visual System & Offline PWA Shell
**Scope:**
- Initialize pnpm monorepo (`packages/engineering-core`, `packages/standards-data`, `apps/web`, `e2e/`, `scripts/`) with strict TypeScript, Biome, Vitest, Playwright (local `msedge`/`chrome`), and `Decimal.js` + `Zod`.
- Wire root scripts: `guard:sources`, `check`, `typecheck`, `test`, `build`, `test:e2e`, `dev`.
- Configure `vite-plugin-pwa` (Workbox offline precaching, manifest, maskable icons, update prompt toast) and GitHub Actions (`ci.yml`, `deploy-pages.yml` with `base: '/METRA/'`).
- Self-host `Vazirmatn`, `Inter`, and `JetBrains Mono` (zero external CDNs).
- Implement the **4 Signature Visual Styles** (`swiss-precision`, `blueprint-cad`, `anodized-panel`, `prism-glass`), Light/Dark toggle, Outdoor Sunlight High-Contrast (WCAG AAA), Eye-Care Blue-Light Filter, and Glass Intensity slider + Glass OFF toggle (for `prism-glass`).
- Implement `MetraLogo`, `DynamicFavicon`, core UI primitives (`SurfaceCard`, `ReadoutDisplay`, `StandardBadge`, `TechValue`, `EngineeringTable`, `CommandPalette` `Ctrl+K`, `ComparisonDrawer`, `UnitInput`, `SegmentedControl`), Dexie offline database shell, and Zero-Coupling `moduleRegistry.ts`.
- Build clean bilingual (FA RTL / EN LTR) Phase 0 Dashboard Shell showcasing the module grid, live Style Switcher, and Command Palette.

**Acceptance Criteria (STOP POINT 0):**
- All 6 `metra-checks` gates pass cleanly via `cmd.exe`.
- Playwright confirms **0 external network requests** and clean rendering across all 4 styles, Light/Dark, Outdoor Contrast, FA RTL, EN LTR, and mobile viewport (`390x844`).
- PWA manifest and Service Worker build cleanly for GitHub Pages (`/METRA/`).

---

## Phase 1 — Core Universal Unit Converter (`converter`)
**Scope:**
- Build deterministic `Decimal.js` conversion engine in `@metra/engineering-core` based on BIPM SI Brochure & NIST SP 811 across 18+ physical categories (including offset temperatures and compound industrial units).
- Build `converter` module UI with live multi-unit readout grid, instant swap, precision control, favorite pairs, Dexie conversion history, and `Ctrl+K` quick-conversion parser (e.g., `25 bar to psi`, `100 C to F`).

**Acceptance Criteria (STOP POINT 1):**
- 100% Vitest coverage of conversion accuracy against NIST SP 811 factors (zero floating-point drift).
- Full BiDi `<bdi dir="ltr">` accuracy in Persian mode and seamless adaptation across all 4 visual styles.

---

## Phase 2 — Materials, Metallurgy & Polymers (`materials`)
**Scope:**
- Populate verified datasets in `@metra/standards-data` (Carbon/Alloy Steels, Stainless/Duplex, Aluminum, Copper/Brass, Titanium, Nickel Superalloys, Engineering Polymers, Elastomers) with `standardRef` (ASTM/EN/DIN/JIS).
- Implement ASTM E140 Hardness Converter (`HRC ↔ HRB ↔ HBW ↔ HV ↔ UTS`) and Cross-Reference Standard Search (`ASTM ↔ DIN ↔ EN ↔ JIS ↔ UNS`).
- Implement **Side-by-Side Comparison (Diff Mode)** for up to 3 materials simultaneously.

**Acceptance Criteria (STOP POINT 2):**
- `guard:sources` passes with 100% verified `standardRef` coverage.
- Side-by-Side Diff highlights property deltas clearly on desktop and mobile.

---

## Phase 3 — Mechanical, Piping & Fluids (`mechanical`)
**Scope:**
- ASME B36.10M/B36.19M Pipe Schedule tables + interactive SVG cross-section.
- ASME B16.5 Flanges (Class 150–2500) + interactive SVG bolt-circle diagram.
- ISO 898-1 / ASME B1.1 Fasteners & Tightening Torque calculator.
- EN 10365 / DIN 1025 Structural Profiles (IPE/HEB/UNP) + SVG dimension viewer.
- ISO 286-1/2 Fits & Tolerances live calculator (`H7/g6`, etc.) with dynamic SVG clearance/interference diagram.
- Crane TP-410 Fluid Flow (Reynolds, Colebrook-White, Darcy-Weisbach pressure drop, $C_v/K_v$).

**Acceptance Criteria (STOP POINT 3):**
- Vitest verifies pipe dimensions, ISO 286 limits, and Crane TP-410 check-points against published standard tables.
- All interactive SVGs adapt cleanly to all 4 visual styles and Outdoor High-Contrast mode.

---

## Phase 4 — Instrumentation & Electrical (`instrumentation` & `electrical`)
**Scope:**
- **Instrumentation:** 4–20 mA / 0–10 V scaler + 5-point calibration table, IEC 60751 RTD calculator (PT100/PT1000 Callendar–Van Dusen), NIST ITS-90 Thermocouple calculator (K/J/T/E/N/R/S/B + CJC), and Interactive Decoders for IP (IEC 60529), NEMA 250, and ATEX/IECEx (IEC 60079).
- **Electrical:** IEC 60364-5-52 / NEC Cable Sizing & Voltage Drop, AC Power & PF Correction ($kW/kVA/kVAR$), Motor FLA (IEC 60034), NEC Conduit Fill gauge, and IEC 60062 interactive SVG Resistor Color Code decoder.

**Acceptance Criteria (STOP POINT 4):**
- Vitest confirms RTD (IEC 60751) and Thermocouple (ITS-90) inverse accuracy within `< 0.01 °C` across full standard ranges.
- ATEX/IP/Resistor decoders work instantaneously offline with bilingual explanations.

---

## Phase 5 — Coatings, 213 RAL Classic, Corrosion & Reference Wiki (`coatings` & `reference-wiki`)
**Scope:**
- **Coatings:** ISO 2808 DFT/WFT & paint/thinner consumption calculator, ISO 8501-1 / SSPC / NACE surface prep cross-reference, ISO 12944 corrosivity guide, full **213 RAL Classic** interactive visual catalog (search, color family filter, Hex/RGB, comparison), ASME A13.1 / DIN 2403 pipe color coding, and ASTM G82 Galvanic Series compatibility matrix.
- **Reference Wiki:** Interactive SVG cheat-sheets for GD&T (ASME Y14.5), Welding Symbols & Electrodes (AWS/ISO 2553), and NDT methods overview.

**Acceptance Criteria (STOP POINT 5):**
- All 213 RAL Classic entries validated against RAL gGmbH codes with clean swatch rendering in Light, Dark, and Outdoor modes.
- Full bilingual `Ctrl+K` search indexes RAL codes, GD&T symbols, and surface prep grades.

---

## Phase 6 — Project Workbench, Bookmarks & PDF Calculation Sheet Export (`workbench`)
**Scope:**
- Full Dexie-backed Project Workbench: organize saved calculations from any module into named projects, add field notes, manage pinned tables/bookmarks, and export/import project backups as JSON.
- Formal bilingual **PDF Engineering Calculation Sheet** generator (client-side print-CSS / vector PDF export) featuring METRA branding, project title block, calculation inputs/outputs, and verified `standardRef` citations.
- Final comprehensive PWA offline audit, Lighthouse performance/PWA polish, and mobile ergonomics verification.

**Acceptance Criteria (FINAL ACCEPTANCE):**
- Clean RTL Persian and LTR English PDF calculation sheet output with self-hosted typography.
- Full offline airplane-mode test passes on mobile and desktop with all 6 `metra-checks` gates green.
