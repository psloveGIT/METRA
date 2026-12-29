# METRA v2.0 (`v2.0.0`) — Modular Offline-First Engineering Reference & Calculation PWA

**METRA v2.0** is a 100% offline-first, bilingual (Persian RTL / English LTR) engineering reference, unit converter, AI-assisted engineering copilot, and ISO 7200 project calculation workbench deployable as a static Progressive Web App (PWA) on GitHub Pages (`https://psloveGIT.github.io/METRA/`).

## 10 Active Engineering Modules (`Zero-Coupling Registry`)

| Code | Module | Route | Key Capabilities | Governing Standards |
| :--- | :--- | :--- | :--- | :--- |
| **MOD-01** | Universal Unit Converter | `#/converter` | 21 physical quantities (157 units), affine temperatures & `ΔT`, global unit profiles (`Metric-Bar`, `Pure SI`, `US Imperial`), `Ctrl+K` natural-language conversion | BIPM SI Brochure 9th Ed., NIST SP 811, CODATA 2022 |
| **MOD-02** | Materials & Metallurgy | `#/materials` | Alloy/polymer cross-reference (`ASTM`/`DIN`/`EN`/`JIS`/`UNS`/`GOST`/`ISIRI 3132`), `ASTM E140` hardness converter, NACE sour-service notes, 3-item diff | ASTM, EN/DIN, API 5L, NACE MR0175 |
| **MOD-03** | Mechanical, Piping & Fluids | `#/mechanical` | `ASME B36.10M/19M` pipes, `B16.5` flanges, fasteners & torque, `EN 10365` profiles, `ISO 286` fits, Darcy–Weisbach hydraulics curve SVG & `API RP 14E` erosional velocity | ASME B36.10M/19M, B16.5, ISO 286, Crane TP-410, API RP 14E |
| **MOD-04** | Instrumentation & Control | `#/instrumentation` | `4–20 mA` scaling, `PT100/PT1000` Callendar–Van Dusen, `ITS-90` thermocouples, `SIL`, `IP/IK/NEMA/ATEX/KKS/ISA-5.1` decoders, CAD part schematics | IEC 60751, NIST ITS-90, IEC 60529/60079, ISA-5.1 |
| **MOD-05** | Electrical Engineering | `#/electrical` | `IEC 60364-5-52`/NEC cable sizing & voltage drop, AC power/PF correction, motor FLA, earthing, transformer vector groups, `IEC 60062` resistor SVG | IEC 60364-5-52/54, IEC 60034/60076/60062, NEC |
| **MOD-06** | Coatings, RAL & Corrosion | `#/coatings` | Full **213 official `RAL Classic` colors**, `ISO 2808` DFT/WFT, `ISO 8501-1`/SSPC/NACE, `ISO 12944`, `ISO 8502-4` dew-point envelope SVG, `DIN 2403` pipe colors, galvanic matrix | RAL gGmbH, ISO 2808/8501/8502/12944, DIN 2403, ASTM G82 |
| **MOD-07** | Reference Wiki & Glossary | `#/reference-wiki` | Interactive SVG cheat-sheets for GD&T (`ASME Y14.5`), welding symbols (`AWS/ISO 2553`), NDT overview, and searchable Standards Encyclopedia | ASME Y14.5, AWS/ISO 2553 |
| **MOD-08** | Project Workbench (`Pro`) | `#/workbench` | Local Dexie v5 archive, **4 project templates**, custom company logo, **ISO 7200 PDF** (FA/EN/Bilingual), offline **`.xlsx`/`.csv` export**, revision control & sheet freeze, serverless **ISO/IEC 18004 QR sharing** | ISO 7200, ISO/IEC 18004 |
| **MOD-09** | Process & Plant Equipment | `#/plant-equipment` | `TEMA` exchanger SVG decoder, `API 520/526` PSV orifices, `API 610` pump H–Q system curve SVG, `API 650`/BPVC Sec. VIII preliminary notes, `ISO 20816`/`ISO 15`, `IAPWS-IF97` steam, `ASME B30.9` rigging | TEMA, API 520/526/610/650, ASME VIII/B30.9, ISO 20816, IAPWS-IF97 |
| **MOD-10** | Process Piping & Insulation | `#/process-piping` | `ASME B31.3-2022` wall thickness & schedule selection (12 reconciled Table A-1 grades), hydro/pneumatic pressure test (`0.90·Sy` guardrail), `ASTM C680-19`/`C1055-20` thermal insulation & cross-section SVG, 4-stage pipeline (`MOD-10 → MOD-03 → MOD-09 → MOD-05`) | ASME B31.3-2022, ASTM C680-19, ASTM C1055-20 |

## Key `v2.0` Highlights
- **Deterministic 40-Digit Math:** All unit conversions and engineering solvers use `EngineeringDecimal` (`Decimal.js`, 40-digit precision, `ROUND_HALF_EVEN`) — zero IEEE 754 drift.
- **Zero-Wikipedia & 10 Lazy Standards Datasets:** Every dataset carries Zod-validated `StandardReference` metadata and stays strictly lazy-loaded (`@metra/standards-data/*`), enforced automatically by `guard:sources` and `isolation.test.ts`.
- **Interactive SVG Charts & 11 CAD Part Schematics:** Pump H–Q vs. System Curve, Hydraulics ΔP/Velocity Curve, ISO 8502-4 Dew-Point Envelope, Insulated Pipe Section, and industrial part schematics adapting to Light/Dark & **Outdoor High-Contrast (WCAG AAA 2px)**.
- **Bilingual Engineering AI Copilot (`Alt+A`, BYOK / GapGPT):** Zero external requests until the user configures a key and clicks an action; includes Nameplate Vision-to-Calculator handoff, 16 kHz mono PCM-16 WAV voice transcription (`gapgpt/whisper-1` + Web Speech fallback), and non-destructive `MOD-08` formal summary writer. API keys stay strictly on-device and are excluded from backups.
- **4 Signature Visual Styles + Universal Field Overlays:** `swiss-precision`, `blueprint-cad`, `anodized-panel`, and `prism-glass` (with intensity slider & Glass OFF), plus **Outdoor Sunlight High-Contrast (WCAG AAA)** and **Blue-Light Eye-Care Warm Filter**.
- **100% Offline-First PWA & Lean Entry Bundle:** Self-hosted `Vazirmatn`, `Inter`, and `JetBrains Mono` fonts, zero CDN calls, Workbox precaching, iOS standalone safe-area fixed header, and lazy `MetrologicalVerificationPanel` (`STD-REF` / `DEC-40`) keeping entry `index.js` lean.

## Local Development & 7-Gate Verification (`cmd.exe` on Windows)
> Always execute commands via **`cmd.exe`** inside `C:\Users\Arash\Projects\METRA-v1` (never 64-bit Windows PowerShell).

```cmd
pnpm install
pnpm dev
pnpm run build:pages
pnpm run guard:sources
pnpm check
pnpm typecheck
pnpm test
pnpm build
pnpm test:e2e
pnpm preview
```

> Run `pnpm build` after `pnpm run build:pages` when previewing locally so `apps/web/dist/` uses `base: '/'` instead of the GitHub Pages `'/METRA/'` base path.
