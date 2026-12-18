# 04 — Verified Engineering Standards & Source Policy

## 4.1 Zero-Wikipedia Policy
Wikipedia, Wikimedia, unverified blogs, and anonymous forums are **strictly prohibited** as data or formula sources. Automated CI gate `guard:sources` scans the repository and fails the build if any forbidden reference appears or if any dataset omits `standardRef`.

## 4.2 Authoritative Standards Matrix by Discipline

| Discipline / Module | Authoritative Governing Standards & Primary References |
| :--- | :--- |
| **Units & Physical Constants** | BIPM SI Brochure (9th Ed.), NIST Special Publication 811, CODATA 2022 Recommended Values |
| **Materials & Metallurgy** | ASTM A240, A106, A312, A193, A194, A36, A516; ASTM E140 (Hardness Conversion); EN 10088, EN 10025; DIN/JIS Cross-Reference; ASM Handbooks; NACE MR0175 / ISO 15156 |
| **Mechanical & Piping** | ASME B36.10M & B36.19M (Pipe Dimensions & Weights); ASME B16.5 & B16.47 (Flanges & P-T Ratings); ISO 898-1 & ASME B1.1 (Fasteners & Torque); EN 10365 / DIN 1025 (IPE/HEB/UNP Profiles); ISO 286-1 & 286-2 (Fits & Tolerances); Crane Technical Paper No. 410 (Fluid Flow, Darcy-Weisbach, Cv/Kv) |
| **Instrumentation & Control** | IEC 60751 (Industrial Platinum RTDs — Callendar-Van Dusen); NIST ITS-90 & IEC 60584-1 (Thermocouple Polynomials Types K, J, T, E, R, S, B, N); ISA-5.1 (Instrumentation Symbols); IEC 60529 (IP Ratings); NEMA 250; IEC 60079 Series & ATEX 2014/34/EU (Hazardous Area Marking) |
| **Electrical & Power** | IEC 60364-5-52 & IEC 60228 (Cable Sizing, Conductor Resistance, Ampacity); NFPA 70 / NEC (Table 310.16 & Chapter 9 Conduit Fill); IEC 60034 (Rotating Electrical Machines / FLA); IEEE Std 141; IEC 60062 (Resistor Color Codes) |
| **Coatings, RAL & Corrosion** | ISO 2808 (DFT/WFT & Film Thickness); ISO 8501-1 / SSPC / NACE (Surface Preparation Sa/St grades); ISO 12944 (Corrosivity Categories C1–CX & Coating Systems); RAL gGmbH (Official 213 RAL Classic Colors); ASME A13.1 & DIN 2403 (Pipe Identification Colors); ASTM G82 (Galvanic Series) |
| **Workshop & Reference Wiki** | ASME Y14.5 (GD&T Geometric Dimensioning & Tolerancing); AWS D1.1 / A5.1 / A5.18 & ISO 2553 (Welding Symbols & Electrodes); ASNT / ISO 9712 (NDT Methods Overview) |

## 4.3 Mandatory `standardRef` Schema
```ts
export const StandardReferenceSchema = z.object({
  standard: z.string().min(2),
  edition: z.string().min(2),
  publisher: z.enum([
    "BIPM", "NIST", "CODATA", "ISO", "IEC", "ASME", "ASTM",
    "ASM", "DIN", "EN", "JIS", "IEEE", "NFPA", "ISA",
    "AWS", "NACE", "SSPC", "CRANE", "RAL", "NEMA", "ATEX", "ASNT"
  ]),
  clause: z.string().optional(),
  notes: z.string().optional(),
  verifiedByTest: z.literal(true),
});
```
