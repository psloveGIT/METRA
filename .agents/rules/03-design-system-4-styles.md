# Rule 03: METRA 4-Style Signature Visual System

METRA provides **4 distinct, world-class visual styles** controlled via `data-style` and `data-mode` (`light` | `dark`) attributes on `<html>`, backed by semantic CSS custom properties so components stay clean and consistent:

1. **`swiss-precision` (Swiss Precision Instrument):**
   - Inspiration: Mitutoyo, Teenage Engineering, Linear.
   - Surfaces: Pure matte, zero blur, crisp `1px` hairline grid borders, subtle calibration tick marks in headers, tactile segmented buttons.
   - Dark (`Graphite Lab`): `#111214` canvas, `#181A1D` surface, `#FF5A1F` calibration-orange primary accent, `#00C896` secondary accent.
   - Light (`Drafting Paper`): `#F5F4EF` warm drafting paper canvas, `#FFFFFF` surface, `#161615` ink, `#0052CC` engineering-blue accent.

2. **`blueprint-cad` (Modern Blueprint CAD):**
   - Inspiration: Modern CAD viewports, technical drafting sheets, Vercel/Stripe precision.
   - Surfaces: Subtle geometric dot-grid background canvas (`radial-gradient` 1px dots), architectural title-block metadata strips, CAD dimension-line accents on interactive SVGs.
   - Dark (`Cobalt Blueprint`): `#0A101D` deep drafting blue canvas, `#11192C` surface, `#22D3EE` cyan & `#EAB308` technical amber accents.
   - Light (`Architectural Ivory`): `#F8FAFC` canvas, `#FFFFFF` surface, `#1E3A8A` blueprint ink accent.

3. **`anodized-panel` (Anodized Instrument Panel):**
   - Inspiration: Fluke / Tektronix lab & field instrumentation consoles.
   - Surfaces: Brushed titanium/aluminum tonal layering, tactile hardware bevels, **recessed digital readout wells** (inset dark LCD/OLED display boxes for live numeric results), and micro-LED status indicators (nominal/warning/limit).
   - Dark (`Titanium Matte`): `#141619` chassis, `#1C1F24` module panel, `#0B0D0F` recessed readout well, `#10B981` emerald & `#F59E0B` amber LEDs.
   - Light (`Anodized Silver`): `#E9ECEF` brushed silver chassis, `#F8F9FA` panel, `#14181F` high-contrast recessed readout well, `#0F766E` instrument teal accent.

4. **`prism-glass` (Precision Prism Glass):**
   - Inspiration: Next-generation frosted optical glass instruments (distinct from SAMAAN's soft halo glass — sharper refractive prism edges, cooler optical precision).
   - Surfaces: Controlled `backdrop-filter: blur(var(--glass-blur))`, sharp `1px` specular prism highlight borders, subtle directional prism sheen.
   - Includes **Glass Intensity Slider (`0%–100%`)** + instant **Glass OFF** toggle for low-GPU devices.
   - NEVER nest two `backdrop-filter` elements inside each other (performance law).
   - Dark (`Obsidian Prism`): `#090D16` deep optical slate with crisp cyan/indigo prism edge highlights.
   - Light (`Optical Crystal`): `#EEF2F7` frosted crystal canvas with sharp sapphire prism edge highlights.

5. **Universal Field Overrides (Always Active Across All 4 Styles):**
   - **Outdoor Sunlight High-Contrast (`data-contrast="outdoor"`):** Strips all blur, shadows, dot-grids, and gradients; forces pure `#FFFFFF`/`#000000` solid WCAG AAA contrast with `2px` solid borders and elevated font weight.
   - **Blue-Light Eye-Care Filter:** Non-interactive fixed warm amber overlay (`pointer-events: none`) with intensity `0%–70%` and optional `19:00–06:00` schedule.
   - **Adaptive SVG Logo & Dynamic Favicon:** METRA Frosted/Precision Prism-Caliper SVG logo and dynamic `<link rel="icon">` updating live on style/mode change.
