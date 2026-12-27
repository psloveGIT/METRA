import { defineStandardRef } from "@metra/engineering-core";
import type {
  ImperialStud,
  MetricFastener,
  PropertyClassSpec,
  StudMaterialSpec,
} from "@metra/engineering-core/mechanical";

export const STANDARD_REF = defineStandardRef({
  standard: "ISO 261 / ISO 898-1 / ISO 4014 / ASME B1.1",
  edition: "1998 / 2013 / 2022 / 2019",
  publisher: "ISO",
  clause: "Coarse Thread Stress Areas & Mechanical Property Classes",
  notes:
    "Metric coarse threads M6–M48 (ISO 261 / ISO 4014 hex across-flats), ISO 898-1 property classes (4.8, 8.8 with > M16 step-up, 10.9, 12.9), and ASME B1.1 UNC / 8-UN stud bolts with ASTM A193 B7 / B8M proof stress data.",
  verifiedByTest: true,
});

export const METRIC_FASTENERS_REF = defineStandardRef({
  standard: "ISO 261 / ISO 4014",
  edition: "1998 / 2022",
  publisher: "ISO",
  clause: "Metric Coarse Thread Stress Areas (M6–M48) & Hex Across-Flats",
  clauseFa: "سطح مقطع تنش رزوه‌های متریک درشت (M6–M48) و آچارخور شش‌گوش",
  notes:
    "General-purpose ISO metric coarse screw thread pitch, tensile stress area (As), and ISO 4014 hexagon head width across flats (s).",
  notesFa:
    "گام، سطح مقطع تنش کششی (As) رزوه‌های متریک درشت M6–M48 و ابعاد آچارخور سر شش‌گوش مطابق ISO 4014.",
  verifiedByTest: true,
});

export const IMPERIAL_STUDS_REF = defineStandardRef({
  standard: "ASME B1.1",
  edition: "2019",
  publisher: "ASME",
  clause: "Unified Inch Screw Threads (UNC & 8-UN Stud Bolts)",
  clauseFa: "رزوه‌های اینچی یکپارچه (استادبولت‌های UNC و 8-UN)",
  notes:
    'Unified inch thread series used on ASME B16.5 flanges: UNC for 1/2"–1" and 8-UN constant-pitch series for > 1" through 2" studs.',
  notesFa:
    "سری‌های رزوه اینچی مورد استفاده در فلنج‌های ASME B16.5: رزوه UNC برای سایزهای 1/2 تا 1 اینچ و سری 8-UN برای سایزهای بالای 1 تا 2 اینچ.",
  verifiedByTest: true,
});

export const METRIC_FASTENERS: readonly MetricFastener[] = [
  { size: "M6", diameterMm: "6", pitchMm: "1.0", stressAreaMm2: "20.1", acrossFlatsMm: "10" },
  { size: "M8", diameterMm: "8", pitchMm: "1.25", stressAreaMm2: "36.6", acrossFlatsMm: "13" },
  { size: "M10", diameterMm: "10", pitchMm: "1.5", stressAreaMm2: "58.0", acrossFlatsMm: "16" },
  { size: "M12", diameterMm: "12", pitchMm: "1.75", stressAreaMm2: "84.3", acrossFlatsMm: "18" },
  { size: "M16", diameterMm: "16", pitchMm: "2.0", stressAreaMm2: "157", acrossFlatsMm: "24" },
  { size: "M20", diameterMm: "20", pitchMm: "2.5", stressAreaMm2: "245", acrossFlatsMm: "30" },
  { size: "M22", diameterMm: "22", pitchMm: "2.5", stressAreaMm2: "303", acrossFlatsMm: "34" },
  { size: "M24", diameterMm: "24", pitchMm: "3.0", stressAreaMm2: "353", acrossFlatsMm: "36" },
  { size: "M27", diameterMm: "27", pitchMm: "3.0", stressAreaMm2: "459", acrossFlatsMm: "41" },
  { size: "M30", diameterMm: "30", pitchMm: "3.5", stressAreaMm2: "561", acrossFlatsMm: "46" },
  { size: "M36", diameterMm: "36", pitchMm: "4.0", stressAreaMm2: "817", acrossFlatsMm: "55" },
  { size: "M42", diameterMm: "42", pitchMm: "4.5", stressAreaMm2: "1120", acrossFlatsMm: "65" },
  { size: "M48", diameterMm: "48", pitchMm: "5.0", stressAreaMm2: "1470", acrossFlatsMm: "75" },
];

export const ISO_PROPERTY_CLASSES: readonly PropertyClassSpec[] = [
  {
    propertyClass: "4.8",
    proofStressMpa: "310",
    yieldStrengthMpa: "340",
    tensileStrengthMpa: "420",
    note: {
      en: "Low-carbon general utility fastening (non-structural)",
      fa: "فولاد کم‌کربن برای کاربردهای عمومی غیرسازه‌ای",
    },
  },
  {
    propertyClass: "8.8",
    proofStressMpa: "580",
    yieldStrengthMpa: "640",
    tensileStrengthMpa: "800",
    proofStressOver16Mpa: "600",
    yieldOver16Mpa: "660",
    utsOver16Mpa: "830",
    note: {
      en: "Medium-carbon Q&T (≤ M16: Sp = 580, ReL = 640, Rm = 800 MPa; > M16: Sp = 600, Rp0.2 = 660, Rm = 830 MPa)",
      fa: "کربن متوسط کوئنچ و تمپر (تا M16: Sp = 580 MPa؛ بالای M16: Sp = 600 MPa، Rp0.2 = 660، Rm = 830 MPa)",
    },
  },
  {
    propertyClass: "10.9",
    proofStressMpa: "830",
    yieldStrengthMpa: "940",
    tensileStrengthMpa: "1040",
    note: {
      en: "Alloy steel high-strength structural / flange bolting",
      fa: "فولاد آلیاژی پرمقاومت برای اتصالات سازه‌ای و فلنجی",
    },
  },
  {
    propertyClass: "12.9",
    proofStressMpa: "970",
    yieldStrengthMpa: "1100",
    tensileStrengthMpa: "1220",
    note: {
      en: "Ultra-high-strength alloy steel; avoid in sour/H₂S or hydrogen-embrittlement service",
      fa: "فولاد آلیاژی فوق‌پرمقاومت؛ در سرویس ترش/H₂S و تردی هیدروژنی استفاده نشود",
    },
  },
];

