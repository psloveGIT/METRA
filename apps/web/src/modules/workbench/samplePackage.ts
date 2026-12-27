import type { CalculationSnapshotDraft, CreateProjectInput } from "@core/workbench";
import { defineStandardRef, type Locale } from "@metra/engineering-core";

const REF_BIPM = defineStandardRef({
  standard: "NIST SP 811 / BIPM SI",
  edition: "2008 / 9th Ed.",
  publisher: "NIST",
  clause: "Appendix B — Pressure Conversions",
  verifiedByTest: true,
});

const REF_ISO286 = defineStandardRef({
  standard: "ISO 286-1 / ISO 286-2",
  edition: "2010",
  publisher: "ISO",
  clause: "Tolerance Grades IT5–IT11 & Hole/Shaft Deviations",
  verifiedByTest: true,
});

const REF_RTD = defineStandardRef({
  standard: "IEC 60751",
  edition: "2022 (Ed. 3.0)",
  publisher: "IEC",
  clause: "Callendar–Van Dusen PT100 Reference",
  verifiedByTest: true,
});

const REF_TEMA = defineStandardRef({
  standard: "TEMA Standards",
  edition: "10th Ed. (2019)",
  publisher: "TEMA",
  clause: "Section 1 & RGP-T-2.4",
  verifiedByTest: true,
});

export function getSampleProjectInput(locale: Locale): CreateProjectInput {
  if (locale === "fa") {
    return {
      code: "MTR-DEMO-01",
      title: "پکیج آب تغذیه و خنک‌کن واحد ۲",
      client: "نیروگاه سیکل ترکیبی",
      discipline: "multi-discipline",
      engineer: "مهندس ارشد METRA",
      revision: "Rev. 0",
      notes: "بسته نمونه محاسبات چندرشته‌ای شامل MOD-01، MOD-03، MOD-04 و MOD-09.",
    };
  }
  return SAMPLE_PROJECT_INPUT;
}

export function getSampleCalculations(locale: Locale): readonly {
  readonly draft: CalculationSnapshotDraft;
  readonly userNote: string;
}[] {
  if (locale !== "fa") {
    return SAMPLE_CALCULATIONS;
  }
  const faNotes = [
    "کنترل متقابل گیج فشار هدر با دیتاشیت اینچی.",
    "انطباق لغزشی نشیمنگاه بیرینگ برای هم‌محوری کوپلینگ پمپ.",
    "صحت‌سنجی کارت ورودی آنالوگ DCS در نقطه جوش آب.",
    "مقاومت رسوب‌گذاری آب برج خنک‌کن R_f = 0.000176 m²·K/W.",
  ];
  return SAMPLE_CALCULATIONS.map((item, idx) => ({
    draft: item.draft,
    userNote: faNotes[idx] ?? item.userNote,
  }));
}

export const SAMPLE_PROJECT_INPUT: CreateProjectInput = {
  code: "MTR-DEMO-01",
  title: "Unit 2 Feedwater & Cooling Water Package",
  client: "Combined Cycle Power Plant",
  discipline: "multi-discipline",
  engineer: "METRA Lead Engineer",
  revision: "Rev. 0",
  notes:
    "Illustrative multi-discipline calculation package across MOD-01, MOD-03, MOD-04 & MOD-09.",
};

