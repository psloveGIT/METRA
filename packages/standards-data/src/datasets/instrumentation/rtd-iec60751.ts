import { defineStandardRef } from "@metra/engineering-core";
import type { RtdClassSpec, RtdReferenceRow } from "@metra/engineering-core/instrumentation";

export const STANDARD_REF = defineStandardRef({
  standard: "IEC 60751",
  edition: "2022 (Ed. 3.0)",
  publisher: "IEC",
  clause: "Section 5.1, Table 1 & Annex A (PT100 / PT500 / PT1000)",
  notes:
    "Official Callendar–Van Dusen coefficients (alpha = 0.00385 K⁻¹), tolerance classes AA/A/B/C, and reference resistance points from -200 °C to +850 °C.",
  verifiedByTest: true,
});

export const RTD_CONSTANTS = {
  alpha: "0.00385",
  A: "3.9083e-3",
  B: "-5.775e-7",
  C: "-4.183e-12",
} as const;

export const RTD_CLASSES: readonly RtdClassSpec[] = [
  {
    classId: "AA",
    label: "Class AA (1/3 DIN)",
    baseC: "0.10",
    slopePerC: "0.0017",
    wireWoundRange: { en: "-50 to +250 °C", fa: "-50 تا +250 °C" },
    thinFilmRange: { en: "0 to +150 °C", fa: "0 تا +150 °C" },
    wireWoundMinC: "-50",
    wireWoundMaxC: "250",
    thinFilmMinC: "0",
    thinFilmMaxC: "150",
  },
  {
    classId: "A",
    label: "Class A",
    baseC: "0.15",
    slopePerC: "0.002",
    wireWoundRange: { en: "-100 to +450 °C", fa: "-100 تا +450 °C" },
    thinFilmRange: { en: "-30 to +300 °C", fa: "-30 تا +300 °C" },
    wireWoundMinC: "-100",
    wireWoundMaxC: "450",
    thinFilmMinC: "-30",
    thinFilmMaxC: "300",
  },
  {
    classId: "B",
    label: "Class B",
    baseC: "0.30",
    slopePerC: "0.005",
    wireWoundRange: { en: "-196 to +600 °C", fa: "-196 تا +600 °C" },
    thinFilmRange: { en: "-50 to +500 °C", fa: "-50 تا +500 °C" },
    wireWoundMinC: "-196",
    wireWoundMaxC: "600",
    thinFilmMinC: "-50",
    thinFilmMaxC: "500",
  },
  {
    classId: "C",
    label: "Class C",
    baseC: "0.60",
    slopePerC: "0.010",
    wireWoundRange: { en: "-196 to +600 °C", fa: "-196 تا +600 °C" },
    thinFilmRange: { en: "-50 to +600 °C", fa: "-50 تا +600 °C" },
    wireWoundMinC: "-196",
    wireWoundMaxC: "600",
    thinFilmMinC: "-50",
    thinFilmMaxC: "600",
  },
];

export const RTD_REFERENCE_ROWS: readonly RtdReferenceRow[] = [
  { tempC: "-200", pt100Ohm: "18.520", pt500Ohm: "92.600", pt1000Ohm: "185.200" },
  { tempC: "-150", pt100Ohm: "39.723", pt500Ohm: "198.615", pt1000Ohm: "397.230" },
  { tempC: "-100", pt100Ohm: "60.256", pt500Ohm: "301.280", pt1000Ohm: "602.560" },
  { tempC: "-50", pt100Ohm: "80.306", pt500Ohm: "401.530", pt1000Ohm: "803.060" },
  { tempC: "-20", pt100Ohm: "92.160", pt500Ohm: "460.800", pt1000Ohm: "921.600" },
  { tempC: "0", pt100Ohm: "100.000", pt500Ohm: "500.000", pt1000Ohm: "1000.000" },
  { tempC: "20", pt100Ohm: "107.794", pt500Ohm: "538.970", pt1000Ohm: "1077.940" },
  { tempC: "25", pt100Ohm: "109.735", pt500Ohm: "548.675", pt1000Ohm: "1097.350" },
  { tempC: "50", pt100Ohm: "119.397", pt500Ohm: "596.985", pt1000Ohm: "1193.970" },
  { tempC: "75", pt100Ohm: "128.987", pt500Ohm: "644.935", pt1000Ohm: "1289.870" },
  { tempC: "100", pt100Ohm: "138.506", pt500Ohm: "692.530", pt1000Ohm: "1385.060" },
  { tempC: "150", pt100Ohm: "157.325", pt500Ohm: "786.625", pt1000Ohm: "1573.250" },
  { tempC: "200", pt100Ohm: "175.856", pt500Ohm: "879.280", pt1000Ohm: "1758.560" },
  { tempC: "250", pt100Ohm: "194.098", pt500Ohm: "970.490", pt1000Ohm: "1940.980" },
  { tempC: "300", pt100Ohm: "212.052", pt500Ohm: "1060.260", pt1000Ohm: "2120.520" },
  { tempC: "400", pt100Ohm: "247.092", pt500Ohm: "1235.460", pt1000Ohm: "2470.920" },
  { tempC: "500", pt100Ohm: "280.978", pt500Ohm: "1404.890", pt1000Ohm: "2809.780" },
  { tempC: "600", pt100Ohm: "313.708", pt500Ohm: "1568.540", pt1000Ohm: "3137.080" },
  { tempC: "700", pt100Ohm: "345.284", pt500Ohm: "1726.420", pt1000Ohm: "3452.840" },
  { tempC: "800", pt100Ohm: "375.704", pt500Ohm: "1878.520", pt1000Ohm: "3757.040" },
  { tempC: "850", pt100Ohm: "390.481", pt500Ohm: "1952.405", pt1000Ohm: "3904.810" },
];
