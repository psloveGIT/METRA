# 05 — Detailed Module Specifications

## Core Module 0: Universal Unit Converter (`converter`)
- **Categories (18+):** Length, Area, Volume, Mass, Density, Force, Pressure/Stress, Torque/Moment, Temperature (with exact offset handling °C/°F/K/°R), Energy/Work, Power, Velocity, Volumetric Flow, Mass Flow, Dynamic & Kinematic Viscosity, Thermal Conductivity & Heat Transfer, Electrical (Current/Voltage/Resistance/Capacitance/Conductivity), Frequency/Angle.
- **UX Features:** Live multi-unit readout grid (type one value and see top 6–8 industry units simultaneously), instant swap, precision selector (2 to 8 significant figures), favorite unit pairs, offline conversion history (Dexie), and quick-parse from `Ctrl+K` (e.g., typing `10 bar to psi`).

## Module 1: Materials, Metallurgy & Polymers (`materials` / `MOD-02`)
- **Categorized Database:** Carbon & Alloy Steels, High-Temp/Line Pipe Steels (**API 5L**, **ASTM A335 / A213**), Austenitic/Ferritic/Duplex Stainless Steels (304, 304L, 316, 316L, 321, 2205, 2507), Aluminum Alloys (1100, 5083, 6061-T6, 7075-T6), Copper/Brass/Bronze, Titanium (Gr.2, Gr.5), Nickel Superalloys (Inconel 625/718, Monel 400, Hastelloy C-276), Engineering Polymers (PTFE, PEEK, HDPE, PVC, Nylon 6/6, Delrin), Industrial Elastomers (Viton/FKM, EPDM, NBR, Silicone), and **NACE MR0175 / ISO 15156** sour-service notes.
- **Properties:** Density, Yield Strength, UTS, Elongation, Elastic Modulus, Max Service Temp, Thermal Conductivity, Corrosion Notes.
- **Cross-Reference Matrix:** Instant lookup across **ASTM / AISI / UNS / DIN / EN / JIS / BS / GOST / ISIRI 3132**.
- **Hardness Converter (ASTM E140):** Bidirectional conversion between HRC, HRB, HBW (Brinell), HV (Vickers), and approximate tensile strength.
- **Side-by-Side Diff Mode:** Compare up to 3 selected materials with delta highlights.

## Module 2: Mechanical, Piping & Fluids (`mechanical` / `MOD-03`)
- **Pipe Schedules (ASME B36.10M / B36.19M):** NPS 1/8" to 48" (DN 6 to DN 1200), OD, Wall Thickness (Sch 5S to XXS), ID, cross-sectional area, empty weight (kg/m) & water-filled weight (kg/m), with interactive SVG pipe cross-section, plus **BWG / SWG** wire and tube gauge reference tables.
- **Flanges, Fittings, Gaskets & Branch Outlets:** **ASME B16.5** Class 150–2500 + **MSS SP-44** large-diameter flanges (interactive SVG bolt-circle diagram), **ASME B16.9** buttweld fittings, **ASME B16.20 / B16.21** gaskets, and **MSS SP-97** forged branch outlets (Weldolet / Sockolet / Threadolet).
- **Industrial Valves Reference:** **API 598 / 600 / 602 / 608 / 609** valve families, testing pressures, and face-to-face overview.
- **Fasteners & Torque (ISO 898-1 & ASME B1.1):** Metric (M3–M64) & Unified Inch threads, tap drill size, proof load, recommended tightening torque by property class (4.8, 8.8, 10.9, 12.9) and friction coefficient ($K$-factor).
- **Structural Profiles (EN 10365 / DIN 1025):** IPE, HEA, HEB, UNP — dimensions, weight/m, $I_x, W_x, I_y$ with interactive SVG profile dimensions.
- **ISO Fits & Tolerances Calculator (ISO 286-1/2):** Live calculation of Shaft/Hole limits (e.g., `Ø50 H7/g6`), min/max clearance or interference, fit classification (Clearance / Transition / Interference) with live SVG tolerance-zone diagram.
- **Fluid Flow & Valve Sizing (Crane TP-410):** Reynolds number, flow regime (Laminar/Transitional/Turbulent), friction factor (Colebrook-White iterative solver), Darcy-Weisbach pressure drop, and liquid/gas valve sizing ($C_v / K_v$).

