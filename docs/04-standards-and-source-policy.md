# 04 — Verified Engineering Standards & Source Policy

## 4.1 Zero-Wikipedia Policy
Wikipedia, Wikimedia, unverified blogs, and anonymous forums are **strictly prohibited** as data or formula sources. Automated CI gate `guard:sources` scans the repository and fails the build if any forbidden reference appears or if any dataset omits `standardRef`.

## 4.2 Authoritative Standards Matrix by Discipline

| Discipline / Module | Authoritative Governing Standards & Primary References |
| :--- | :--- |
| **Units & Physical Constants** | BIPM SI Brochure (9th Ed.), NIST Special Publication 811, CODATA 2022 Recommended Values |
| **Materials & Metallurgy (`MOD-02`)** | ASTM A240, A106, A312, A335, A213, A193, A194, A36, A516; API 5L (Line Pipe); ASTM E140 (Hardness Conversion); EN 10088, EN 10025; DIN / JIS / BS / GOST Cross-Reference; ISIRI 3132; ASM Handbooks; NACE MR0175 / ISO 15156 |
| **Mechanical & Piping (`MOD-03`)** | ASME B36.10M & B36.19M (Pipe Dimensions & Weights); ASME B16.5 & B16.47 (Flanges & P-T Ratings); ASME B16.9 (Buttweld Fittings), B16.20 / B16.21 (Gaskets); MSS SP-44 & SP-97 (Pipeline Flanges & Branch Olets); API 598, 600, 602, 608, 609 (Industrial Valves & Testing); BWG / SWG Wire & Tube Gauges; ISO 898-1 & ASME B1.1 (Fasteners & Torque); EN 10365 / DIN 1025 (IPE/HEB/UNP Profiles); ISO 286-1 & 286-2 (Fits & Tolerances); Crane Technical Paper No. 410 (Fluid Flow, Darcy-Weisbach, Cv/Kv) |
| **Instrumentation & Control (`MOD-04`)** | IEC 60751 (Industrial Platinum RTDs — Callendar-Van Dusen); NIST ITS-90 & IEC 60584-1 (Thermocouple Polynomials Types K, J, T, E, R, S, B, N); ISA-5.1 (Instrumentation Symbols & Tag Decoder); VGB-B 105 / KKS (Power-Plant Identification System); IEC 61508 / IEC 61511 (SIL Functional Safety); IEC 60529 (Full IP Ratings up to IP69K); IEC 62262 (IK Impact Protection IK00–IK10); NEMA 250 ↔ IP Matrix; IEC 60079 Series & ATEX 2014/34/EU (Hazardous Area Marking) |
| **Electrical & Power (`MOD-05`)** | IEC 60364-5-52 & IEC 60228 (Cable Sizing, Conductor Resistance, Ampacity); ISIRI 607 / ISIRI 3569 ↔ IEC 60227 / IEC 60502 Cross-Reference; IEC 60364-5-54 (Earthing & Protective Conductors); IEC 60076 (Power Transformer Vector Groups); Cable Gland Sizing (IEC 62444 / ISO metric & NPT); NFPA 70 / NEC (Table 310.16 & Chapter 9 Conduit Fill); IEC 60034 (Rotating Electrical Machines / FLA); IEEE Std 141 & Std 80; IEC 60062 (Resistor Color Codes) |
| **Coatings, RAL & Corrosion (`MOD-06`)** | ISO 2808 (DFT/WFT & Film Thickness); ISO 8501-1 / SSPC / NACE (Surface Preparation Sa/St grades); ISO 12944 (Corrosivity Categories C1–CX & Coating Systems); IPS-M-TP / IPS-G-TP & Equipment Storage Preservation Classes; RAL gGmbH (Official 213 RAL Classic Colors); ASME A13.1 & DIN 2403 (Pipe Identification Colors); ASTM G82 (Galvanic Series) |
| **Workshop & Reference Wiki (`MOD-07`)** | ASME Y14.5 (GD&T Geometric Dimensioning & Tolerancing); AWS D1.1 / A5.1 / A5.18 & ISO 2553 (Welding Symbols & Electrodes); ASNT / ISO 9712 (NDT Methods Overview); ISO/IEC Directives Part 2 (Standards Encyclopedia & Glossary across 35 bodies/code systems) |
| **Process, Power-Plant & Factory Equipment (`MOD-09`)** | TEMA Standards (Shell-and-Tube Exchangers, 3-Letter Decoder & Fouling Factors); API 520 / API 526 (PSV Orifices D–T); API 610 & Hydraulic Institute (ANSI/HI 9.6.1 / 14.6 Pumps & Affinity Laws); API 650 (Storage Tanks) & ASME BPVC Section VIII Div. 1 (Pressure Vessels); ISO 20816-1 / 20816-3 (Vibration Severity Zones A–D); ISO 15 (Rolling Bearing Designation Decoder); IAPWS-IF97 (Saturated Steam Properties); ASME B30.9 (Rigging & Sling Angle Factors) |

## 4.3 Mandatory `standardRef` & `PlannedStandardRef` Schemas
```ts
export const APPROVED_PUBLISHERS = [
  "BIPM", "NIST", "CODATA", "ISO", "IEC", "ASME", "ASTM",
  "ASM", "DIN", "EN", "JIS", "IEEE", "NFPA", "ISA",
  "AWS", "NACE", "SSPC", "CRANE", "RAL gGmbH", "NEMA", "EU", "ASNT",
  "API", "TEMA", "ISIRI", "IPS", "MSS", "BS", "GOST",
  "VGB", "IAPWS", "ASHRAE", "HI",
] as const;

export const StandardReferenceSchema = z.object({
  standard: z.string().trim().min(2),
  edition: z.string().trim().min(2),
  publisher: ApprovedPublisherSchema,
  clause: z.string().trim().min(1).optional(),
  notes: z.string().trim().min(1).optional(),
  verifiedByTest: z.literal(true),
});

export const PlannedStandardReferenceSchema = z.object({
  standard: z.string().trim().min(2),
  edition: z.string().trim().min(2),
  publisher: ApprovedPublisherSchema,
  clause: z.string().trim().min(1).optional(),
  notes: z.string().trim().min(1).optional(),
  status: z.literal("planned"),
  verifiedByTest: z.literal(false),
});
```

## 4.4 Built-in Standards Encyclopedia (`standards-guide`) & `StandardBadge` Help
- Subpath-isolated dataset `@metra/standards-data/standards-guide` (`packages/standards-data/src/datasets/standards-guide.ts`) holds **35 bilingual plain-language guides** covering all 25 core industrial/power-plant organizations & coding systems (ASTM, ASME, API, TEMA, DIN, EN, ISO, IEC, ISIRI/INSO, IPS, MSS-SP, NEMA, ATEX/IECEx, IP/IEC 60529, IK/IEC 62262, IEEE, NFPA/NEC, AWS, NACE/AMPP, SSPC, RAL gGmbH, BS, GOST, VGB/KKS, IAPWS) plus the remaining approved publishers (BIPM, NIST, CODATA, ISA, JIS, ASM, ASNT, Crane TP-410, ASHRAE, HI).
- `findStandardGuide()` matches specialized `standardPatterns` (such as `IEC 60529`, `IEC 62262`, `IEC 60079`, `ATEX`, `KKS`/`VGB`) before falling back to `publisherMatch`.
- `StandardBadge` lazily imports `@metra/standards-data/standards-guide` only when a user opens the citation modal, rendering a collapsible **"About this Standard / راهنمای این استاندارد"** help panel with full name, region, plain-language explanation, code-reading rules, and real industrial/power-plant examples.
