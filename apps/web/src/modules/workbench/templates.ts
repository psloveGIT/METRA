import type { CalculationSnapshotDraft, CreateProjectInput } from "@core/workbench";
import { type BilingualText, defineStandardRef, type Locale } from "@metra/engineering-core";

export interface IndustrialProjectTemplate {
  readonly id:
    | "pump-motor-skid"
    | "piping-valve-line"
    | "electrical-feeder-earthing"
    | "coating-preservation";
  readonly badge: string;
  readonly name: BilingualText;
  readonly summary: BilingualText;
  readonly project: CreateProjectInput;
  readonly sheets: ReadonlyArray<{
    readonly draft: CalculationSnapshotDraft;
    readonly userNote: BilingualText;
  }>;
}

const REF_API_610 = defineStandardRef({
  standard: "API 610",
  edition: "12th Ed. (2021)",
  publisher: "API",
  clause: "Centrifugal Pumps — Affinity, Shaft Power & NPSHa",
  verifiedByTest: true,
});

const REF_IEC_60034 = defineStandardRef({
  standard: "IEC 60034-1",
  edition: "2022",
  publisher: "IEC",
  clause: "Rotating Electrical Machines — Rating & Performance",
  verifiedByTest: true,
});

const REF_B3610 = defineStandardRef({
  standard: "ASME B36.10M",
  edition: "2022",
  publisher: "ASME",
  clause: "Table 2 — Welded and Seamless Wrought Steel Pipe",
  verifiedByTest: true,
});

const REF_API_598 = defineStandardRef({
  standard: "API 598",
  edition: "10th Ed. (2016)",
  publisher: "API",
  clause: "Table 4 & Table 5 — Valve Inspection & Testing",
  verifiedByTest: true,
});

const REF_ISO_286 = defineStandardRef({
  standard: "ISO 286-1 / ISO 286-2",
  edition: "2010",
  publisher: "ISO",
  clause: "Hole/Shaft Tolerance Classes & Limits",
  verifiedByTest: true,
});

const REF_IEC_CABLE = defineStandardRef({
  standard: "IEC 60364-5-52",
  edition: "2009",
  publisher: "IEC",
  clause: "Tables B.52.2–B.52.17 — Ampacity & Derating",
  verifiedByTest: true,
});

const REF_IEC_PE = defineStandardRef({
  standard: "IEC 60364-5-54",
  edition: "2011",
  publisher: "IEC",
  clause: "Clause 543.1 — Protective Earthing Conductor Sizing",
  verifiedByTest: true,
});

const REF_ISO_2808 = defineStandardRef({
  standard: "ISO 2808",
  edition: "2019",
  publisher: "ISO",
  clause: "DFT / WFT & Practical Spreading Rate",
  verifiedByTest: true,
});

const REF_ISO_8502 = defineStandardRef({
  standard: "ISO 8502-4",
  edition: "2017",
  publisher: "ISO",
  clause: "Dew Point & Steel Margin (ΔT ≥ 3.0 °C)",
  verifiedByTest: true,
});

const REF_ISO_12944 = defineStandardRef({
  standard: "ISO 12944-5",
  edition: "2018",
  publisher: "ISO",
  clause: "Protective Paint Systems — C4/C5 High Durability",
  verifiedByTest: true,
});

