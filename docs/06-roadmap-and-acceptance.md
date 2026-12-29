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

## Phase 2 — Materials, Metallurgy & Polymers (`materials` / `MOD-02`)
**Scope:**
- Populate verified datasets in `@metra/standards-data` (Carbon/Alloy Steels, **API 5L**, **ASTM A335 / A213**, Stainless/Duplex, Aluminum, Copper/Brass, Titanium, Nickel Superalloys, Engineering Polymers, Elastomers, **NACE MR0175** sour-service notes) with `standardRef`.
- Implement ASTM E140 Hardness Converter (`HRC ↔ HRB ↔ HBW ↔ HV ↔ UTS`) and Cross-Reference Standard Search (`ASTM ↔ DIN ↔ EN ↔ JIS ↔ UNS ↔ BS ↔ GOST ↔ ISIRI 3132`).
- Implement **Side-by-Side Comparison (Diff Mode)** for up to 3 materials simultaneously.

**Acceptance Criteria (STOP POINT 2):**
- `guard:sources` passes with 100% verified `standardRef` coverage.
- Side-by-Side Diff highlights property deltas clearly on desktop and mobile.

---

## Phase 3 — Mechanical, Piping & Fluids (`mechanical` / `MOD-03`)
**Scope:**
- ASME B36.10M/B36.19M Pipe Schedule tables + interactive SVG cross-section + **BWG/SWG** gauge tables.
- ASME B16.5 Flanges (Class 150–2500) + **MSS SP-44** large-diameter flanges + interactive SVG bolt-circle diagram.
- **ASME B16.9** buttweld fittings, **B16.20/21** gaskets, **MSS SP-97** branch outlets (olets), and **API 598 / 600 / 602 / 608 / 609** industrial valve reference.
- ISO 898-1 / ASME B1.1 Fasteners & Tightening Torque calculator.
- EN 10365 / DIN 1025 Structural Profiles (IPE/HEB/UNP) + SVG dimension viewer.
- ISO 286-1/2 Fits & Tolerances live calculator (`H7/g6`, etc.) with dynamic SVG clearance/interference diagram.
- Crane TP-410 Fluid Flow (Reynolds, Colebrook-White, Darcy-Weisbach pressure drop, $C_v/K_v$).

**Acceptance Criteria (STOP POINT 3):**
- Vitest verifies pipe dimensions, ISO 286 limits, and Crane TP-410 check-points against published standard tables.
- All interactive SVGs adapt cleanly to all 4 visual styles and Outdoor High-Contrast mode.

---

## Phase 4 — Instrumentation & Electrical (`instrumentation` / `MOD-04` & `electrical` / `MOD-05`)
**Scope:**
- **Instrumentation:** 4–20 mA / 0–10 V scaler + 5-point calibration table, IEC 60751 RTD calculator (PT100/PT1000 Callendar–Van Dusen), NIST ITS-90 Thermocouple calculator (K/J/T/E/N/R/S/B + CJC), **SIL (IEC 61508/61511)** reference, and Interactive Decoders for **full IP (IEC 60529 up to IP69K)**, **IK (IEC 62262 IK00–IK10)**, **NEMA 250 ↔ IP matrix**, **ATEX/IECEx (IEC 60079)**, **VGB KKS power-plant coding**, and **ISA-5.1 tags**.
- **Electrical:** IEC 60364-5-52 / NEC Cable Sizing & Voltage Drop + **ISIRI 607/3569 ↔ IEC cable cross-ref**, AC Power & PF Correction ($kW/kVA/kVAR$), **IEC 60076** transformer vector groups, Motor FLA (IEC 60034), NEC Conduit Fill gauge, **cable gland sizing**, **earthing (IEC 60364-5-54)**, and IEC 60062 interactive SVG Resistor Color Code decoder.

**Acceptance Criteria (STOP POINT 4):**
- Vitest confirms RTD (IEC 60751) and Thermocouple (ITS-90) inverse accuracy within `< 0.01 °C` across full standard ranges.
- IP/IK/NEMA/ATEX/KKS/ISA-5.1/Resistor decoders work instantaneously offline with bilingual explanations.

---

## Phase 5 — Coatings, 213 RAL Classic, Corrosion & Reference Wiki (`coatings` / `MOD-06` & `reference-wiki` / `MOD-07`)
**Scope:**
- **Coatings:** ISO 2808 DFT/WFT & paint/thinner consumption calculator, ISO 8501-1 / SSPC / NACE surface prep cross-reference, ISO 12944 corrosivity guide, **IPS-M-TP & equipment storage preservation classes**, full **213 RAL Classic** interactive visual catalog (search, color family filter, Hex/RGB, comparison), ASME A13.1 / DIN 2403 pipe color coding, and ASTM G82 Galvanic Series compatibility matrix.
- **Reference Wiki:** Interactive SVG cheat-sheets for GD&T (ASME Y14.5), Welding Symbols & Electrodes (AWS/ISO 2553), NDT methods overview, and **full interactive Standards Encyclopedia & Glossary** (35 entries from `@metra/standards-data/standards-guide`, searchable via `Ctrl+K`).

**Acceptance Criteria (STOP POINT 5):**
- All 213 RAL Classic entries validated against RAL gGmbH codes with clean swatch rendering in Light, Dark, and Outdoor modes.
- Full bilingual `Ctrl+K` search indexes RAL codes, GD&T symbols, surface prep grades, and all 35 Standards Encyclopedia entries.

---

