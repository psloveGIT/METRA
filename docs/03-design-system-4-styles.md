# 03 — METRA 4-Style Signature Design System

## 3.1 Architecture of the 4 Selectable Visual Styles
Users can switch instantaneously between **4 fundamentally distinct engineering aesthetics** (`data-style`) and **Light / Dark modes** (`data-mode`) from the topbar Style Switcher without layout shift or page reload.

| Style ID | Name (EN / FA) | Visual Character & Craft Details | Dark Palette | Light Palette |
| :--- | :--- | :--- | :--- | :--- |
| `swiss-precision` | **Swiss Precision** / ابزار دقیق سوئیسی | Pure matte surfaces, `1px` hairline structural grids, calibration ruler ticks in section headers, sharp tactile segmented buttons (Mitutoyo / Linear aesthetic). | **Graphite Lab:** `#111214` bg, `#181A1D` card, `#FF5A1F` calibration orange, `#00C896` teal | **Drafting Paper:** `#F5F4EF` warm paper bg, `#FFFFFF` card, `#161615` ink, `#0052CC` blueprint blue |
| `blueprint-cad` | **Modern Blueprint CAD** / نقشه و CAD مدرن | Subtle engineering dot-grid canvas, technical title-block headers, CAD dimension-line strokes on SVGs, crisp structural borders. | **Cobalt Blueprint:** `#0A101D` bg, `#11192C` card, `#22D3EE` cyan, `#EAB308` amber | **Architectural Ivory:** `#F8FAFC` bg, `#FFFFFF` card, `#1E3A8A` ink blue, `#0284C7` accent |
| `anodized-panel` | **Anodized Instrument Panel** / پنل سخت‌افزار آنادایز | Brushed titanium/aluminum chassis layering, subtle hardware bevels, **recessed digital readout wells** (`inset` dark screens for live numeric outputs), micro-LED status dots. | **Titanium Matte:** `#141619` chassis, `#1C1F24` panel, `#0B0D0F` LCD well, `#10B981` / `#F59E0B` LEDs | **Anodized Silver:** `#E9ECEF` chassis, `#F8F9FA` panel, `#14181F` LCD well, `#0F766E` teal |
| `prism-glass` | **Precision Prism Glass** / منشور شیشه‌ای دقیق | Engineered optical frosted glass (`backdrop-filter: blur`), sharp `1px` specular prism rim highlights, refined translucent depth, **Glass Intensity slider (0–100%)** & **Glass OFF** switch. | **Obsidian Prism:** `#090D16` deep slate + crisp cyan/indigo prism highlights | **Optical Crystal:** `#EEF2F7` frosted crystal + sapphire refractive edges |

## 3.2 Universal Field & Accessibility Controls
Available across all 4 styles from the Display Controls drawer:
1. **Outdoor Sunlight High-Contrast (`data-contrast="outdoor"`):** Strips all blur, gradients, dot-grids, and decorative shadows; enforces solid WCAG AAA high-contrast backgrounds, bold `2px` borders, and heavier typography for direct sunlight readability on industrial sites.
2. **Blue-Light Eye-Care Filter:** Fixed `pointer-events: none` warm amber overlay (`0%–70%` slider + optional automatic night schedule `19:00–06:00`).
3. **Glass Controls (Active in `prism-glass`):** Continuous opacity/blur intensity slider (`0%–100%`) + instant **Glass OFF** button for low-end laptops/phones.

## 3.3 Core Shared UI Primitives (`apps/web/src/core/ui/`)
Build permanent, reusable primitives in Phase 0 that all modules consume:
- `MetraLogo` & `DynamicFavicon` (Adaptive SVG Precision Prism-Caliper emblem)
- `SurfaceCard` (Adapts cleanly across all 4 styles: hairline matte / blueprint block / beveled panel / prism glass)
- `ReadoutDisplay` (High-precision numeric output display; renders as a recessed digital well in `anodized-panel`, crisp hairline block in `swiss-precision`, etc., always with `tabular-nums` and `<bdi dir="ltr">`)
- `StandardBadge` (Interactive badge displaying governing standard, edition, and clause)
- `TechValue` (Strict `<bdi dir="ltr">` wrapper for units, tolerances, ranges, and codes)
- `EngineeringTable` (Sortable, filterable, sticky-header data table with row selection for Side-by-Side Diff)
- `CommandPalette` (`Ctrl+K` / `/` bilingual instant search across units, materials, standards, RAL colors, and calculators)
- `ComparisonDrawer` (Side-by-Side Diff mode for up to 3 selected items highlighting differences)
- `SegmentedControl`, `UnitInput`, `SlideDrawer`, `AppModal`, `MicroLedStatus`
