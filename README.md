# METRA — Modular Offline-First Engineering Reference & Calculation PWA

**METRA** is a comprehensive, 100% offline-first, bilingual (Persian RTL / English LTR) engineering encyclopedia, unit converter, and standards-verified calculation workbench designed for desktop and mobile installation (PWA) via GitHub Pages (`https://psloveGIT.github.io/METRA/`).

## Core Principles
- **Zero-Wikipedia / Verified Standards Only:** Every constant, formula, and engineering table is grounded in recognized standards (BIPM/NIST, ASME, ASTM, ISO, IEC, EN/DIN, IEEE, AWS, NACE/SSPC, RAL gGmbH) and enforced automatically by `guard:sources`.
- **4 Distinct Signature Visual Styles:**
  1. **Swiss Precision** (`swiss-precision`) — Matte tactile instrumentation & 1px hairline grids.
  2. **Modern Blueprint CAD** (`blueprint-cad`) — Engineering dot-grid canvas, title-block badges & dimension lines.
  3. **Anodized Instrument Panel** (`anodized-panel`) — Hardware console styling with recessed digital readout wells & micro-LED indicators.
  4. **Precision Prism Glass** (`prism-glass`) — Modern engineered frosted glass with refractive edge highlights, intensity slider (0–100%), and instant Glass OFF toggle.
  - Every style supports **Light & Dark**, **Outdoor Sunlight High-Contrast (WCAG AAA)**, and **Blue-Light Eye-Care Warm Filter**.
- **100% Static Offline-First PWA:** Zero external runtime CDNs, self-hosted fonts (`Vazirmatn`, `Inter`, `JetBrains Mono`), Workbox full caching, and local Dexie (IndexedDB) storage for bookmarks, comparison sets, and project calculation sheets.
- **Exact Arithmetic:** `Decimal.js` for all engineering math and unit conversions (zero IEEE 754 floating-point drift).

## Local Development (`cmd.exe` on Windows)
> Note: Always execute commands in `cmd.exe` (never 64-bit Windows PowerShell).

```cmd
pnpm install
pnpm dev
pnpm run guard:sources
pnpm check
pnpm typecheck
pnpm test
pnpm build
pnpm test:e2e
```