## Phase 5.5 — Process, Power-Plant & Factory Equipment (`plant-equipment` / `MOD-09`)
**Scope:**
- **TEMA Heat Exchangers:** Interactive SVG 3-letter designation decoder (`AES`, `BEM`, etc.), mechanical classes (`R`/`C`/`B`), and fouling resistance factors.
- **API 520 / API 526 PSV Orifices:** Standard orifice letters (`D`–`T`) and effective area lookup.
- **API 610 Pumps & Affinity Laws:** Flow/head/power scaling solver and `ANSI/HI 9.6.1` NPSH margin guide.
- **API 650 Tanks & ASME BPVC Sec. VIII Div. 1:** Preliminary wall-thickness reference calculators.
- **ISO 20816 Vibration Severity Zones (`A`–`D`)** & **ISO 15 Bearing Designation Decoder**.
- **IAPWS-IF97 Saturated Steam Reference** & **ASME B30.9 Rigging / Sling Angle Tension Factor** calculator.

**Acceptance Criteria (STOP POINT 5.5):**
- Vitest verifies Affinity Laws, PSV orifice areas, ASME B30.9 sling factors, ISO 20816 zone thresholds, and IAPWS-IF97 saturation check-points against published reference tables.
- All interactive SVGs (TEMA exchanger decoder, sling angle diagram) render cleanly across all 4 styles, Light/Dark, Outdoor High-Contrast, FA RTL / EN LTR, and `390x844` mobile.

---

## Phase 6 — Project Workbench, Bookmarks & PDF Calculation Sheet Export (`workbench` / `MOD-08`)
**Scope:**
- Full Dexie-backed Project Workbench: organize saved calculations from **all 8 engineering modules (`MOD-01` through `MOD-07` + `MOD-09`)** into named projects, add field notes, manage pinned tables/bookmarks, and export/import project backups as JSON.
- Formal bilingual **PDF Engineering Calculation Sheet** generator (client-side print-CSS / vector PDF export) featuring METRA branding, project title block, calculation inputs/outputs, and verified `standardRef` citations.
- Final comprehensive PWA offline audit, Lighthouse performance/PWA polish, and mobile ergonomics verification.

**Acceptance Criteria (FINAL ACCEPTANCE):**
- Clean RTL Persian and LTR English PDF calculation sheet output with self-hosted typography covering all 8 engineering modules (`MOD-01`–`MOD-07` + `MOD-09`).
- Full offline airplane-mode test passes on mobile and desktop with all 6 `metra-checks` gates green.

---

## METRA v2.0 Milestones (Phases 7A–7D)

### Phase 7A — Bilingual Engineering AI Copilot (`Alt+A`)
- Locked GapGPT multi-route adapter with Iran fallback (`api.gapgpt.app/v1` → `api.gapgpt.ir/v1`), strict BYOK privacy (zero hardcoded keys, excluded from `MOD-08` backups), zero external requests until explicit user action.
- Nameplate Vision-to-Calculator extraction with deterministic NIST SP 811 SI overrides, 16 kHz mono PCM-16 WAV voice STT (`gapgpt/whisper-1` + Web Speech fallback), safe zero-dependency Markdown/table/equation renderer, and non-destructive `MOD-08` formal summary writer with Undo.

### Phase 7B — 213 Official RAL Classic, SVG Charts, CAD Schematics & `MOD-08 Pro`
- Full **213 official `RAL Classic` shades** (`RAL 1000`–`RAL 9023`) across 9 series in lazy `@metra/standards-data/coatings`.
- 3 interactive SVG engineering charts (`PumpSystemCurveSvg`, `HydraulicsCurveSvg`, `DewPointEnvelopeSvg`) and 11 CAD part schematics adapting across all 4 visual styles and Outdoor AAA 2px.
- `MOD-08 Pro`: custom company logo, offline `.xlsx`/`.csv` exporters, 4 project templates, revision control & sheet freeze, serverless ISO/IEC 18004 offline QR sharing, global unit system profile (`Metric-Bar`, `Pure SI`, `US Imperial`), and iOS standalone safe-area fixed header + PWA install modal.

### Phase 7C — `MOD-10` Process Piping, Pressure Testing & Thermal Insulation (`10/10 active`)
- Lazy `@metra/standards-data/process-piping` (`ASME B31.3-2022 Table A-1` reconciled 12 grades + `ASTM C680-19` / `C1055-20` 6 insulation curves & 5 jacketings).
- 40-digit solvers (`b313-thickness`, `b313-pressure-test`, `astm-c680-insulation`), `API RP 14E` erosional velocity guardrail, `InsulatedPipeSectionSvg`, and 4-stage cross-module URL pipelines (`MOD-10 → MOD-03 → MOD-09 → MOD-05 → MOD-08`).

### Phase 7D — Production `METRA v2.0` Hub, Entry Bundle Headroom (`A-01`) & Release Candidate (`v2.0.0`)
- Bump all workspace packages to `2.0.0` and unify all user-facing branding to `METRA v2.0`.
- Transform `DashboardView.tsx` into the action-oriented Production Hub (Command Hero with `Ctrl+K`/`Alt+A`/`MOD-08`, 4 live KPIs, Active Project Quick-Resume, Pinned Bookmarks / Starter Workflows, symmetric `2×5` 10-module grid).
- Lazy-split `STD-REF` & `DEC-40` into `MetrologicalVerificationPanel.tsx` (zero eager `@metra/standards-data` in `DashboardView.tsx`) bringing entry `index.js` down to **`<= 100.00 kB raw / <= 31.00 kB gz`**.
- Full 10-module + Dashboard Playwright sweep at `390×844` (Mobile) and `768×1024` (Tablet) and final `v2.0.0` documentation.