/** ASME B1.1 UNC (≤ 1") and 8-UN (> 1") stud bolts used on ASME B16.5 flanges. */
export const IMPERIAL_STUDS: readonly ImperialStud[] = [
  {
    sizeIn: '1/2"',
    threadSeries: "UNC",
    diameterMm: "12.70",
    diameterIn: "0.500",
    tpi: 13,
    stressAreaMm2: "91.6",
    stressAreaIn2: "0.142",
  },
  {
    sizeIn: '5/8"',
    threadSeries: "UNC",
    diameterMm: "15.88",
    diameterIn: "0.625",
    tpi: 11,
    stressAreaMm2: "145.8",
    stressAreaIn2: "0.226",
  },
  {
    sizeIn: '3/4"',
    threadSeries: "UNC",
    diameterMm: "19.05",
    diameterIn: "0.750",
    tpi: 10,
    stressAreaMm2: "215.5",
    stressAreaIn2: "0.334",
  },
  {
    sizeIn: '7/8"',
    threadSeries: "UNC",
    diameterMm: "22.23",
    diameterIn: "0.875",
    tpi: 9,
    stressAreaMm2: "298.1",
    stressAreaIn2: "0.462",
  },
  {
    sizeIn: '1"',
    threadSeries: "UNC",
    diameterMm: "25.40",
    diameterIn: "1.000",
    tpi: 8,
    stressAreaMm2: "391.0",
    stressAreaIn2: "0.606",
  },
  {
    sizeIn: '1-1/8"',
    threadSeries: "8-UN",
    diameterMm: "28.58",
    diameterIn: "1.125",
    tpi: 8,
    stressAreaMm2: "509.7",
    stressAreaIn2: "0.790",
  },
  {
    sizeIn: '1-1/4"',
    threadSeries: "8-UN",
    diameterMm: "31.75",
    diameterIn: "1.250",
    tpi: 8,
    stressAreaMm2: "645.2",
    stressAreaIn2: "1.000",
  },
  {
    sizeIn: '1-3/8"',
    threadSeries: "8-UN",
    diameterMm: "34.93",
    diameterIn: "1.375",
    tpi: 8,
    stressAreaMm2: "795.5",
    stressAreaIn2: "1.233",
  },
  {
    sizeIn: '1-1/2"',
    threadSeries: "8-UN",
    diameterMm: "38.10",
    diameterIn: "1.500",
    tpi: 8,
    stressAreaMm2: "962.6",
    stressAreaIn2: "1.492",
  },
  {
    sizeIn: '1-5/8"',
    threadSeries: "8-UN",
    diameterMm: "41.28",
    diameterIn: "1.625",
    tpi: 8,
    stressAreaMm2: "1148.4",
    stressAreaIn2: "1.780",
  },
  {
    sizeIn: '1-3/4"',
    threadSeries: "8-UN",
    diameterMm: "44.45",
    diameterIn: "1.750",
    tpi: 8,
    stressAreaMm2: "1341.9",
    stressAreaIn2: "2.080",
  },
  {
    sizeIn: '1-7/8"',
    threadSeries: "8-UN",
    diameterMm: "47.63",
    diameterIn: "1.875",
    tpi: 8,
    stressAreaMm2: "1554.8",
    stressAreaIn2: "2.410",
  },
  {
    sizeIn: '2"',
    threadSeries: "8-UN",
    diameterMm: "50.80",
    diameterIn: "2.000",
    tpi: 8,
    stressAreaMm2: "1787.1",
    stressAreaIn2: "2.770",
  },
];

export const STUD_MATERIAL_SPECS: readonly StudMaterialSpec[] = [
  {
    grade: "ASTM A193 Gr. B7",
    proofStressMpa: "720",
    yieldStrengthMpa: "720",
    tensileStrengthMpa: "860",
    diameterNote: {
      en: "Values shown apply to ≤ 2-1/2 in (64 mm). Yield/UTS step down to 655/795 MPa (> 2-1/2 to 4 in) and 515/690 MPa (> 4 to 7 in).",
      fa: "مقادیر درج‌شده برای قطر ≤ 2-1/2 in (64 mm) است. برای قطر 2-1/2 تا 4 in به 655/795 MPa و برای 4 تا 7 in به 515/690 MPa کاهش می‌یابد.",
    },
  },
  {
    grade: "ASTM A193 Gr. B8M (Class 1)",
    proofStressMpa: "205",
    yieldStrengthMpa: "205",
    tensileStrengthMpa: "515",
    diameterNote: {
      en: "Solution-annealed AISI 316 stainless steel (all diameters); Class 2 strain-hardened has higher strength (e.g. 655 MPa yield ≤ 3/4 in).",
      fa: "فولاد زنگ‌نزن 316 محلول‌سازی‌شده (تمامی قطرها)؛ کلاس 2 سخت‌کاری‌شده دارای استحکام بالاتری است (مثلاً 655 MPa تا 3/4 in).",
    },
  },
];
