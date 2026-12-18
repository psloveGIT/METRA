# 05 — Detailed Module Specifications

## Core Module 0: Universal Unit Converter (`converter`)
- **Categories (18+):** Length, Area, Volume, Mass, Density, Force, Pressure/Stress, Torque/Moment, Temperature (with exact offset handling °C/°F/K/°R), Energy/Work, Power, Velocity, Volumetric Flow, Mass Flow, Dynamic & Kinematic Viscosity, Thermal Conductivity & Heat Transfer, Electrical (Current/Voltage/Resistance/Capacitance/Conductivity), Frequency/Angle.
- **UX Features:** Live multi-unit readout grid (type one value and see top 6–8 industry units simultaneously), instant swap, precision selector (2 to 8 significant figures), favorite unit pairs, offline conversion history (Dexie), and quick-parse from `Ctrl+K` (e.g., typing `10 bar to psi`).

## Module 1: Materials, Metallurgy & Polymers (`materials`)
- **Categorized Database:** Carbon & Alloy Steels, Austenitic/Ferritic/Duplex Stainless Steels (304, 304L, 316, 316L, 321, 2205, 2507), Aluminum Alloys (1100, 5083, 6061-T6, 7075-T6), Copper/Brass/Bronze, Titanium (Gr.2, Gr.5), Nickel Superalloys (Inconel 625/718, Monel 400, Hastelloy C-276), Engineering Polymers (PTFE, PEEK, HDPE, PVC, Nylon 6/6, Delrin), Industrial Elastomers (Viton/FKM, EPDM, NBR, Silicone).
- **Properties:** Density, Yield Strength, UTS, Elongation, Elastic Modulus, Max Service Temp, Thermal Conductivity, Corrosion Notes.
- **Cross-Reference Matrix:** Instant lookup across **ASTM / AISI / UNS / DIN / EN / JIS**.
- **Hardness Converter (ASTM E140):** Bidirectional conversion between HRC, HRB, HBW (Brinell), HV (Vickers), and approximate tensile strength.
- **Side-by-Side Diff Mode:** Compare up to 3 selected materials with delta highlights.

## Module 2: Mechanical, Piping & Fluids (`mechanical`)
- **Pipe Schedules (ASME B36.10M / B36.19M):** NPS 1/8" to 48" (DN 6 to DN 1200), OD, Wall Thickness (Sch 5S to XXS), ID, cross-sectional area, empty weight (kg/m) & water-filled weight (kg/m), with interactive SVG pipe cross-section.
- **Flanges (ASME B16.5):** Class 150, 300, 600, 900, 1500, 2500 — OD, Bolt Circle Diameter (BCD), bolt count/size, raised face diameter, thickness, plus interactive SVG bolt-circle diagram.
- **Fasteners & Torque (ISO 898-1 & ASME B1.1):** Metric (M3–M64) & Unified Inch threads, tap drill size, proof load, recommended tightening torque by property class (4.8, 8.8, 10.9, 12.9) and friction coefficient ($K$-factor).
- **Structural Profiles (EN 10365 / DIN 1025):** IPE, HEA, HEB, UNP — dimensions, weight/m, $I_x, W_x, I_y$ with interactive SVG profile dimensions.
- **ISO Fits & Tolerances Calculator (ISO 286-1/2):** Live calculation of Shaft/Hole limits (e.g., `Ø50 H7/g6`), min/max clearance or interference, fit classification (Clearance / Transition / Interference) with live SVG tolerance-zone diagram.
- **Fluid Flow & Valve Sizing (Crane TP-410):** Reynolds number, flow regime (Laminar/Transitional/Turbulent), friction factor (Colebrook-White iterative solver), Darcy-Weisbach pressure drop, and liquid/gas valve sizing ($C_v / K_v$).

