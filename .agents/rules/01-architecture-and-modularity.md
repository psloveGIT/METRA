# Rule 01: Static Offline-First Architecture & Zero-Coupling Modularity

1. **Pure Client-Side PWA:**
   - METRA is a static client-side PWA hosted on GitHub Pages (`psloveGIT/METRA`).
   - Do not add backend servers, Node HTTP APIs, SQL databases, or authentication layers.
   - Use **Dexie (IndexedDB)** for persistent offline storage (saved projects, bookmarks, calculation history, material comparison trays).
   - Configure `vite-plugin-pwa` with `registerType: 'prompt'` so updates never unexpectedly wipe active calculations; show a non-intrusive bilingual "New version ready / نسخه جدید آماده است" toast.

2. **Monorepo Package Boundaries:**
   - `packages/engineering-core`: Zero React/DOM imports. Pure TypeScript + `Decimal.js` + `Zod`.
   - `packages/standards-data`: Pure typed data + `Zod` validation + mandatory `standardRef`. Zero UI imports.
   - `apps/web`: React 19 + Vite + Tailwind CSS v4 + Lucide icons + Dexie + SVG diagrams.

3. **Plugin-Based Module Registry:**
   - Each engineering domain (`converter`, `materials`, `mechanical`, `instrumentation`, `electrical`, `coatings`, `reference-wiki`, `workbench`) is an isolated folder under `apps/web/src/modules/<id>/`.
   - Each module exports a single `MetraModuleManifest` registered in `apps/web/src/core/registry/moduleRegistry.ts`.
   - Modules may import from `@metra/engineering-core`, `@metra/standards-data`, and `apps/web/src/core/ui/*`, but MUST NEVER import directly from another sibling module.
   - Cross-module actions (e.g., "Pin to Workbench", "Add to Comparison Tray", "Send to Unit Converter") MUST communicate exclusively through core stores/events.