## Module 3: Instrumentation & Control (`instrumentation` / `MOD-04`)
- **4–20 mA / 0–10 V Signal Scaler:** Bidirectional live scaling between mA, %, and Engineering Process Value (LRV–URV), including square-root extraction for DP flow transmitters and 5-point calibration table generator (0%, 25%, 50%, 75%, 100%) with error % check.
- **RTD Calculator (IEC 60751):** Exact Callendar–Van Dusen bidirectional solver (Temp ↔ Ohms) for PT100 and PT1000 with tolerance classes (Class AA, A, B, C) and 2/3/4-wire lead resistance error estimator.
- **Thermocouple Calculator (NIST ITS-90 / IEC 60584-1):** Exact polynomial bidirectional solver (Temp ↔ mV) for Types K, J, T, E, N, R, S, B with Cold Junction Compensation (CJC) and IEC/ANSI jacket color-code visual swatch.
- **Safety Instrumented Systems (SIL):** **IEC 61508 / IEC 61511** SIL 1–4 PFDavg / RRF reference lookup and architecture overview.
- **Interactive Industrial & Power-Plant Code Decoders:**
  - **IP Rating Decoder (IEC 60529):** Full solid/dust and water protection breakdown up to **`IP69K`**.
  - **IK Impact Protection Decoder (IEC 62262):** `IK00`–`IK10` impact energy (joules) breakdown.
  - **NEMA Enclosure Decoder (NEMA 250) & NEMA ↔ IP Matrix:** e.g. `NEMA 4X`, `NEMA 7`.
  - **Hazardous Area ATEX / IECEx Decoder (IEC 60079):** e.g. `II 2G Ex db IIC T4 Gb` → token-by-token visual breakdown (Equipment Group, Zone/Category, Protection Type, Gas/Dust Group, Temperature Class, EPL).
  - **VGB KKS Power-Plant Coding Decoder:** Hierarchical breakdown of power-station tags (Unit / System / Equipment / Component).
  - **ISA-5.1 Tag Decoder:** Interactive P&ID instrument loop tag decoder (e.g. `PT-101`, `FIC-204`).

## Module 4: Electrical & Power (`electrical` / `MOD-05`)
- **Cable Sizing, Voltage Drop & Regional Cross-Ref (IEC 60364-5-52 / IEC 60228 / NEC):** Single-phase & three-phase voltage drop ($\Delta V$, $\Delta V\%$), copper/aluminum conductor selection, installation method derating, ambient temperature correction, ampacity tables, and **ISIRI 607 / ISIRI 3569 ↔ IEC 60227 / IEC 60502** cable cross-reference.
- **AC Power, Transformers & Motor Calculator:** $kW$, $kVA$, $kVAR$, Power Factor ($\cos\phi$), Capacitor Bank sizing for PF correction, Full Load Amps (FLA) reference (IEC 60034), and **IEC 60076** power transformer vector group decoder (`Dyn11`, `YNd11`, etc.).
- **Conduit Fill, Cable Glands & Earthing:** **NEC Chapter 9** conduit fill gauge (40%/31%/53%), **Cable Gland Sizing** (metric ISO / NPT OD range guide), and **IEC 60364-5-54** protective earthing conductor sizing reference.
- **Resistor Color Code Decoder (IEC 60062):** Interactive 4-band and 5-band visual SVG resistor with tolerance and E-series standard values.