## Module 3: Instrumentation & Control (`instrumentation`)
- **4–20 mA / 0–10 V Signal Scaler:** Bidirectional live scaling between mA, %, and Engineering Process Value (LRV–URV), including square-root extraction for DP flow transmitters and 5-point calibration table generator (0%, 25%, 50%, 75%, 100%) with error % check.
- **RTD Calculator (IEC 60751):** Exact Callendar–Van Dusen bidirectional solver (Temp ↔ Ohms) for PT100 and PT1000 with tolerance classes (Class AA, A, B, C) and 2/3/4-wire lead resistance error estimator.
- **Thermocouple Calculator (NIST ITS-90 / IEC 60584-1):** Exact polynomial bidirectional solver (Temp ↔ mV) for Types K, J, T, E, N, R, S, B with Cold Junction Compensation (CJC) and IEC/ANSI jacket color-code visual swatch.
- **Interactive Industrial Code Decoders:**
  - **IP Rating Decoder (IEC 60529):** e.g. `IP67`, `IP69K` → interactive solid/liquid protection breakdown.
  - **NEMA Enclosure Decoder (NEMA 250):** e.g. `NEMA 4X`, `NEMA 7`.
  - **Hazardous Area ATEX / IECEx Decoder (IEC 60079):** e.g. `II 2G Ex db IIC T4 Gb` → token-by-token visual breakdown (Equipment Group, Zone/Category, Protection Type, Gas/Dust Group, Temperature Class, EPL).

## Module 4: Electrical & Power (`electrical`)
- **Cable Sizing & Voltage Drop (IEC 60364-5-52 / IEC 60228 / NEC):** Single-phase & three-phase voltage drop ($\Delta V$, $\Delta V\%$), copper/aluminum conductor selection, installation method derating, ambient temperature correction, and ampacity tables.
- **AC Power & Motor Calculator:** $kW$, $kVA$, $kVAR$, Power Factor ($\cos\phi$), Capacitor Bank sizing for PF correction, and Full Load Amps (FLA) reference (IEC 60034).
- **Conduit Fill Calculator (NEC Chapter 9):** Number of cables vs. conduit trade size with 40%/31%/53% fill visual gauge.
- **Resistor Color Code Decoder (IEC 60062):** Interactive 4-band and 5-band visual SVG resistor with tolerance and E-series standard values.

## Module 5: Coatings, RAL & Corrosion (`coatings`)
- **DFT / WFT & Paint Consumption Calculator (ISO 2808):** Exact Wet Film Thickness ↔ Dry Film Thickness using Volume Solids (%), Thinner addition (%), Theoretical & Practical Spreading Rate ($m^2/L$) with loss factor, and total paint/hardener/thinner volume estimator by surface area.
- **Surface Preparation Cross-Reference (ISO 8501-1 / SSPC / NACE):** Sa 3, Sa 2.5, Sa 2, Sa 1, St 3, St 2 mapped directly to SSPC-SP5/10/6/7/3/2 and NACE No. 1–4.
- **ISO 12944 Corrosivity Guide:** C1 to CX atmospheric & Im1–Im4 immersion categories with typical coating system dry film ranges.
- **Complete 213 RAL Classic Interactive Catalog (RAL gGmbH):** Search by code (`RAL 5015`), English/German/Persian color family, live color swatch preview, sRGB Hex/RGB values, LRV estimate, and side-by-side color comparison.
- **Industrial Pipe Color Coding (ASME A13.1 & DIN 2403)** & **Galvanic Corrosion Matrix (ASTM G82)** with anode/cathode compatibility warning indicator.

## Module 6: Reference Wiki & Project Workbench (`reference-wiki` & `workbench`)
- **Reference Wiki:** Interactive SVG visual cheat-sheets for **GD&T (ASME Y14.5)** (14 geometric symbols with datum explanations), **Welding Symbols & Electrodes (AWS A5.1/D1.1 & ISO 2553)**, and **NDT Methods Comparison (VT, PT, MT, UT, RT, ET)**.
- **Project Workbench (`workbench`):**
  - Save any calculation snapshot from any module into named offline projects stored in Dexie.
  - Personal Bookmarks & Pinned Tables.
  - **Bilingual PDF Engineering Calculation Sheet Export:** Clean client-side print/PDF engine producing formal engineering calculation reports with METRA header, project metadata, inputs, formulas, governing standard citations, and results (fully RTL/LTR compliant using embedded self-hosted fonts).
