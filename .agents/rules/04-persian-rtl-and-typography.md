# Rule 04: Strict Bilingual (Persian RTL / English LTR) & Zero-CDN Typography

1. **100% Self-Hosted Assets (Zero External Requests):**
   - Bundle `Vazirmatn`, `Inter`, and `JetBrains Mono` locally (e.g., via `@fontsource-variable/vazirmatn`, `@fontsource-variable/inter`, `@fontsource-variable/jetbrains-mono` or local `.woff2` files in `apps/web/public/fonts/`).
   - NEVER load fonts, icons, scripts, or CSS from Google Fonts, jsDelivr, unpkg, or any external domain.

2. **Strict Font Mapping:**
   - Persian UI text & Persian numbers: `Vazirmatn` with `font-variant-numeric: tabular-nums`.
   - English UI text: `Inter` with `font-variant-numeric: tabular-nums`.
   - Engineering codes, standards, symbols, and formulas ONLY: `JetBrains Mono` (`font-mono`).
   - **STRICT PROHIBITION:** Never apply `font-mono` to Persian words, Persian sentences, or Persian numerals.

3. **BiDi Isolation Laws:**
   - In Persian RTL mode, wrap all Latin units (`MPa`, `kg/m³`, `mA`), numerical ranges (`-200 to +850 °C`), percentages (`99.5%`), tolerances (`H7/g6`), and standard codes (`ASME B16.5 Class 300`) inside `<bdi dir="ltr">...</bdi>` (or a dedicated `<TechValue>` component).
   - Never use native `<input type="time">` (use custom LTR masked numeric controls if time is ever entered).
   - In English mode (`lang="en" dir="ltr"`), zero Persian text may leak into labels, tooltips, badges, or empty states.
   - Use explicit CSS logical properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`) so RTL/LTR flipping is flawless.