export const INDUSTRIAL_PROJECT_TEMPLATES: readonly IndustrialProjectTemplate[] = [
  {
    id: "pump-motor-skid",
    badge: "API 610",
    name: {
      fa: "اسکید پمپ و الکتروموتور",
      en: "Pump & Motor Skid",
    },
    summary: {
      fa: "محاسبات تشابه پمپ، توان شفت، NPSHa و جریان نامی الکتروموتور",
      en: "Pump affinity, shaft power, NPSHa & rated motor current package",
    },
    project: {
      code: "MTR-SKD-01",
      title: "Transfer Pump & Motor Skid (API 610 + IEC 60034)",
      client: "Process Utility Unit",
      discipline: "mechanical",
      engineer: "METRA Engineer",
      revision: "Rev. 0",
      docStatus: "IFA",
      notes: "Template calculation package for centrifugal pump skid and LV drive motor.",
    },
    sheets: [
      {
        draft: {
          moduleId: "plant-equipment",
          toolTitle: {
            fa: "پمپ سانتریفیوژ API 610 (تشابه و توان)",
            en: "API 610 Centrifugal Pump Sizing",
          },
          route: "/plant-equipment?tab=pumps&q=120&h=65&n=1480",
          standardRefs: [REF_API_610],
          inputs: [
            {
              label: { fa: "دبی طراحی (Q₁)", en: "Design Flow (Q₁)" },
              value: "120",
              unit: "m³/h",
              isCode: true,
            },
            {
              label: { fa: "هد کل (H₁)", en: "Total Head (H₁)" },
              value: "65",
              unit: "m",
              isCode: true,
            },
            {
              label: { fa: "راندمان پمپ", en: "Pump Efficiency" },
              value: "78",
              unit: "%",
              isCode: true,
            },
          ],
          outputs: [
            {
              label: { fa: "توان شفت (BHP)", en: "Shaft Power (BHP)" },
              value: "27.18",
              unit: "kW",
              highlight: true,
              isCode: true,
            },
            {
              label: { fa: "NPSHa", en: "NPSHa" },
              value: "11.82",
              unit: "m",
              isCode: true,
            },
          ],
          verdict: {
            status: "nominal",
            label: {
              fa: "حاشیه مکش ایمن (NPSHa > NPSHr)",
              en: "Safe Suction Margin (NPSHa > NPSHr)",
            },
          },
        },
        userNote: {
          fa: "بررسی حاشیه توان موتور حداقل ۱۰٪ مطابق API 610.",
          en: "Apply minimum 10% driver power margin per API 610.",
        },
      },
      {
        draft: {
          moduleId: "electrical",
          toolTitle: {
            fa: "جریان نامی موتور سه‌فاز (IEC 60034)",
            en: "3-Phase Motor Full-Load Current (IEC 60034)",
          },
          route: "/electrical?tab=power&kw=37&v=400&pf=0.86",
          standardRefs: [REF_IEC_60034],
          inputs: [
            {
              label: { fa: "توان نامی (P)", en: "Rated Power" },
              value: "37",
              unit: "kW",
              isCode: true,
            },
            {
              label: { fa: "ولتاژ خط (V)", en: "Line Voltage" },
              value: "400",
              unit: "V",
              isCode: true,
            },
            {
              label: { fa: "ضریب توان (cosφ)", en: "Power Factor" },
              value: "0.86",
              isCode: true,
            },
          ],
          outputs: [
            {
              label: { fa: "جریان خط (I_n)", en: "Line Current (I_n)" },
              value: "66.6",
              unit: "A",
              highlight: true,
              isCode: true,
            },
            {
              label: { fa: "توان ظاهری (S)", en: "Apparent Power (S)" },
              value: "46.1",
              unit: "kVA",
              isCode: true,
            },
          ],
        },
        userNote: {
          fa: "انتخاب موتور فریم 225S کلاس IE3 با راندمان 93.4٪.",
          en: "IEC IE3 frame 225S motor rated at 93.4% efficiency.",
        },
      },
    ],
  },
  {
    id: "piping-valve-line",
    badge: "ASME / API",
    name: {
      fa: "خط لوله و شیرآلات صنعتی",
      en: "Piping & Valve Line",
    },
    summary: {
      fa: "رده لوله ASME B36.10M، آزمون شیر API 598 و انطباق فلنج/محور ISO 286",
      en: "Pipe schedule mass, API 598 hydrostatic test & ISO 286 seat fit",
    },
    project: {
      code: "MTR-PIP-01",
      title: "Cooling Water Line & Valve Package (ASME B36.10M + API 598)",
      client: "Offsite Piping Unit",
      discipline: "piping",
      engineer: "METRA Engineer",
      revision: "Rev. 0",
      docStatus: "IFA",
      notes: "Template calculation package for carbon steel header sizing and valve hydrotest.",
    },
    sheets: [
      {
        draft: {
          moduleId: "mechanical",
          toolTitle: {
            fa: "مشخصات لوله NPS 6 SCH 40 (ASME B36.10M)",
            en: "Pipe Schedule — NPS 6 SCH 40 (ASME B36.10M)",
          },
          route: "/mechanical?tab=pipes&q=6",
          standardRefs: [REF_B3610],
          inputs: [
            {
              label: { fa: "سایز اسمی", en: "Nominal Size" },
              value: "NPS 6 / DN 150",
              isCode: true,
            },
            { label: { fa: "رده (Schedule)", en: "Schedule" }, value: "SCH 40", isCode: true },
          ],
          outputs: [
            { label: { fa: "قطر خارجی (OD)", en: "OD" }, value: "168.3", unit: "mm", isCode: true },
            {
              label: { fa: "ضخامت (WT)", en: "Wall Thickness" },
              value: "7.11",
              unit: "mm",
              highlight: true,
              isCode: true,
            },
            {
              label: { fa: "جرم واحد طول", en: "Linear Mass" },
              value: "28.26",
              unit: "kg/m",
              isCode: true,
            },
          ],
        },
        userNote: {
          fa: "لوله بدون درز ASTM A106 Gr. B با خوردگی مجاز 1.5 mm.",
          en: "Seamless ASTM A106 Gr. B header, 1.5 mm corrosion allowance.",
        },
      },
      {
        draft: {
          moduleId: "mechanical",
          toolTitle: {
            fa: "تست هیدرواستاتیک شیر (API 598)",
            en: "Valve Pressure Test Criteria (API 598)",
          },
          route: "/mechanical?tab=steam&sub=valves",
          standardRefs: [REF_API_598],
          inputs: [
            { label: { fa: "سایز شیر", en: "Valve Size" }, value: "DN 150 (NPS 6)", isCode: true },
            { label: { fa: "کلاس فشار", en: "Pressure Class" }, value: "Class 300", isCode: true },
          ],
          outputs: [
            {
              label: { fa: "تست بدنه (Shell)", en: "Shell Test" },
              value: "1.5 × CWP (≥ 60 s)",
              highlight: true,
              isCode: true,
            },
            {
              label: { fa: "تست بستن (Closure)", en: "Closure Test" },
              value: "1.1 × CWP (≥ 60 s)",
              isCode: true,
            },
          ],
          verdict: {
            status: "nominal",
            label: {
              fa: "نشتی صفر در سیت نرم (جدول ۵)",
              en: "Zero visible leak — resilient seat (Table 5)",
            },
          },
        },
        userNote: {
          fa: "بازرسی نهایی قبل از نصب در خط هدر.",
          en: "Pre-installation hydrotest witness check.",
        },
      },
      {
        draft: {
          moduleId: "mechanical",
          toolTitle: {
            fa: "انطباق تلرانسی Ø50 H7/g6 (ISO 286)",
            en: "Shaft/Bore Tolerance Fit Ø50 H7/g6 (ISO 286)",
          },
          route: "/mechanical?tab=iso286&d=50&hole=H7&shaft=g6",
          standardRefs: [REF_ISO_286],
          inputs: [
            { label: { fa: "قطر اسمی", en: "Nominal Ø" }, value: "50", unit: "mm", isCode: true },
            { label: { fa: "تلرانس", en: "Fit Class" }, value: "H7/g6", isCode: true },
          ],
          outputs: [
            {
              label: { fa: "لقی مجاز", en: "Clearance" },
              value: "+9 / +50",
              unit: "µm",
              highlight: true,
              isCode: true,
            },
          ],
        },
        userNote: {
          fa: "نشیمنگاه کوپلینگ محرک پمپ و گیربکس.",
          en: "Drive shaft coupling sliding fit.",
        },
      },
    ],
  },
  {
    id: "electrical-feeder-earthing",
    badge: "IEC 60364",
    name: {
      fa: "فیدر برق و هادی ارت حفاظتی",
      en: "Electrical Feeder & Earthing",
    },
    summary: {
      fa: "سایزینگ کابل قدرت، افت ولتاژ و حداقل سطح مقطع هادی PE آدیاباتیک",
      en: "Power cable sizing, ΔV% check & adiabatic PE earthing conductor",
    },
    project: {
      code: "MTR-ELC-01",
      title: "MCC Feeder Cable & Earthing (IEC 60364-5-52 / 5-54)",
      client: "Electrical Substation",
      discipline: "electrical",
      engineer: "METRA Engineer",
      revision: "Rev. 0",
      docStatus: "IFA",
      notes:
        "Template package for 3-phase XLPE armored feeder and protective conductor verification.",
    },
    sheets: [
      {
        draft: {
          moduleId: "electrical",
          toolTitle: {
            fa: "سایزینگ کابل تغذیه (IEC 60364-5-52)",
            en: "Power Cable Sizing (IEC 60364-5-52)",
          },
          route: "/electrical?tab=cables&sub=sizer",
          standardRefs: [REF_IEC_CABLE],
          inputs: [
            {
              label: { fa: "جریان بار (I_b)", en: "Load Current" },
              value: "55",
              unit: "A",
              isCode: true,
            },
            { label: { fa: "طول مسیر", en: "Route Length" }, value: "80", unit: "m", isCode: true },
            {
              label: { fa: "عایق / نصب", en: "Insulation / Method" },
              value: "Cu XLPE / Method C",
              isCode: true,
            },
          ],
          outputs: [
            {
              label: { fa: "مقطع پیشنهادی", en: "Recommended Size" },
              value: "16",
              unit: "mm²",
              highlight: true,
              isCode: true,
            },
            {
              label: { fa: "افت ولتاژ (ΔV%)", en: "Voltage Drop" },
              value: "2.4",
              unit: "%",
              isCode: true,
            },
          ],
          verdict: {
            status: "nominal",
            label: { fa: "افت ولتاژ کمتر از حد مجاز 3%", en: "Voltage drop within 3% limit" },
          },
        },
        userNote: {
          fa: "دمای محیط 40 °C با یک مدار مجزا در سینی.",
          en: "40 °C ambient rating verified for dedicated tray run.",
        },
      },
      {
        draft: {
          moduleId: "electrical",
          toolTitle: {
            fa: "سایزینگ هادی حفاظتی PE (IEC 60364-5-54)",
            en: "Protective Earthing (PE) Sizing (IEC 60364-5-54)",
          },
          route: "/electrical?tab=earthing",
          standardRefs: [REF_IEC_PE],
          inputs: [
            { label: { fa: "مقطع فاز", en: "Phase Size" }, value: "16", unit: "mm²", isCode: true },
            {
              label: { fa: "جریان اتصال کوتاه", en: "Fault Current" },
              value: "10",
              unit: "kA",
              isCode: true,
            },
            {
              label: { fa: "زمان قطع", en: "Clearing Time" },
              value: "0.4",
              unit: "s",
              isCode: true,
            },
          ],
          outputs: [
            {
              label: { fa: "مقطع استاندارد PE", en: "Standard PE Size" },
              value: "50",
              unit: "mm²",
              highlight: true,
              isCode: true,
            },
          ],
        },
        userNote: {
          fa: "مقدار حاکم از معادله آدیاباتیک با ضریب k = 143 (مس XLPE).",
          en: "Adiabatic limit governs using k = 143 (Cu XLPE).",
        },
      },
    ],
  },
  {
    id: "coating-preservation",
    badge: "ISO 12944",
    name: {
      fa: "پوشش‌دهی صنعتی و کنترل شبنم",
      en: "Industrial Coating & Preservation",
    },
    summary: {
      fa: "محاسبه DFT/WFT، نقطه شبنم ISO 8502-4 و انتخاب سیستم پوشش ISO 12944",
      en: "DFT/WFT consumption, ISO 8502-4 dew point & ISO 12944 system spec",
    },
    project: {
      code: "MTR-COT-01",
      title: "Protective Coating & Dew Point QA (ISO 2808 / 8502-4 / 12944)",
      client: "Tank Farm Preservation",
      discipline: "coatings",
      engineer: "METRA Engineer",
      revision: "Rev. 0",
      docStatus: "IFA",
      notes: "Template package for external steel tank coating QC and environmental logging.",
    },
    sheets: [
      {
        draft: {
          moduleId: "coatings",
          toolTitle: {
            fa: "ضخامت فیلم و مصرف رنگ (ISO 2808)",
            en: "DFT / WFT & Paint Consumption (ISO 2808)",
          },
          route: "/coatings?tab=dft",
          standardRefs: [REF_ISO_2808],
          inputs: [
            { label: { fa: "DFT هدف", en: "Target DFT" }, value: "100", unit: "µm", isCode: true },
            {
              label: { fa: "جامدات حجمی (VS)", en: "Volume Solids" },
              value: "60",
              unit: "%",
              isCode: true,
            },
            {
              label: { fa: "مساحت سطح", en: "Surface Area" },
              value: "420",
              unit: "m²",
              isCode: true,
            },
          ],
          outputs: [
            {
              label: { fa: "WFT موردنیاز", en: "Required WFT" },
              value: "167",
              unit: "µm",
              highlight: true,
              isCode: true,
            },
            {
              label: { fa: "حجم رنگ خالص", en: "Base Paint Volume" },
              value: "100",
              unit: "L",
              isCode: true,
            },
          ],
        },
        userNote: {
          fa: "ضریب اتلاف پاشش ایرلس 30٪ در نظر گرفته شده است.",
          en: "Includes 30% airless spray loss factor.",
        },
      },
      {
        draft: {
          moduleId: "coatings",
          toolTitle: {
            fa: "کنترل نقطه شبنم کارگاهی (ISO 8502-4)",
            en: "Dew Point & Steel Margin QA (ISO 8502-4)",
          },
          route: "/coatings?tab=dft",
          standardRefs: [REF_ISO_8502, REF_ISO_12944],
          inputs: [
            {
              label: { fa: "دمای هوا / RH", en: "Air Temp / RH" },
              value: "25 °C / 60%",
              isCode: true,
            },
            {
              label: { fa: "دمای فولاد", en: "Steel Temp" },
              value: "22",
              unit: "°C",
              isCode: true,
            },
          ],
          outputs: [
            {
              label: { fa: "نقطه شبنم (T_dew)", en: "Dew Point" },
              value: "16.7",
              unit: "°C",
              isCode: true,
            },
            {
              label: { fa: "حاشیه ایمنی (ΔT)", en: "Safety Margin" },
              value: "5.3",
              unit: "°C",
              highlight: true,
              isCode: true,
            },
          ],
          verdict: {
            status: "nominal",
            label: {
              fa: "مجاز برای رنگ‌آمیزی (ΔT ≥ 3.0 °C و RH ≤ 85%)",
              en: "Safe to coat (ΔT ≥ 3.0 °C & RH ≤ 85%)",
            },
          },
        },
        userNote: {
          fa: "سیستم رنگ پیشنهادی RAL 7035 / RAL 9010 مطابق ISO 12944.",
          en: "Recommended topcoat RAL 7035 / RAL 9010 per ISO 12944.",
        },
      },
    ],
  },
];

export function instantiateTemplate(
  template: IndustrialProjectTemplate,
  existingCodes: ReadonlySet<string>,
  locale: Locale,
): {
  readonly project: CreateProjectInput;
  readonly sheets: ReadonlyArray<{
    readonly draft: CalculationSnapshotDraft;
    readonly userNote: string;
  }>;
} {
  let code = template.project.code;
  let seq = 2;
  while (existingCodes.has(code)) {
    code = `${template.project.code.replace(/-\d+$/, "")}-${String(seq).padStart(2, "0")}`;
    seq++;
  }
  return {
    project: {
      ...template.project,
      code,
      title: locale === "fa" ? template.name.fa : template.project.title,
    },
    sheets: template.sheets.map((s) => ({
      draft: s.draft,
      userNote: locale === "fa" ? s.userNote.fa : s.userNote.en,
    })),
  };
}
