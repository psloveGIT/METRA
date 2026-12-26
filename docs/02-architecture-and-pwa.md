# 02 — Technical Architecture, Monorepo & Offline PWA

## 2.1 Workspace Topology (`C:\Users\Arash\Projects\METRA-v1`)
```text
C:\Users\Arash\Projects\METRA-v1
├── AGENTS.md                         # Master governance constitution for Gemini 4 Neon
├── .agents/
│   ├── rules/                        # 5 locked METRA engineering & design rules
│   ├── skills/                       # Copied Antigravity engineering skills
│   ├── workflows/                    # Copied Antigravity workflows
│   └── agents/                       # Copied Antigravity subagents
├── docs/                             # Specifications (01–07) + PROGRESS.md
├── scripts/
│   ├── metra-checks-mcp.mjs          # 6-gate automated verification MCP server
│   └── guard-sources.mjs             # Zero-Wikipedia & standardRef compliance scanner
├── packages/
│   ├── engineering-core/             # Pure Decimal.js math, unit engine, formulas, search
│   └── standards-data/               # Zod-validated engineering datasets + standardRef
├── apps/
│   └── web/                          # React + Vite + Tailwind CSS v4 + PWA + Dexie
│       └── src/
│           ├── core/                 # Shell, 4-style theme engine, UI primitives, registry, Dexie
│           └── modules/              # Zero-coupling engineering discipline plugins
├── e2e/                              # Playwright E2E tests (msedge/chrome)
└── .github/workflows/
    ├── ci.yml                        # Runs guard:sources, check, typecheck, test, build
    └── deploy-pages.yml              # Publishes static PWA to GitHub Pages (/METRA/)
```

## 2.2 Locked Technology Stack
- **Runtime & Package Manager:** Node.js v26 LTS + `pnpm` 12 (strictly `cmd.exe` safe on Windows; zero native C++ build dependencies).
- **Language & Validation:** TypeScript (Strict Mode) + `Zod` schemas.
- **Exact Math:** `Decimal.js` for all conversions and scientific calculations.
- **Frontend:** React + Vite + Tailwind CSS v4 + `lucide-react` + Recharts + custom precision SVG components.
- **Offline Persistence:** `Dexie` (IndexedDB) for project calculation sheets, bookmarks, comparison trays, recent conversions, and custom notes.
- **PWA Engine:** `vite-plugin-pwa` (Workbox) precaching 100% of JS/CSS/fonts/datasets/SVGs for full airplane-mode operation and Android/iOS home-screen installation.
- **Quality Toolchain:** `Biome` (lint/format), `Vitest` (unit & reference-vector math tests), `Playwright` (E2E & zero-external-origin verification).

## 2.3 Plugin Registry Contract (Zero-Coupling)
Every module exports a manifest conforming to `MetraModuleManifest`:
- `id`: unique slug (`converter`, `materials`, `mechanical`, `instrumentation`, `electrical`, `coatings`, `reference-wiki`, `plant-equipment`, `workbench`)
- `title`: `{ fa: string; en: string }`
- `subtitle`: `{ fa: string; en: string }`
- `category`: `'core' | 'discipline' | 'reference'`
- `icon`: Lucide icon component
- `route`: path string
- `standards`: array of primary governing standards displayed in module overview
- `getSearchEntries()`: returns bilingual searchable items for `Ctrl+K` Command Palette
- `component`: lazy-loaded React route component (`React.lazy`) for instant initial boot speed