export const SAMPLE_CALCULATIONS: readonly {
  readonly draft: CalculationSnapshotDraft;
  readonly userNote: string;
}[] = [
  {
    draft: {
      moduleId: "converter",
      toolTitle: { fa: "تبدیل فشار خط تغذیه بویلر", en: "Feedwater Pressure Conversion" },
      route: "/converter?q=pressure&from=bar&to=psi&v=25",
      standardRefs: [REF_BIPM],
      inputs: [{ label: { fa: "فشار ورودی", en: "Input Pressure" }, value: "25", unit: "bar" }],
      outputs: [
        {
          label: { fa: "فشار معادل", en: "Equivalent Pressure" },
          value: "362.594",
          unit: "psi",
          highlight: true,
        },
        { label: { fa: "فشار به kPa", en: "Equivalent kPa" }, value: "2500", unit: "kPa" },
      ],
    },
    userNote: "Header gauge cross-check against imperial datasheet.",
  },
  {
    draft: {
      moduleId: "mechanical",
      toolTitle: { fa: "انطباق نشیمنگاه بیرینگ Ø50 H7/g6", en: "ISO 286 Fit — Ø50 H7/g6" },
      route: "/mechanical?tab=iso286&d=50&hole=H7&shaft=g6",
      standardRefs: [REF_ISO286],
      inputs: [
        { label: { fa: "قطر اسمی", en: "Nominal Ø" }, value: "50", unit: "mm" },
        { label: { fa: "سوراخ / شفت", en: "Hole / Shaft" }, value: "H7/g6" },
      ],
      outputs: [
        { label: { fa: "سوراخ H7 (ES/EI)", en: "Hole H7 (ES/EI)" }, value: "+25 / 0", unit: "µm" },
        { label: { fa: "شفت g6 (es/ei)", en: "Shaft g6 (es/ei)" }, value: "-9 / -25", unit: "µm" },
        {
          label: { fa: "لقی (Min/Max)", en: "Clearance (Min/Max)" },
          value: "+9 / +50",
          unit: "µm",
          highlight: true,
        },
      ],
      verdict: {
        status: "nominal",
        label: { fa: "انطباق آزاد (Clearance Fit)", en: "Clearance Fit" },
      },
    },
    userNote: "Bearing housing sliding fit for pump coupling alignment.",
  },
  {
    draft: {
      moduleId: "instrumentation",
      toolTitle: { fa: "کالیبراسیون سنسور PT100", en: "PT100 RTD Calibration Point" },
      route: "/instrumentation?tab=rtd&type=PT100&mode=t2r&val=100",
      standardRefs: [REF_RTD],
      inputs: [
        { label: { fa: "سنسور", en: "Sensor" }, value: "PT100" },
        { label: { fa: "دما", en: "Temperature" }, value: "100", unit: "°C" },
      ],
      outputs: [
        {
          label: { fa: "مقاومت", en: "Resistance" },
          value: "138.506",
          unit: "Ω",
          highlight: true,
        },
        { label: { fa: "حساسیت (dR/dT)", en: "Sensitivity" }, value: "0.379", unit: "Ω/°C" },
      ],
    },
    userNote: "Verify DCS analog input card at boiling-water check point.",
  },
  {
    draft: {
      moduleId: "plant-equipment",
      toolTitle: { fa: "مبدل حرارتی خنک‌کن روغن TEMA AES", en: "Lube Oil Cooler — TEMA AES LMTD" },
      route: "/plant-equipment?tab=tema&code=AES",
      standardRefs: [REF_TEMA],
      inputs: [
        { label: { fa: "کد TEMA", en: "TEMA Code" }, value: "AES" },
        {
          label: { fa: "گرم (ورودی → خروجی)", en: "Hot (In → Out)" },
          value: "150 → 90",
          unit: "°C",
        },
        {
          label: { fa: "سرد (ورودی → خروجی)", en: "Cold (In → Out)" },
          value: "30 → 70",
          unit: "°C",
        },
        { label: { fa: "ضریب F_t", en: "Factor F_t" }, value: "0.90" },
      ],
      outputs: [
        { label: { fa: "LMTD", en: "LMTD" }, value: "69.52", unit: "°C" },
        {
          label: { fa: "LMTD تصحیح‌شده", en: "Corrected LMTD" },
          value: "62.57",
          unit: "°C",
          highlight: true,
        },
      ],
      verdict: {
        status: "nominal",
        label: { fa: "چیدمان استاندارد بدون همپوشانی دما", en: "Nominal counter-flow design" },
      },
    },
    userNote: "Cooling tower water R_f = 0.000176 m²·K/W.",
  },
];