## Module 5: Coatings, RAL & Corrosion (`coatings` / `MOD-06`)
- **DFT / WFT & Paint Consumption Calculator (ISO 2808):** Exact Wet Film Thickness ↔ Dry Film Thickness using Volume Solids (%), Thinner addition (%), Theoretical & Practical Spreading Rate ($m^2/L$) with loss factor, and total paint/hardener/thinner volume estimator by surface area.
- **Surface Preparation Cross-Reference (ISO 8501-1 / SSPC / NACE):** Sa 3, Sa 2.5, Sa 2, Sa 1, St 3, St 2 mapped directly to SSPC-SP5/10/6/7/3/2 and NACE No. 1–4.
- **ISO 12944 Corrosivity Guide & Preservation:** C1 to CX atmospheric & Im1–Im4 immersion categories with typical coating system dry film ranges, plus **IPS-M-TP / IPS-G-TP** specs and **equipment storage preservation classes**.
- **Complete 213 RAL Classic Interactive Catalog (RAL gGmbH):** Search by code (`RAL 5015`), English/German/Persian color family, live color swatch preview, sRGB Hex/RGB values, LRV estimate, and side-by-side color comparison.
- **Industrial Pipe Color Coding (ASME A13.1 & DIN 2403)** & **Galvanic Corrosion Matrix (ASTM G82)** with anode/cathode compatibility warning indicator.

## Module 6: Reference Wiki (`reference-wiki` / `MOD-07`)
- **Interactive SVG Visual Cheat-Sheets:** **GD&T (ASME Y14.5)** (14 geometric symbols with datum explanations), **Welding Symbols & Electrodes (AWS A5.1/D1.1 & ISO 2553)**, and **NDT Methods Comparison (VT, PT, MT, UT, RT, ET)**.
- **Interactive Standards Encyclopedia & Glossary:** Full searchable bilingual catalog of all **35 standards bodies and coding systems** from `@metra/standards-data/standards-guide` (integrated with `Ctrl+K` global search and `StandardBadge` modal help).

## Module 7: Process, Power-Plant & Factory Equipment (`plant-equipment` / `MOD-09`, Phase 5.5)
- **TEMA Heat Exchangers:** Interactive SVG 3-letter designation decoder (Front Head / Shell / Rear Head, e.g., `AES`, `BEM`), mechanical classes (`R`, `C`, `B`), and fouling resistance factors.
- **PSV Orifices (API 520 / API 526):** Standard effective orifice areas (`D` through `T`), inlet/outlet flange references, and sizing notes.
- **Centrifugal Pumps (API 610 / HI):** Affinity Laws solver (flow $Q$, head $H$, shaft power $P$ vs. speed/impeller trim) and NPSH margin reference (`ANSI/HI 9.6.1`).
- **Storage Tanks & Pressure Vessels:** Preliminary wall-thickness reference notes for **API 650** atmospheric tanks and **ASME BPVC Sec. VIII Div. 1** pressure vessels.
- **Rotating Machinery Vibration & Bearings:** **ISO 20816-1 / 20816-3** vibration severity zones (`A`–`D`, mm/s RMS) and **ISO 15** rolling bearing designation decoder (series, bore code, clearance, seal suffixes).
- **Steam & Rigging:** **IAPWS-IF97** saturated steam reference tables (saturation pressure/temp, enthalpy, specific volume) and **ASME B30.9** rigging/sling angle tension factor calculator.

## Module 8: Project Workbench (`workbench` / `MOD-08`, Phase 6)
- **Cross-Module Project Sheets:** Save any calculation snapshot from all **8 engineering modules (`MOD-01` through `MOD-07` + `MOD-09`)** into named offline projects stored in Dexie.
- **Personal Bookmarks & Pinned Tables** + offline JSON backup/import.
- **Bilingual PDF Engineering Calculation Sheet Export:** Clean client-side print/PDF engine producing formal engineering calculation reports with METRA header, project metadata, inputs, formulas, governing standard citations, and results (fully RTL/LTR compliant using embedded self-hosted fonts).
