import {
  type AnyStandardReference,
  ApprovedPublisherSchema,
  BilingualTextSchema,
  defineStandardRef,
  StandardReferenceSchema,
} from "@metra/engineering-core";
import { z } from "zod";
import { defineDataset } from "../registry.js";

export const STANDARD_REF = defineStandardRef({
  standard: "ISO/IEC Directives, Part 2",
  edition: "9th Ed. (2021)",
  publisher: "ISO",
  clause: "Principles and rules for the structure and drafting of documents",
  notes:
    "Authoritative international rules for standards nomenclature, designations, and drafting conventions.",
  verifiedByTest: true,
});

export const StandardGuideExampleSchema = z.object({
  code: z.string().trim().min(2),
  meaning: BilingualTextSchema,
});

export type StandardGuideExample = z.infer<typeof StandardGuideExampleSchema>;

export const StandardGuideEntrySchema = z
  .object({
    id: z.string().trim().min(2),
    acronym: z.string().trim().min(2),
    publisherMatch: z.array(ApprovedPublisherSchema),
    standardPatterns: z.array(z.string().trim().min(1)).optional(),
    fullName: BilingualTextSchema,
    region: BilingualTextSchema,
    summary: BilingualTextSchema,
    howToRead: BilingualTextSchema,
    examples: z.array(StandardGuideExampleSchema).min(2),
    disciplines: z.array(z.string().trim().min(2)).min(1),
    standardRef: StandardReferenceSchema,
  })
  .refine(
    (entry) =>
      entry.publisherMatch.length > 0 ||
      (entry.standardPatterns !== undefined && entry.standardPatterns.length > 0),
    {
      message: "Each guide entry must define publisherMatch or standardPatterns",
    },
  );

export type StandardGuideEntry = z.infer<typeof StandardGuideEntrySchema>;

export const standardsGuideDataset = defineDataset({
  id: "standards-guide",
  title: {
    fa: "دانشنامه و راهنمای استانداردهای مهندسی",
    en: "Engineering Standards Encyclopedia & Guide",
  },
  description: {
    fa: "معرفی ساده و کاربردی ۳۷ نهاد و سامانه کدگذاری معتبر مهندسی، صنعتی و نیروگاهی به زبان فارسی و انگلیسی",
    en: "Plain-language bilingual guide to 37 authoritative engineering, industrial, and power-plant standards bodies and code systems.",
  },
  moduleId: "reference-wiki",
  standardRef: STANDARD_REF,
  schemaVersion: "1.0.0",
  itemSchema: StandardGuideEntrySchema,
  records: [
    {
      id: "astm",
      acronym: "ASTM",
      publisherMatch: ["ASTM"],
      fullName: {
        fa: "انجمن آمریکایی آزمون و مواد",
        en: "ASTM International (American Society for Testing and Materials)",
      },
      region: { fa: "ایالات متحده / بین‌المللی", en: "United States / International" },
      summary: {
        fa: "مرجع اصلی مشخصات فنی مواد، آلیاژها، لوله‌ها، ورق‌ها، پلیمرها و روش‌های آزمون آزمایشگاهی. وقتی می‌خواهید بدانید ترکیب شیمیایی یا استحکام یک فولاد چقدر است، سراغ استاندارد ASTM می‌روید.",
        en: "Primary authority for material specifications (steels, alloys, pipes, plates, polymers) and laboratory test methods. When you need exact chemistry, strength, or testing rules for a material, check ASTM.",
      },
      howToRead: {
        fa: "کد با یک حرف گروه شروع می‌شود: A برای فلزات آهنی (فولاد و چدن)، B برای غیرآهنی (آلومینیوم، مس، نیکل)، D برای پلیمرها و سوخت‌ها، و E برای روش‌های آزمون مثل سختی‌سنجی. سپس شماره استاندارد و گرید می‌آید.",
        en: "Codes start with a category letter: A for ferrous metals (steel/iron), B for non-ferrous metals (aluminum, copper, nickel), D for polymers/fuels, and E for test methods such as hardness conversion, followed by a serial number and grade.",
      },
      examples: [
        {
          code: "ASTM A106 Gr. B",
          meaning: {
            fa: "لوله فولادی کربنی بدون‌درز برای سرویس دمای بالا در نیروگاه‌ها و پالایشگاه‌ها",
            en: "Seamless carbon steel pipe for high-temperature service in power plants and refineries",
          },
        },
        {
          code: "ASTM A312 TP316L",
          meaning: {
            fa: "لوله استنلس استیل آستنیتی کم‌کربن مقاوم به خوردگی",
            en: "Low-carbon austenitic stainless steel pipe for corrosive service",
          },
        },
        {
          code: "ASTM E140",
          meaning: {
            fa: "جداول رسمی تبدیل مقیاس‌های سختی (HRC / HRB / HBW / HV) در فلزات",
            en: "Standard hardness conversion tables among HRC, HRB, HBW, and HV scales",
          },
        },
      ],
      disciplines: ["materials", "mechanical"],
      standardRef: STANDARD_REF,
    },
    {
      id: "asme",
      acronym: "ASME",
      publisherMatch: ["ASME"],
      fullName: {
        fa: "انجمن مهندسان مکانیک آمریکا",
        en: "American Society of Mechanical Engineers",
      },
      region: { fa: "ایالات متحده / بین‌المللی", en: "United States / International" },
      summary: {
        fa: "مرجع طراحی مکانیکی، ابعاد لوله و فلنج، شیرآلات، مخازن تحت فشار، بویلرها و تجهیزات باربرداری. تفاوت اصلی با ASTM این است که ASTM جنس ماده را تعریف می‌کند، اما ASME ابعاد، ضخامت و طراحی قطعه را تعیین می‌کند.",
        en: "Governing body for mechanical design, pipe and flange dimensions, pressure vessels, boilers, and rigging safety. Put simply: ASTM defines the material itself, while ASME defines the dimensions, ratings, and safe design rules.",
      },
      howToRead: {
        fa: "ساختار کد معمولاً شامل B (کدهای لوله‌کشی، فلنج و باربرداری)، Y (نقشه‌کشی و تلرانس هندسی)، یا BPVC Section (کد دیگ بخار و مخازن تحت فشار) است که پس از آن شماره سری می‌آید.",
        en: "Prefixes identify the domain: B covers piping, flanges, fittings, and rigging; Y covers engineering drawings and GD&T; BPVC Section denotes Boiler and Pressure Vessel Code divisions.",
      },
      examples: [
        {
          code: "ASME B36.10M",
          meaning: {
            fa: "ابعاد اسمی، قطر خارجی و ضخامت دیواره لوله‌های فولادی کربنی و آلیاژی",
            en: "Standard dimensions and wall schedules for wrought carbon and alloy steel pipe",
          },
        },
        {
          code: "ASME B16.5",
          meaning: {
            fa: "ابعاد و رتبه‌بندی فشار-دمای فلنج‌های لوله‌کشی از NPS 1/2 تا 24 در کلاس ۱۵۰ تا ۲۵۰۰",
            en: "Pipe flange dimensions and pressure-temperature ratings from NPS 1/2 to 24 (Class 150–2500)",
          },
        },
        {
          code: "ASME BPVC Sec. VIII",
          meaning: {
            fa: "قوانین طراحی و ساخت مخازن تحت فشار در صنایع نفت، گاز و نیروگاه",
            en: "Design and construction rules for industrial pressure vessels",
          },
        },
      ],
      disciplines: ["mechanical", "plant-equipment", "reference-wiki"],
      standardRef: STANDARD_REF,
    },
    {
      id: "api",
      acronym: "API",
      publisherMatch: ["API"],
      fullName: {
        fa: "مؤسسه نفت آمریکا",
        en: "American Petroleum Institute",
      },
      region: { fa: "ایالات متحده / بین‌المللی", en: "United States / International" },
      summary: {
        fa: "استاندارد تخصصی تجهیزات نفت، گاز، پتروشیمی و نیروگاه‌ها شامل پمپ‌های گریز از مرکز، شیرهای اطمینان، شیرآلات صنعتی، مخازن ذخیره و لوله‌های خطوط انتقال.",
        en: "Specialized engineering standards for oil, gas, petrochemical, and power-plant assets including centrifugal pumps, pressure-relief valves, industrial valves, storage tanks, and line pipe.",
      },
      howToRead: {
        fa: "گروه‌های شماره‌گذاری هر خانواده تجهیز را تفکیک می‌کنند: سری 5 (مانند API 5L) برای لوله‌های خطوط انتقال و لوله‌های چاه، سری 500 (مانند API 510/520/526) برای بازرسی و شیرهای اطمینان (PSV)، و سری 600 (مانند API 600، 610 و 650) برای شیرآلات پالایشگاهی، پمپ‌های گریز از مرکز و مخازن ذخیره اتمسفریک.",
        en: "Number blocks group equipment families: 5L for line pipe, 520/526 for pressure-relief valves (PSV), 598–609 for valves, 610 for centrifugal pumps, and 650 for welded atmospheric storage tanks.",
      },
      examples: [
        {
          code: "API 610",
          meaning: {
            fa: "پمپ‌های گریز از مرکز سنگین برای سرویس‌های فرآیندی پالایشگاهی و نیروگاهی",
            en: "Heavy-duty centrifugal pumps for petroleum, petrochemical, and natural gas industries",
          },
        },
        {
          code: "API 520 / API 526",
          meaning: {
            fa: "سایزینگ و ابعاد اریفیس‌های استاندارد شیر اطمینان و تخلیه فشار (PSV)",
            en: "Sizing, selection, and standard orifice dimensions for flanged steel pressure-relief valves",
          },
        },
        {
          code: "API 650",
          meaning: {
            fa: "طراحی مخازن ذخیره جوشی فولادی در فشار نزدیک اتمسفر",
            en: "Design and construction of welded steel tanks for oil storage at near-atmospheric pressure",
          },
        },
      ],
      disciplines: ["materials", "mechanical", "plant-equipment"],
      standardRef: STANDARD_REF,
    },
    {
      id: "tema",
      acronym: "TEMA",
      publisherMatch: ["TEMA"],
      fullName: {
        fa: "انجمن سازندگان مبدل‌های حرارتی لوله‌ای",
        en: "Tubular Exchanger Manufacturers Association",
      },
      region: { fa: "ایالات متحده / بین‌المللی", en: "United States / International" },
      summary: {
        fa: "استاندارد جهانی نام‌گذاری، کلاس ساخت و ضرایب رسوب (Fouling) مبدل‌های حرارتی پوسته-لوله (Shell & Tube) که در پالایشگاه‌ها، پتروشیمی‌ها و نیروگاه‌ها کاربرد گسترده دارند.",
        en: "Global standard governing nomenclature, mechanical construction classes, and fouling resistance factors for shell-and-tube heat exchangers in refineries, plants, and power stations.",
      },
      howToRead: {
        fa: "نوع مبدل با سه حرف انگلیسی خوانده می‌شود: حرف اول نوع کلگی جلو (Front Head)، حرف دوم نوع پوسته (Shell) و حرف سوم نوع کلگی عقب (Rear Head). کلاس R برای سرویس سنگین پالایشگاهی، C برای عمومی و B برای شیمیایی است.",
        en: "Designations use three letters: Front Head + Shell + Rear Head (e.g., AES, BEM). Mechanical classes are R (severe refinery duty), C (commercial/general), and B (chemical process service).",
      },
      examples: [
        {
          code: "TEMA AES",
          meaning: {
            fa: "مبدل پوسته-لوله با کلگی جلوی قابل بازشدن، پوسته تک‌پاس و سر شناور برای تمیزکاری آسان",
            en: "Channel with removable cover, one-pass shell, and floating head with backing device",
          },
        },
        {
          code: "TEMA BEM",
          meaning: {
            fa: "مبدل اقتصادی با لوله ثابت (Fixed Tubesheet) و کلگی درپوش‌دار (Bonnet)",
            en: "Economical fixed-tubesheet exchanger with bonnet-type front and rear heads",
          },
        },
      ],
      disciplines: ["plant-equipment"],
      standardRef: STANDARD_REF,
    },
    {
      id: "din",
      acronym: "DIN",
      publisherMatch: ["DIN"],
      fullName: {
        fa: "مؤسسه استاندارد آلمان",
        en: "Deutsches Institut für Normung",
      },
      region: { fa: "آلمان / اروپا", en: "Germany / Europe" },
      summary: {
        fa: "استاندارد ملی آلمان که در کارخانه‌های اروپایی، ماشین‌سازی، پروفیل‌های فولادی، پیچ و مهره و کد رنگ لوله‌کشی هنوز بسیار پرکاربرد است. بسیاری از استانداردهای DIN امروزه با استانداردهای EN و ISO ادغام شده‌اند.",
        en: "German national standards widely encountered on European machinery, structural steel sections, fasteners, and pipe color codes. Many legacy DIN standards now align with EN or ISO equivalents.",
      },
      howToRead: {
        fa: "پیشوند DIN نشان‌دهنده شماره استاندارد ملی آلمان است؛ ترکیب DIN EN یعنی استاندارد اروپایی پذیرفته‌شده در آلمان و DIN EN ISO یعنی استاندارد بین‌المللی هماهنگ‌شده.",
        en: "Standalone DIN marks a German standard; DIN EN denotes an adopted European standard, and DIN EN ISO indicates an internationally harmonized ISO document adopted in Germany.",
      },
      examples: [
        {
          code: "DIN 1025",
          meaning: {
            fa: "ابعاد و خواص سطح مقطع تیرآهن‌های استاندارد IPE، IPB و HEB",
            en: "Dimensions and section properties for rolled European I-beam profiles",
          },
        },
        {
          code: "DIN 2403",
          meaning: {
            fa: "کد رنگ استاندارد شناسایی سیال داخل لوله‌ها در کارخانه‌ها و تأسیسات",
            en: "Color identification system for pipelines according to the conveyed fluid",
          },
        },
      ],
      disciplines: ["materials", "mechanical", "coatings"],
      standardRef: STANDARD_REF,
    },
    {
      id: "en",
      acronym: "EN",
      publisherMatch: ["EN"],
      fullName: {
        fa: "استانداردهای اروپایی (کمیته CEN / CENELEC)",
        en: "European Standards (Norme Européenne)",
      },
      region: { fa: "اتحادیه اروپا", en: "European Union" },
      summary: {
        fa: "مجموعه استانداردهای مشترک اروپا برای هماهنگ‌سازی ایمنی، کیفیت و مشخصات فولادها، پروفیل‌های ساختمانی، تجهیزات فشاری و برق در تمام کشورهای اروپایی.",
        en: "Harmonized European standards ensuring uniform technical, quality, and safety requirements for steels, structural sections, pressure equipment, and electrical systems across Europe.",
      },
      howToRead: {
        fa: "پس از EN شماره استاندارد می‌آید؛ در فولادها نام عددی (مثل 1.4404 برای استیل 316L) یا نام حرفی (مثل X2CrNiMo17-12-2) کنار استاندارد EN 10088 نوشته می‌شود.",
        en: "EN is followed by a document number. For steels under EN 10088, grades appear as symbolic names (X2CrNiMo17-12-2) or Werkstoff numbers (1.4404 for 316L stainless).",
      },
      examples: [
        {
          code: "EN 10088",
          meaning: {
            fa: "مشخصات فنی فولادهای زنگ‌نزن اروپایی و معادل‌سازی گریدهای AISI/ASTM",
            en: "Technical delivery conditions for European stainless steels",
          },
        },
        {
          code: "EN 10365",
          meaning: {
            fa: "ابعاد و تلرانس پروفیل‌های فولادی نوردگرم مانند IPE، HEA و HEB",
            en: "Dimensions and masses per meter for hot-rolled structural steel channels and I/H beams",
          },
        },
      ],
      disciplines: ["materials", "mechanical"],
      standardRef: STANDARD_REF,
    },
    {
      id: "iso",
      acronym: "ISO",
      publisherMatch: ["ISO"],
      fullName: {
        fa: "سازمان بین‌المللی استانداردسازی",
        en: "International Organization for Standardization",
      },
      region: { fa: "بین‌المللی", en: "International" },
      summary: {
        fa: "بزرگ‌ترین مرجع استانداردهای غیرالکتریکی در جهان؛ از تلرانس‌های ماشین‌کاری و کلاس پیچ‌ها گرفته تا ارتعاشات ماشین‌های دوار، رنگ و پوشش، بلبرینگ‌ها و مدیریت کیفیت.",
        en: "World's largest developer of voluntary international standards covering mechanical fits and tolerances, fasteners, rotating machinery vibration, protective coatings, bearings, and technical documentation.",
      },
      howToRead: {
        fa: "شماره اصلی موضوع را نشان می‌دهد و عدد پس از خط تیره بخش (Part) استاندارد است؛ سال ویرایش نیز با دونقطه اضافه می‌شود (مثلاً ISO 286-1:2010).",
        en: "Format is ISO <number>-<part>:<year>. The main number identifies the topic, the hyphenated number selects the part, and the colon-year marks the edition.",
      },
      examples: [
        {
          code: "ISO 286-1",
          meaning: {
            fa: "سیستم استاندارد انطباقات و تلرانس‌های شفت و سوراخ در ماشین‌کاری (مثل H7/g6)",
            en: "System of limits, tolerances, and fits for shafts and holes (e.g. H7/g6)",
          },
        },
        {
          code: "ISO 20816",
          meaning: {
            fa: "ارزیابی شدت ارتعاشات مکانیکی پمپ‌ها، توربین‌ها و الکتروموتورهای صنعتی",
            en: "Measurement and evaluation of mechanical vibration severity on industrial machines",
          },
        },
        {
          code: "ISO 12944",
          meaning: {
            fa: "دسته‌بندی خورندگی محیطی (C1 تا CX) و انتخاب سیستم‌های رنگ و پوشش حفاظتی",
            en: "Corrosion protection of steel structures by protective paint systems (C1–CX categories)",
          },
        },
      ],
      disciplines: ["mechanical", "coatings", "plant-equipment", "reference-wiki", "workbench"],
      standardRef: STANDARD_REF,
    },
    {
      id: "iec",
      acronym: "IEC",
      publisherMatch: ["IEC"],
      fullName: {
        fa: "کمیسیون بین‌المللی الکتروتکنیک",
        en: "International Electrotechnical Commission",
      },
      region: { fa: "بین‌المللی", en: "International" },
      summary: {
        fa: "همتای الکتریکی سازمان ISO که تمام استانداردهای جهانی برق، کابل‌ها، ترانسفورماتورها، موتورها، سنسورهای دمای RTD و ترموکوپل، ایمنی تابلو و تجهیزات ضدانفجار را منتشر می‌کند.",
        en: "Electrical counterpart to ISO publishing global standards for wiring, cables, transformers, motors, RTD and thermocouple sensors, enclosure protection, and explosive-atmosphere equipment.",
      },
      howToRead: {
        fa: "بیشتر استانداردهای مدرن IEC در سری ۶۰۰۰۰ شماره‌گذاری می‌شوند و ممکن است با خط تیره به بخش‌های فرعی تقسیم شوند (مثل IEC 60364-5-52 برای انتخاب و نصب کابل).",
        en: "Most modern documents sit in the 60000 series with hyphenated part and subpart numbers (for instance, IEC 60364-5-52 covers cable selection and current-carrying capacity).",
      },
      examples: [
        {
          code: "IEC 60751",
          meaning: {
            fa: "منحنی استاندارد مقاومت-دما و کلاس دقت سنسورهای دمای پلاتینی (PT100 و PT1000)",
            en: "Resistance-temperature equations and tolerance classes for industrial platinum RTDs",
          },
        },
        {
          code: "IEC 60364-5-52",
          meaning: {
            fa: "سایزینگ کابل، ظرفیت جریان مجاز، ضرایب تصحیح دما و افت ولتاژ",
            en: "Selection and erection of electrical equipment — wiring systems and ampacity tables",
          },
        },
        {
          code: "IEC 60076",
          meaning: {
            fa: "استاندارد ترانسفورماتورهای قدرت، کلاس عایقی و گروه برداری (Dyn11)",
            en: "Power transformers specifications, temperature limits, and vector group designations",
          },
        },
      ],
      disciplines: ["instrumentation", "electrical"],
      standardRef: STANDARD_REF,
    },
    {
      id: "isiri",
      acronym: "ISIRI / INSO",
      publisherMatch: ["ISIRI"],
      fullName: {
        fa: "سازمان ملی استاندارد ایران",
        en: "Iranian National Standards Organization (formerly ISIRI)",
      },
      region: { fa: "ایران", en: "Iran" },
      summary: {
        fa: "مرجع رسمی استانداردهای ملی ایران که در پروژه‌های عمرانی، نیروگاهی، کارخانه‌ای و بازرسی‌های داخلی کاربرد دارد. بسیاری از این استانداردها هم‌راستا با ISO، IEC یا DIN تدوین می‌شوند.",
        en: "Official national standards body of Iran widely mandated in domestic factories, utilities, power plants, and inspection tenders. Many documents harmonize directly with ISO, IEC, or DIN.",
      },
      howToRead: {
        fa: "کد با عنوان ISIRI (یا INSO در ویرایش‌های جدید) و یک شماره چهار یا پنج‌رقمی نمایش داده می‌شود و در کنار آن می‌توان شماره معادل بین‌المللی (مثل IEC 60227) را بررسی کرد.",
        en: "Written as ISIRI (or newer INSO) followed by a serial number; cross-reference tables map common electrical and steel numbers directly to IEC or EN/DIN standards.",
      },
      examples: [
        {
          code: "ISIRI 607",
          meaning: {
            fa: "کابل‌های با عایق PVC تا ولتاژ نامی 450/750 V (هم‌راستا با IEC 60227)",
            en: "PVC-insulated cables up to 450/750 V (aligned with IEC 60227)",
          },
        },
        {
          code: "ISIRI 3569",
          meaning: {
            fa: "کابل‌های قدرت با عایق اکسترودشده ولتاژ 1 kV تا 30 kV (هم‌راستا با IEC 60502)",
            en: "Power cables with extruded insulation for 1 kV to 30 kV (aligned with IEC 60502)",
          },
        },
        {
          code: "ISIRI 3132",
          meaning: {
            fa: "میلگردهای فولادی گرم‌نوردیده برای مسلح کردن بتن در پروژه‌های صنعتی",
            en: "Hot-rolled steel bars for concrete reinforcement in industrial construction",
          },
        },
      ],
      disciplines: ["materials", "electrical"],
      standardRef: STANDARD_REF,
    },
    {
      id: "ips",
      acronym: "IPS",
      publisherMatch: ["IPS"],
      fullName: {
        fa: "استانداردهای صنعت نفت ایران",
        en: "Iranian Petroleum Standards",
      },
      region: { fa: "ایران (نفت، گاز و پتروشیمی)", en: "Iran (Oil, Gas & Petrochemical)" },
      summary: {
        fa: "مجموعه مشخصات مهندسی وزارت نفت ایران برای طراحی، خرید متریال، رنگ و پوشش، نگهداری انبار (Preservation) و بازرسی در پالایشگاه‌ها و مجتمع‌های پتروشیمی.",
        en: "Iranian Ministry of Petroleum engineering specifications governing design, procurement, protective coatings, equipment preservation, and inspection across refineries and petrochemical complexes.",
      },
      howToRead: {
        fa: "کد شامل سه بخش است: IPS، حرف نوع سند (E مهندسی، M متریال، C اجرا، G عمومی) و کد تخصصی مثل TP (رنگ و پوشش) یا PI (پایپینگ).",
        en: "Format is IPS-<Type>-<Discipline>-<Number>, where Type is E (Engineering), M (Material), C (Construction), or G (General), and codes like TP denote coating/painting or PI denotes piping.",
      },
      examples: [
        {
          code: "IPS-M-TP-100",
          meaning: {
            fa: "مشخصات مواد اولیه و سیستم‌های پوشش و رنگ صنعتی در تأسیسات نفت و گاز",
            en: "Material specification for industrial paints and protective coating systems",
          },
        },
        {
          code: "IPS-G-TP-335",
          meaning: {
            fa: "دستورالعمل عمومی انتخاب رنگ، آماده‌سازی سطح و بازرسی پوشش‌های حفاظتی",
            en: "General requirements for coating selection, surface preparation, and inspection",
          },
        },
        {
          code: "IPS-G-GN-200",
          meaning: {
            fa: "استاندارد عمومی بسته‌بندی، حفظ و نگهداری (انبارداری)، علامت‌گذاری و حمل تجهیزات",
            en: "General standard for packaging, preservation, marking and shipping of plant equipment",
          },
        },
      ],
      disciplines: ["coatings", "mechanical"],
      standardRef: STANDARD_REF,
    },
    {
      id: "mss",
      acronym: "MSS-SP",
      publisherMatch: ["MSS"],
      fullName: {
        fa: "انجمن استانداردسازی سازندگان شیرآلات و اتصالات",
        en: "Manufacturers Standardization Society (Standard Practices)",
      },
      region: { fa: "ایالات متحده / بین‌المللی", en: "United States / International" },
      summary: {
        fa: "مرجع تکمیل‌کننده ASME برای شیرآلات، فلنج‌های قطر بزرگ، اتصالات انشعاب تقویتی (Olets) مانند Weldolet و Sockolet و ساپورت‌های لوله‌کشی.",
        en: "Complementary authority to ASME defining standard practices for large-diameter steel flanges, reinforced branch outlet fittings (olets), industrial valves, and pipe hangers/supports.",
      },
      howToRead: {
        fa: "هر سند با پیشوند MSS SP (Standard Practice) و یک شماره دو یا سه‌رقمی مشخص می‌شود.",
        en: "Documents use the prefix MSS SP (Standard Practice) followed by a two- or three-digit identifier and revision year.",
      },
      examples: [
        {
          code: "MSS SP-44",
          meaning: {
            fa: "فلنج‌های فولادی خطوط انتقال فشار بالا (به‌ویژه در سایزهای بالای ۲۴ اینچ)",
            en: "Steel pipeline flanges for high-pressure transmission lines including large diameters",
          },
        },
        {
          code: "MSS SP-97",
          meaning: {
            fa: "اتصالات انشعاب تقویتی فورج‌شده مانند Weldolet، Sockolet و Threadolet",
            en: "Integrally reinforced forged branch outlet fittings (Weldolet, Sockolet, Threadolet)",
          },
        },
      ],
      disciplines: ["mechanical"],
      standardRef: STANDARD_REF,
    },
    {
      id: "nema",
      acronym: "NEMA",
      publisherMatch: ["NEMA"],
      fullName: {
        fa: "انجمن ملی سازندگان تجهیزات الکتریکی آمریکا",
        en: "National Electrical Manufacturers Association",
      },
      region: { fa: "آمریکای شمالی", en: "North America" },
      summary: {
        fa: "مرجع درجه‌بندی محفظه‌ها و تابلوهای برق (Enclosure Ratings) در برابر گردوغبار، آب، خوردگی و انفجار، که در کنار سیستم بین‌المللی IP و ATEX در کاتالوگ‌های صنعتی دیده می‌شود.",
        en: "North American standard body defining electrical enclosure protection grades against dust, water, corrosion, ice, and hazardous atmospheres alongside IEC IP ratings.",
      },
      howToRead: {
        fa: "شماره تیپ نشان‌دهنده کاربرد محیطی است (مثلاً 1 برای فضای داخلی، 4 برای فضای باز ضدآب و پسوند X برای مقاومت به خوردگی) و باید آن را به شکل تقریبی با جدول NEMA ↔ IP مقایسه کرد.",
        en: "Type numbers indicate environmental protection: Type 1 (indoor dry), Type 4 (weatherproof/hose-directed water), suffix X (corrosion-resistant), and Types 7/9 (hazardous locations).",
      },
      examples: [
        {
          code: "NEMA 4X",
          meaning: {
            fa: "تابلوی فضای باز ضدگردوغبار و ضدپاشش آب با مقاومت بالا در برابر خوردگی (نزدیک به IP66)",
            en: "Indoor/outdoor watertight, dust-tight, and corrosion-resistant enclosure (roughly IP66)",
          },
        },
        {
          code: "NEMA 7",
          meaning: {
            fa: "محفظه ضدانفجار برای نواحی خطرناک گازی Class I, Division 1 در استاندارد آمریکا",
            en: "Explosion-proof enclosure rated for Class I, Division 1 hazardous gas locations",
          },
        },
      ],
      disciplines: ["instrumentation", "electrical"],
      standardRef: STANDARD_REF,
    },
    {
      id: "atex-iecex",
      acronym: "ATEX / IECEx",
      publisherMatch: ["EU"],
      standardPatterns: ["ATEX", "2014/34/EU", "IEC 60079", "IECEx"],
      fullName: {
        fa: "تجهیزات مناطق خطرناک و جوّ قابل انفجار",
        en: "ATEX Directive 2014/34/EU & IECEx (IEC 60079 Series)",
      },
      region: { fa: "اتحادیه اروپا / بین‌المللی", en: "European Union / International" },
      summary: {
        fa: "قوانین ایمنی و علامت‌گذاری روی تجهیزات برقی و ابزار دقیق که در محیط‌های دارای گاز یا گردوغبار قابل انفجار (پالایشگاه، پتروشیمی، سیلو و ایستگاه گاز) نصب می‌شوند.",
        en: "Safety frameworks and marking systems certifying electrical and instrumentation equipment for safe operation in explosive gas or combustible dust atmospheres.",
      },
      howToRead: {
        fa: "یک برچسب مثل Ex db IIC T4 Gb به‌ترتیب شامل: روش حفاظت (db ضدانفجار)، گروه گاز (IIC هیدروژن/استیلن)، کلاس دما (T4 حداکثر 135 °C) و سطح حفاظت تجهیز (Gb برای Zone 1) است.",
        en: "Read left to right: protection method (db flameproof, ia intrinsic safety), gas/dust group (IIA/IIB/IIC or IIIA–IIIC), temperature class (T1–T6 max surface temp), and EPL (Ga/Gb/Gc or Da/Db/Dc).",
      },
      examples: [
        {
          code: "Ex db IIC T4 Gb",
          meaning: {
            fa: "تجهیز ضدانفجار مناسب Zone 1، گروه گازی IIC و حداکثر دمای سطحی 135 °C",
            en: "Flameproof equipment for Zone 1, Gas Group IIC (incl. H₂), max surface temp 135 °C",
          },
        },
        {
          code: "Ex ia IIC T6 Ga",
          meaning: {
            fa: "تجهیز ایمنی ذاتی بسیار ایمن مناسب Zone 0 و حداکثر دمای سطحی 85 °C",
            en: "Intrinsically safe equipment for continuous hazard Zone 0, max surface temp 85 °C",
          },
        },
      ],
      disciplines: ["instrumentation", "electrical"],
      standardRef: STANDARD_REF,
    },
    {
      id: "ip-iec-60529",
      acronym: "IP (IEC 60529)",
      publisherMatch: [],
      standardPatterns: ["IEC 60529", "IP Rating"],
      fullName: {
        fa: "درجه حفاظت در برابر نفوذ گردوغبار و آب",
        en: "Ingress Protection (IP) Code — IEC 60529",
      },
      region: { fa: "بین‌المللی", en: "International" },
      summary: {
        fa: "کدی دورقمی و بسیار ساده روی تمام موتورها، ترانسمیترها، چراغ‌ها و تابلوهای برق که نشان می‌دهد محفظه چقدر ضدگردوغبار و ضدآب است.",
        en: "Universal two-digit rating printed on motors, transmitters, luminaires, and panels stating how effectively an enclosure blocks solid objects/dust and water ingress.",
      },
      howToRead: {
        fa: "رقم اول (۰ تا ۶) حفاظت در برابر اجسام جامد و گردوغبار است (۶ = کاملاً ضدگردوغبار). رقم دوم (۰ تا ۹) حفاظت در برابر آب است (۵ = جت آب، ۷ = غوطه‌وری کوتاه‌مدت، 9K = شست‌وشوی فشارقوی و دمای بالا).",
        en: "First digit (0–6) rates solid/dust ingress (6 = dust-tight). Second digit (0–9) rates water ingress (5 = water jets, 7 = temporary immersion, 9K = high-pressure hot washdown).",
      },
      examples: [
        {
          code: "IP67",
          meaning: {
            fa: "کاملاً ضدگردوغبار و مقاوم در برابر غوطه‌وری موقت در عمق ۱ متر آب تا ۳۰ دقیقه",
            en: "Dust-tight and protected against temporary immersion (1 m for 30 min)",
          },
        },
        {
          code: "IP69K",
          meaning: {
            fa: "مقاوم در برابر شست‌وشوی صنعتی با فشار بالا و آب داغ (ISO 20653 / DIN 40050-9)",
            en: "Protected against close-range high-pressure, high-temperature spray washdown",
          },
        },
      ],
      disciplines: ["instrumentation", "electrical"],
      standardRef: STANDARD_REF,
    },
    {
      id: "ik-iec-62262",
      acronym: "IK (IEC 62262)",
      publisherMatch: [],
      standardPatterns: ["IEC 62262", "IK Rating"],
      fullName: {
        fa: "درجه مقاومت در برابر ضربه مکانیکی",
        en: "Impact Protection (IK) Code — IEC 62262",
      },
      region: { fa: "بین‌المللی / اروپا", en: "International / Europe" },
      summary: {
        fa: "مکمل کد IP که مشخص می‌کند بدنه چراغ صنعتی، تابلوی برق یا نمایشگر کارگاهی چقدر انرژی ضربه مکانیکی (برحسب ژول) را بدون آسیب تحمل می‌کند.",
        en: "Companion to the IP code quantifying how much mechanical impact energy (in joules) an electrical enclosure, luminaire, or field display housing can withstand.",
      },
      howToRead: {
        fa: "کد از IK00 (بدون حفاظت) تا IK10 (بالاترین مقاومت، تحمل ۲۰ ژول ضربه معادل سقوط جسم ۵ کیلوگرمی از ارتفاع ۴۰ سانتی‌متری) درجه‌بندی می‌شود.",
        en: "Scales from IK00 (no protection) up to IK10 (20 J impact energy, equivalent to a 5 kg mass dropped from 400 mm).",
      },
      examples: [
        {
          code: "IK08",
          meaning: {
            fa: "مقاومت در برابر ضربه ۵ ژول — رایج برای چراغ‌ها و تابلوهای کارگاهی",
            en: "Protected against 5 J impact — common for industrial luminaires and cabinets",
          },
        },
        {
          code: "IK10",
          meaning: {
            fa: "حداکثر حفاظت استاندارد (۲۰ ژول) برای محیط‌های سنگین و کارخانه‌ای",
            en: "Maximum standard impact rating (20 J) for heavy industrial and outdoor sites",
          },
        },
      ],
      disciplines: ["instrumentation", "electrical"],
      standardRef: STANDARD_REF,
    },
    {
      id: "ieee",
      acronym: "IEEE",
      publisherMatch: ["IEEE"],
      fullName: {
        fa: "مؤسسه مهندسان برق و الکترونیک",
        en: "Institute of Electrical and Electronics Engineers",
      },
      region: { fa: "ایالات متحده / بین‌المللی", en: "United States / International" },
      summary: {
        fa: "مرجع کلیدی شبکه قدرت، حفاظت و رله، زمین‌کردن پست‌ها، طراحی سیستم برق کارخانه‌ها (کتاب‌های رنگی IEEE) و استانداردهای ترانسفورماتور و موتور در آمریکای شمالی و بین‌الملل.",
        en: "Leading authority for power-system engineering, substation grounding, protective relaying, industrial plant power design (IEEE Color Books), and rotating machine/transformer standards.",
      },
      howToRead: {
        fa: "اسناد با پیشوند IEEE Std و یک شماره (و سال انتشار) شناخته می‌شوند؛ مثلا IEEE Std 141 به عنوان Red Book طراحی برق کارخانه‌های صنعتی شناخته می‌شود.",
        en: "Cited as IEEE Std <number>-<year>; classic industrial power guides are also known by Color Book titles (e.g. Std 141 Red Book, Std 242 Buff Book).",
      },
      examples: [
        {
          code: "IEEE Std 141",
          meaning: {
            fa: "راهنمای جامع طراحی سیستم توزیع برق در کارخانه‌های صنعتی (Red Book)",
            en: "Recommended practice for electric power distribution in industrial plants (Red Book)",
          },
        },
        {
          code: "IEEE Std 80",
          meaning: {
            fa: "محاسبات ایمنی سیستم زمین (Earthing) و ولتاژهای تماس و گام در پست‌های برق",
            en: "Guide for safety in AC substation grounding (touch and step voltages)",
          },
        },
      ],
      disciplines: ["electrical"],
      standardRef: STANDARD_REF,
    },
    {
      id: "nfpa-nec",
      acronym: "NFPA / NEC",
      publisherMatch: ["NFPA"],
      fullName: {
        fa: "انجمن ملی حفاظت از حریق آمریکا / کد ملی برق",
        en: "National Fire Protection Association / National Electrical Code (NFPA 70)",
      },
      region: { fa: "ایالات متحده / بین‌المللی", en: "United States / International" },
      summary: {
        fa: "مجموعه کدهای ایمنی حریق و سیم‌کشی برق؛ معروف‌ترین آن NFPA 70 یا همان NEC است که سایز کابل (AWG/kcmil)، ظرفیت جریان و درصد پرشدگی لوله‌کابل (Conduit Fill) را مشخص می‌کند.",
        en: "Fire-safety and electrical installation code organization; its flagship NFPA 70 (NEC) governs conductor ampacity (AWG/kcmil), conduit fill limits, and hazardous-area wiring in North American practice.",
      },
      howToRead: {
        fa: "ارجاعات معمولاً شامل شماره ماده (Article) یا جدول (Table) هستند؛ در پروژه‌های غیرآمریکایی، معادل این بخش را در استاندارد IEC 60364 پیدا می‌کنید.",
        en: "Citations point to Articles, Tables, and Chapters (e.g. Table 310.16 for ampacity, Chapter 9 for conduit fill). Its international counterpart is IEC 60364.",
      },
      examples: [
        {
          code: "NFPA 70 Table 310.16",
          meaning: {
            fa: "جدول ظرفیت جریان مجاز سیم و کابل‌های مسی و آلومینیومی در شرایط استاندارد",
            en: "Allowable ampacities of insulated conductors rated up to 2000 V",
          },
        },
        {
          code: "NEC Chapter 9",
          meaning: {
            fa: "قوانین و جداول درصد مجاز پرشدگی لوله‌کابل (۴۰٪ برای ۳ کابل یا بیشتر)",
            en: "Conduit fill percentages (53% for 1 conductor, 31% for 2, 40% for 3+)",
          },
        },
      ],
      disciplines: ["electrical"],
      standardRef: STANDARD_REF,
    },
    {
      id: "aws",
      acronym: "AWS",
      publisherMatch: ["AWS"],
      fullName: {
        fa: "انجمن جوشکاری آمریکا",
        en: "American Welding Society",
      },
      region: { fa: "ایالات متحده / بین‌المللی", en: "United States / International" },
      summary: {
        fa: "مرجع جهانی کدهای جوشکاری سازه‌ای، طبقه‌بندی الکترودها (مثل E7018 و E6010) و علائم استاندارد نقشه‌های جوشکاری.",
        en: "Global benchmark for structural welding codes, filler-metal/electrode classifications (e.g. E7018, ER70S-6), and welding symbol standards.",
      },
      howToRead: {
        fa: "کد D1.1 برای سازه‌های فولادی و سری A5 برای انتخاب الکترود است. در E7018 عدد 70 یعنی حداقل استحکام کششی 70 ksi، عدد 1 یعنی تمام‌وضعیت و 8 نوع پوشش کم‌هیدروژن.",
        en: "D-series covers structural codes (D1.1) and A5-series classifies filler metals. In E7018: E = electrode, 70 = 70 ksi min UTS, 1 = all-position, 8 = low-hydrogen iron-powder coating.",
      },
      examples: [
        {
          code: "AWS D1.1",
          meaning: {
            fa: "کد مرجع طراحی، اجرا و بازرسی جوشکاری سازه‌های فولادی",
            en: "Structural welding code for carbon and low-alloy steel construction",
          },
        },
        {
          code: "AWS A5.1 (E7018)",
          meaning: {
            fa: "طبقه‌بندی الکترودهای فولاد کربنی پرکاربرد کم‌هیدروژن",
            en: "Classification of covered carbon steel electrodes including low-hydrogen E7018",
          },
        },
      ],
      disciplines: ["reference-wiki"],
      standardRef: STANDARD_REF,
    },
    {
      id: "nace-ampp",
      acronym: "NACE / AMPP",
      publisherMatch: ["NACE"],
      fullName: {
        fa: "انجمن ملی مهندسان خوردگی (اکنون AMPP)",
        en: "National Association of Corrosion Engineers (now AMPP)",
      },
      region: { fa: "ایالات متحده / بین‌المللی", en: "United States / International" },
      summary: {
        fa: "مرجع جهانی جلوگیری از خوردگی، انتخاب آلیاژ در سرویس‌های ترش حاوی گاز H₂S، حفاظت کاتدیک و استانداردهای آماده‌سازی سطح پیش از رنگ‌آمیزی (اکنون همراه با SSPC تحت نام AMPP).",
        en: "Premier global authority on corrosion control, sour-service (H₂S) alloy selection, cathodic protection, and blast-cleaning standards (now merged with SSPC into AMPP).",
      },
      howToRead: {
        fa: "کدهای MR به الزامات متریال (مثل مقاومت به ترک خوردگی سولفیدی)، SP به رویه‌های استاندارد و No. 1–4 به درجات سندبلاست سطح اشاره دارند.",
        en: "MR codes specify Material Requirements (e.g. sour-service alloys), SP denotes Standard Practice, and No. 1–4 correspond to abrasive blast-cleaning grades alongside SSPC and ISO 8501.",
      },
      examples: [
        {
          code: "NACE MR0175 / ISO 15156",
          meaning: {
            fa: "الزامات انتخاب فلزات مقاوم به ترک‌خوردگی در محیط‌های حاوی H₂S نفت و گاز",
            en: "Materials selection for resistance to sulfide stress cracking in H₂S environments",
          },
        },
        {
          code: "NACE No. 2 / SSPC-SP 10",
          meaning: {
            fa: "سندبلاست نزدیک به سفید (معادل Sa 2.5 در استاندارد ISO 8501-1)",
            en: "Near-white metal blast cleaning (equivalent to ISO 8501-1 Sa 2.5)",
          },
        },
      ],
      disciplines: ["materials", "coatings"],
      standardRef: STANDARD_REF,
    },
    {
      id: "sspc",
      acronym: "SSPC",
      publisherMatch: ["SSPC"],
      fullName: {
        fa: "انجمن پوشش‌های حفاظتی آمریکا (اکنون AMPP)",
        en: "Society for Protective Coatings (now part of AMPP)",
      },
      region: { fa: "ایالات متحده / بین‌المللی", en: "United States / International" },
      summary: {
        fa: "مرجع تخصصی روش‌های تمیزکاری، زنگ‌زدایی و سندبلاست سطوح فولادی (سری SP) و بازرسی پوشش‌های صنعتی پیش از رنگ‌آمیزی مخازن و سازه‌ها.",
        en: "Dedicated standards for industrial surface preparation (SP series) and protective coating application/inspection on steel structures and storage tanks.",
      },
      howToRead: {
        fa: "پیشوند SSPC-SP به‌همراه عدد، روش و میزان پاکیزگی سطح را نشان می‌دهد (SP 2 ابزار دستی، SP 3 ابزار برقی، SP 10 بلاست نزدیک به سفید، SP 5 بلاست سفید).",
        en: "SSPC-SP followed by a number defines surface cleanliness (SP 2 hand tool, SP 3 power tool, SP 6 commercial blast, SP 10 near-white blast, SP 5 white metal blast).",
      },
      examples: [
        {
          code: "SSPC-SP 10",
          meaning: {
            fa: "تمیزکاری با سندبلاست تا سطح نزدیک به سفید (معادل Sa 2.5)",
            en: "Near-white metal blast cleaning (equivalent to ISO 8501-1 Sa 2.5)",
          },
        },
        {
          code: "SSPC-SP 5",
          meaning: {
            fa: "سندبلاست کامل فلز سفید (معادل Sa 3) برای سرویس‌های بسیار خورنده یا غوطه‌ور",
            en: "White metal blast cleaning (equivalent to Sa 3) for immersion or severe service",
          },
        },
      ],
      disciplines: ["coatings"],
      standardRef: STANDARD_REF,
    },
    {
      id: "ral",
      acronym: "RAL gGmbH",
      publisherMatch: ["RAL gGmbH"],
      fullName: {
        fa: "مؤسسه رسمی رنگ و کدگذاری RAL آلمان",
        en: "RAL Deutsches Institut für Gütesicherung und Kennzeichnung (RAL gGmbH)",
      },
      region: { fa: "آلمان / بین‌المللی", en: "Germany / International" },
      summary: {
        fa: "مرجع رسمی ۲۱۳ رنگ استاندارد کلاسیک (RAL Classic) برای رنگ‌آمیزی تابلوهای برق، ماشین‌آلات، لوله‌ها، پوشش‌های پودری و سازه‌های کارخانه‌ای تا رنگ سفارش داده‌شده همه جا یکسان باشد.",
        en: "Official European color-matching authority publishing the 213-color RAL Classic registry used on machinery, switchgear panels, powder coatings, and industrial structures.",
      },
      howToRead: {
        fa: "کد چهاررقمی است و رقم اول خانواده رنگ را نشان می‌دهد: 1xxx زرد، 2xxx نارنجی، 3xxx قرمز، 4xxx بنفش، 5xxx آبی، 6xxx سبز، 7xxx خاکستری، 8xxx قهوه‌ای و 9xxx سفید/مشکی.",
        en: "Four-digit codes grouped by leading family digit: 1xxx yellow, 2xxx orange, 3xxx red, 4xxx violet, 5xxx blue, 6xxx green, 7xxx grey, 8xxx brown, and 9xxx white/black.",
      },
      examples: [
        {
          code: "RAL 7035",
          meaning: {
            fa: "خاکستری روشن — رنگ استاندارد جهانی بدنه اکثر تابلوهای برق صنعتی",
            en: "Light Grey — the global standard finish for industrial electrical enclosures",
          },
        },
        {
          code: "RAL 5015",
          meaning: {
            fa: "آبی آسمانی — رنگ رایج در شناسایی ماشین‌آلات، لوله‌های هوای فشرده و علائم",
            en: "Sky Blue — widely used for machinery accents and pneumatic line coding",
          },
        },
      ],
      disciplines: ["coatings"],
      standardRef: STANDARD_REF,
    },
    {
      id: "bs",
      acronym: "BS",
      publisherMatch: ["BS"],
      fullName: {
        fa: "مؤسسه استاندارد بریتانیا",
        en: "British Standards Institution (BSI)",
      },
      region: { fa: "بریتانیا / بین‌المللی", en: "United Kingdom / International" },
      summary: {
        fa: "استانداردهای تاریخی و فنی بریتانیا که در نقشه‌های قدیمی و بسیاری از پروژه‌های نفت، گاز، دریایی و پالایشگاهی (مثل لوله‌کشی، رزوه‌های BSP و رنگ کابل‌ها) دیده می‌شوند.",
        en: "Historic and contemporary UK engineering standards frequently encountered on legacy plants, BSP pipe threads, pressure vessels, structural steel, and electrical installations.",
      },
      howToRead: {
        fa: "پیشوند BS نشان‌دهنده استاندارد بریتانیاست؛ ترکیبات BS EN و BS EN ISO نسخه‌های هماهنگ‌شده با استانداردهای اروپایی و بین‌المللی هستند.",
        en: "Standalone BS marks a British Standard; BS EN and BS EN ISO indicate European and international standards formally adopted in the UK.",
      },
      examples: [
        {
          code: "BS 1503 / BS EN 10222",
          meaning: {
            fa: "مشخصات فورجینگ‌های فولادی برای مخازن تحت فشار در تجهیزات فرآیندی",
            en: "Steel forgings specifications for pressure-purpose vessels and plant equipment",
          },
        },
        {
          code: "BS 21 / ISO 7-1",
          meaning: {
            fa: "رزوه‌های لوله‌کشی مخروطی BSP که در بسیاری از اتصالات و گیج‌های فشار به کار می‌روند",
            en: "Pipe threads (BSP) widely used on industrial valves, manifolds, and pressure gauges",
          },
        },
      ],
      disciplines: ["materials", "mechanical"],
      standardRef: STANDARD_REF,
    },
    {
      id: "gost",
      acronym: "GOST",
      publisherMatch: ["GOST"],
      fullName: {
        fa: "استانداردهای فنی بین‌دولتی اوراسیا (روسیه و CIS)",
        en: "Gosudarstvennyy Standart (Interstate Standards of Russia & CIS)",
      },
      region: { fa: "روسیه و کشورهای CIS", en: "Russia & CIS Region" },
      summary: {
        fa: "استانداردهای فنی رایج در نیروگاه‌ها، فولادسازی‌ها و ماشین‌آلات ساخت روسیه و اروپای شرقی. برای تعمیر یا جایگزینی قطعه، دانستن معادل GOST با ASTM یا DIN ضروری است.",
        en: "Technical standards governing materials, piping, fasteners, and machinery supplied from Russia and CIS manufacturers — essential for cross-referencing spare parts to ASTM or DIN/EN.",
      },
      howToRead: {
        fa: "شماره استاندارد به‌همراه سال تصویب (مانند GOST 8732-78) نوشته می‌شود و گرید فولاد درصد کربن و عناصر آلیاژی را با حروف سیریلیک/لاتین نشان می‌دهد.",
        en: "Written as GOST <number>-<year>. Steel grade designations encode carbon percentage (in hundredths) followed by letters identifying alloying elements (e.g. St3, 20, 09G2S).",
      },
      examples: [
        {
          code: "GOST 8732-78",
          meaning: {
            fa: "ابعاد لوله‌های فولادی بدون‌درز نوردگرم در پروژه‌های نیروگاهی و صنعتی",
            en: "Dimensions for hot-deformed seamless steel pipes in industrial and power plants",
          },
        },
        {
          code: "GOST 380 (St3sp)",
          meaning: {
            fa: "فولاد کربنی سازه‌ای رایج (معادل تقریبی S235 / ASTM A36)",
            en: "Common carbon structural steel (roughly equivalent to EN S235 / ASTM A36)",
          },
        },
      ],
      disciplines: ["materials", "mechanical"],
      standardRef: STANDARD_REF,
    },
    {
      id: "vgb-kks",
      acronym: "VGB / KKS",
      publisherMatch: ["VGB"],
      standardPatterns: ["KKS", "VGB"],
      fullName: {
        fa: "انجمن فنی نیروگاه‌ها و سیستم کدگذاری نیروگاهی KKS",
        en: "VGB PowerTech & KKS Identification System for Power Stations",
      },
      region: { fa: "آلمان / بین‌المللی (نیروگاه‌ها)", en: "Germany / Global Power Generation" },
      summary: {
        fa: "زبان مشترک مهندسان نیروگاه (بخار، گازی، سیکل ترکیبی و آبی) برای نام‌گذاری منحصربه‌فرد هر پمپ، شیر، سنسور، ترانسفورماتور و کابل روی نقشه P&ID و داخل کارگاه.",
        en: "Standardized identification coding language used in steam, gas, combined-cycle, and hydro power stations to uniquely tag every pump, valve, instrument, transformer, and cable.",
      },
      howToRead: {
        fa: "کد KKS از چهار سطح تشکیل می‌شود: کد واحد (Unit)، سیستم فرآیندی (مثلاً LAB برای آب تغذیه)، نوع تجهیز (AP پمپ، AA شیر) و شماره متوالی تجهیز.",
        en: "Read hierarchically: Level 0 = Plant/Unit (e.g. 10), Level 1 = System (e.g. LAB feedwater), Level 2 = Equipment Unit (AP pump, AA valve, CT temp sensor), Level 3 = Component/Signal.",
      },
      examples: [
        {
          code: "10LAB10AA001",
          meaning: {
            fa: "واحد ۱۰، سیستم آب تغذیه (LAB)، شیر شماره 001 در مدار بویلر",
            en: "Unit 10, Feedwater piping system (LAB), Valve AA001",
          },
        },
        {
          code: "10LAC10AP001",
          meaning: {
            fa: "واحد ۱۰، سیستم پمپ تغذیه بویلر (LAC)، پمپ اصلی AP001",
            en: "Unit 10, Boiler feedwater pump system (LAC), Pump AP001",
          },
        },
      ],
      disciplines: ["instrumentation", "electrical", "plant-equipment"],
      standardRef: STANDARD_REF,
    },
    {
      id: "iapws",
      acronym: "IAPWS",
      publisherMatch: ["IAPWS"],
      fullName: {
        fa: "انجمن بین‌المللی خواص آب و بخار",
        en: "International Association for the Properties of Water and Steam",
      },
      region: { fa: "بین‌المللی (نیروگاه و فرآیند)", en: "International (Power & Process)" },
      summary: {
        fa: "مرجع رسمی محاسبه خواص ترمودینامیکی آب و بخار (فشار اشباع، دما، آنتالپی، آنتروپی و حجم مخصوص) در نیروگاه‌های بخار و سیکل ترکیبی با فرمول صنعتی IF97.",
        en: "International authority supplying the official industrial formulation (IAPWS-IF97) for water and steam thermodynamic properties: saturation pressure/temperature, enthalpy, entropy, and density.",
      },
      howToRead: {
        fa: "فرمول IF97 فضای فشار و دما را به ۵ ناحیه تقسیم می‌کند: ناحیه ۱ (آب فشرده)، ۲ (بخار سوپرهیت)، ۳ (ناحیه بحرانی)، ۴ (خط اشباع دو‌فازی) و ۵ (بخار با دمای بسیار بالا).",
        en: "IAPWS-IF97 partitions state space into 5 regions: 1 (compressed liquid), 2 (superheated steam), 3 (near-critical), 4 (saturation curve), and 5 (high-temperature gas-phase steam).",
      },
      examples: [
        {
          code: "IAPWS-IF97 (Region 4)",
          meaning: {
            fa: "محاسبه دقیق دمای اشباع بخار در فشار مشخص (مثلاً 100 °C در 0.101325 MPa)",
            en: "Exact steam saturation line equations (e.g. 100 °C at 0.101325 MPa)",
          },
        },
        {
          code: "IAPWS-IF97 (Region 2)",
          meaning: {
            fa: "محاسبه آنتالپی و حجم مخصوص بخار سوپرهیت در ورودی توربین بخار",
            en: "Enthalpy and specific volume of superheated steam at turbine inlet",
          },
        },
      ],
      disciplines: ["plant-equipment"],
      standardRef: STANDARD_REF,
    },
    {
      id: "bipm",
      acronym: "BIPM",
      publisherMatch: ["BIPM"],
      fullName: {
        fa: "دفتر بین‌المللی اوزان و مقیاس‌ها",
        en: "Bureau International des Poids et Mesures",
      },
      region: { fa: "فرانسه / بین‌المللی", en: "France / International" },
      summary: {
        fa: "بالاترین مرجع علمی جهان برای تعریف دستگاه بین‌المللی یکاها (SI) شامل هفت یکای پایه (متر، کیلوگرم، ثانیه، آمپر، کلوین، مول، کاندلا) و پیشوندهای استاندارد.",
        en: "Supreme international metrology authority maintaining the International System of Units (SI): the seven defining constants, base units, derived units, and SI prefixes.",
      },
      howToRead: {
        fa: "بروشور رسمی SI ویرایش نهم (۲۰۱۹) مرجع قطعی نمادها، حروف بزرگ و کوچک یکاها (مثل Pa، kW و m/s) و تعریف دقیق کمیت‌های فیزیکی است.",
        en: "The 9th Edition SI Brochure (2019) defines exact unit symbols, capitalization rules (e.g. Pa, kW, m/s), and exact fixed values of the seven SI defining constants.",
      },
      examples: [
        {
          code: "BIPM SI 9th Ed.",
          meaning: {
            fa: "تعریف دقیق هفت یکای پایه بر اساس ثوابت بنیادی طبیعت (سرعت نور، ثابت پلانک و...)",
            en: "Exact definitions of the seven SI base units anchored to fundamental constants",
          },
        },
        {
          code: "BIPM Section 5.4",
          meaning: {
            fa: "قوانین نگارش رسمی اعداد، فاصله قبل از یکا و عدم جمع‌بستن نماد یکاها",
            en: "Official formatting rules for quantities, spacing before symbols, and unit notation",
          },
        },
      ],
      disciplines: ["converter"],
      standardRef: STANDARD_REF,
    },
    {
      id: "nist",
      acronym: "NIST",
      publisherMatch: ["NIST"],
      fullName: {
        fa: "مؤسسه ملی استانداردها و فناوری آمریکا",
        en: "National Institute of Standards and Technology",
      },
      region: { fa: "ایالات متحده / بین‌المللی", en: "United States / International" },
      summary: {
        fa: "مرجع دقیق ضرایب تبدیل واحد (NIST SP 811) و چندجمله‌ای‌های مرجع ترموکوپل (ITS-90 Monograph 175) که در کالیبراسیون ابزار دقیق و محاسبات مهندسی به کار می‌روند.",
        en: "US national metrology institute publishing exact unit conversion factors (NIST SP 811) and reference thermocouple tables/polynomials (ITS-90 Monograph 175).",
      },
      howToRead: {
        fa: "سری SP (Special Publication) شامل راهنماهای کاربردی اندازه‌گیری و سری Monograph شامل جداول مرجع علمی و کالیبراسیون دما است.",
        en: "SP (Special Publication) documents deliver practical metrology guides, while Monographs hold authoritative scientific calibration data and polynomial coefficients.",
      },
      examples: [
        {
          code: "NIST SP 811",
          meaning: {
            fa: "راهنمای استفاده از یکاهای SI و جدول ضرایب تبدیل دقیق (مثل 1 in = 0.0254 m)",
            en: "Guide for the use of SI with exact conversion factors (e.g. 1 in = 0.0254 m)",
          },
        },
        {
          code: "NIST ITS-90 (Mono. 175)",
          meaning: {
            fa: "چندجمله‌ای‌های رسمی تبدیل میلی‌ولت به دما برای ترموکوپل‌های نوع K, J, T, E, N, R, S و B",
            en: "Reference polynomial coefficients for Type K, J, T, E, N, R, S, and B thermocouples",
          },
        },
      ],
      disciplines: ["converter", "instrumentation"],
      standardRef: STANDARD_REF,
    },
    {
      id: "codata",
      acronym: "CODATA",
      publisherMatch: ["CODATA"],
      fullName: {
        fa: "کمیته داده‌های علمی و فناوری",
        en: "Committee on Data of the International Science Council",
      },
      region: { fa: "بین‌المللی", en: "International" },
      summary: {
        fa: "مرجع جهانی انتشار آخرین مقادیر توصیه‌شده ثوابت بنیادی فیزیک (سرعت نور، ثابت پلانک، ثابت بولتزمن، بار الکترون و عدد آووگادرو) برای محاسبات دقیق.",
        en: "Global scientific committee publishing internationally recommended values of fundamental physical constants used across metrology and precision engineering.",
      },
      howToRead: {
        fa: "مجموعه مقادیر هر چهار سال یک‌بار با نام سال منتشر می‌شود (مانند CODATA 2022) و برخی ثوابت از سال ۲۰۱۹ به‌صورت دقیق و بدون عدم‌قطعیت تعریف شده‌اند.",
        en: "Adjustments are published every four years (e.g. CODATA 2022). Since the 2019 SI redefinition, core defining constants carry exact values with zero uncertainty.",
      },
      examples: [
        {
          code: "CODATA 2022 (c)",
          meaning: {
            fa: "سرعت نور در خلأ دقیقاً برابر 299792458 m/s",
            en: "Exact speed of light in vacuum: 299792458 m/s",
          },
        },
        {
          code: "CODATA 2022 (R = N_A·k)",
          meaning: {
            fa: "ثابت جهانی گازها محاسبه‌شده از حاصل‌ضرب دقیق آووگادرو و بولتزمن",
            en: "Exact molar gas constant R = 8.31446261815324 J/(mol·K)",
          },
        },
      ],
      disciplines: ["converter"],
      standardRef: STANDARD_REF,
    },
    {
      id: "isa",
      acronym: "ISA",
      publisherMatch: ["ISA"],
      fullName: {
        fa: "انجمن بین‌المللی اتوماسیون",
        en: "International Society of Automation",
      },
      region: { fa: "ایالات متحده / بین‌المللی", en: "United States / International" },
      summary: {
        fa: "مرجع استانداردهای ابزار دقیق، کنترل فرآیند و خواندن حروف تگ‌ها روی نقشه‌های P&ID (مثل PT، FT، TT، LIC و PCV).",
        en: "Global authority for industrial automation, process control, and P&ID instrumentation tag symbols (e.g. PT, FT, TT, LIC, PCV).",
      },
      howToRead: {
        fa: "در تگ ISA-5.1 حرف اول متغیر اندازه‌گیری‌شده است (P فشار، T دما، F جریان، L سطح) و حروف بعدی عملکرد را نشان می‌دهند (T ترانسمیتر، I نمایشگر، C کنترلر، V شیر).",
        en: "In ISA-5.1 tags, the first letter denotes the measured variable (P, T, F, L) and following letters denote functions (T transmitter, I indicator, C controller, V valve).",
      },
      examples: [
        {
          code: "ISA-5.1 (PT-101)",
          meaning: {
            fa: "ترانسمیتر فشار (Pressure Transmitter) حلقه شماره 101 روی نقشه P&ID",
            en: "Pressure Transmitter on loop 101 in a process P&ID drawing",
          },
        },
        {
          code: "ISA-5.1 (FIC-204)",
          meaning: {
            fa: "نشانگر و کنترلر جریان (Flow Indicating Controller) در حلقه کنترل 204",
            en: "Flow Indicating Controller for control loop 204",
          },
        },
      ],
      disciplines: ["instrumentation"],
      standardRef: STANDARD_REF,
    },
    {
      id: "jis",
      acronym: "JIS",
      publisherMatch: ["JIS"],
      fullName: {
        fa: "استانداردهای صنعتی ژاپن",
        en: "Japanese Industrial Standards",
      },
      region: { fa: "ژاپن", en: "Japan" },
      summary: {
        fa: "مرجع پرکاربرد در ماشین‌آلات، الکتروموتورها، فولادها و اتصالات ژاپنی و آسیایی که در جداول معادل‌سازی مواد (ASTM ↔ EN ↔ DIN ↔ JIS) نقش مهمی دارد.",
        en: "National industrial standards widely seen on Japanese and Asian steel grades, piping, flanges, and machinery, essential in global material cross-reference tables.",
      },
      howToRead: {
        fa: "یک حرف بخش صنعتی را نشان می‌دهد: G فولاد و فلزات آهنی، B مهندسی مکانیک، C برق و الکترونیک، و H فلزات غیرآهنی.",
        en: "A division letter sets the discipline: G for ferrous metallurgy/steel, B for mechanical engineering, C for electrical/electronic, and H for non-ferrous metals.",
      },
      examples: [
        {
          code: "JIS G4303 (SUS316L)",
          meaning: {
            fa: "میلگرد استنلس استیل ژاپنی معادل AISI 316L و EN 1.4404",
            en: "Stainless steel bar equivalent to AISI 316L and EN 1.4404",
          },
        },
        {
          code: "JIS G3101 (SS400)",
          meaning: {
            fa: "فولاد ساختمانی عمومی معادل تقریبی ASTM A36 و EN S235JR",
            en: "General structural rolled steel roughly matching ASTM A36 / S235JR",
          },
        },
      ],
      disciplines: ["materials"],
      standardRef: STANDARD_REF,
    },
    {
      id: "asm",
      acronym: "ASM",
      publisherMatch: ["ASM"],
      fullName: {
        fa: "انجمن بین‌المللی مواد (ASM International)",
        en: "ASM International (American Society for Metals)",
      },
      region: { fa: "ایالات متحده / بین‌المللی", en: "United States / International" },
      summary: {
        fa: "ناشر معتبر کتاب‌های مرجع متالورژی (ASM Handbooks) شامل خواص مکانیکی، عملیات حرارتی، متالوگرافی و تحلیل شکست آلیاژهای صنعتی.",
        en: "Authoritative metallurgical society publishing the ASM Handbook series covering alloy properties, heat treatment, phase diagrams, corrosion, and failure analysis.",
      },
      howToRead: {
        fa: "ارجاعات معمولاً شماره جلد (Volume) از مجموعه هندبوک ASM و بخش مرتبط با آلیاژ یا فرآیند حرارتی را مشخص می‌کنند.",
        en: "Citations reference specific ASM Handbook volumes (e.g. Vol. 1 Properties and Selection of Irons, Steels, and High-Performance Alloys; Vol. 4 Heat Treating).",
      },
      examples: [
        {
          code: "ASM Handbook Vol. 1",
          meaning: {
            fa: "مرجع خواص مکانیکی و انتخاب چدن‌ها، فولادها و سوپرآلیاژهای دمای بالا",
            en: "Properties and selection guide for irons, steels, and high-performance alloys",
          },
        },
        {
          code: "ASM Handbook Vol. 13A",
          meaning: {
            fa: "مبانی خوردگی، آزمایش‌های خوردگی و حفاظت از سازه‌های فلزی",
            en: "Corrosion fundamentals, testing, and protection engineering reference",
          },
        },
      ],
      disciplines: ["materials"],
      standardRef: STANDARD_REF,
    },
    {
      id: "asnt",
      acronym: "ASNT",
      publisherMatch: ["ASNT"],
      fullName: {
        fa: "انجمن آزمون‌های غیرمخرب آمریکا",
        en: "American Society for Nondestructive Testing",
      },
      region: { fa: "ایالات متحده / بین‌المللی", en: "United States / International" },
      summary: {
        fa: "مرجع مهم آموزش، تأیید صلاحیت بازرسان و دستورالعمل‌های آزمون غیرمخرب (NDT) شامل VT، PT، MT، UT، RT و ET در صنایع نفت، گاز و نیروگاه.",
        en: "Leading technical society publishing personnel qualification guidelines and NDT practice recommendations (VT, PT, MT, UT, RT, ET) alongside ISO 9712.",
      },
      howToRead: {
        fa: "کد SNT-TC-1A برای دستورالعمل تأیید صلاحیت بازرسان در سطوح Level I تا Level III به کار می‌رود.",
        en: "ASNT SNT-TC-1A defines recommended practice for employer-based NDT inspector qualification across Levels I, II, and III.",
      },
      examples: [
        {
          code: "ASNT SNT-TC-1A",
          meaning: {
            fa: "راهنمای تأیید صلاحیت و صدور گواهینامه بازرسان آزمون غیرمخرب (سطح ۱ تا ۳)",
            en: "Recommended practice for NDT personnel qualification and certification (Levels I–III)",
          },
        },
        {
          code: "ASNT UT / RT / MT",
          meaning: {
            fa: "روش‌های پرکاربرد بازرسی جوش و قطعات بدون آسیب رساندن به قطعه",
            en: "Common ultrasonic, radiographic, and magnetic-particle weld inspection methods",
          },
        },
      ],
      disciplines: ["reference-wiki"],
      standardRef: STANDARD_REF,
    },
    {
      id: "crane",
      acronym: "Crane TP-410",
      publisherMatch: ["CRANE"],
      fullName: {
        fa: "نشریه فنی ۴۱۰ شرکت کرین (جریان سیالات)",
        en: "Crane Technical Paper No. 410 — Flow of Fluids Through Valves, Fittings, and Pipe",
      },
      region: { fa: "ایالات متحده / بین‌المللی", en: "United States / International" },
      summary: {
        fa: "معتبرترین کتابچه مرجع مهندسان پایپینگ و فرآیند برای محاسبه افت فشار، عدد رینولدز، ضریب اصطکاک دارسی، ضریب مقاومت اتصالات (K-factor) و سایزینگ شیر (Cv / Kv).",
        en: "Industry-classic fluid-flow engineering reference covering Reynolds number, Darcy-Weisbach pressure drop, fitting K-factors, and valve sizing coefficients (Cv / Kv).",
      },
      howToRead: {
        fa: "در محاسبات افت فشار، ابتدا نوع رژیم جریان (آرام یا آشفته) تعیین و سپس ضریب اصطکاک لوله و مجموع ضریب K اتصالات وارد معادله دارسی-ویسباخ می‌شود.",
        en: "Uses pipe roughness, Reynolds regime, Darcy friction factor f, and equivalent fitting resistance factors (K = f_T × L/D) to quantify system head loss.",
      },
      examples: [
        {
          code: "Crane TP-410 (Eq. 3-14)",
          meaning: {
            fa: "معادله دارسی-ویسباخ برای افت فشار مایعات تراکم‌ناپذیر در لوله‌های صنعتی",
            en: "Darcy-Weisbach pressure-drop calculation for single-phase pipe flow",
          },
        },
        {
          code: "Crane TP-410 (K-Factor)",
          meaning: {
            fa: "ضریب افت موضعی زانویی، سه‌راهی و شیرآلات بر اساس ضریب اصطکاک کاملا آشفته",
            en: "Resistance coefficients for elbows, tees, reducers, and valves",
          },
        },
      ],
      disciplines: ["mechanical"],
      standardRef: STANDARD_REF,
    },
    {
      id: "ashrae",
      acronym: "ASHRAE",
      publisherMatch: ["ASHRAE"],
      fullName: {
        fa: "انجمن مهندسان گرمایش، سرمایش و تهویه مطبوع آمریکا",
        en: "American Society of Heating, Refrigerating and Air-Conditioning Engineers",
      },
      region: { fa: "ایالات متحده / بین‌المللی", en: "United States / International" },
      summary: {
        fa: "مرجع جهانی مهندسی تأسیسات مکانیکی، HVAC، محاسبه بار برودتی و حرارتی، سایکرومتری (رطوبت هوا)، طراحی کانال هوا و کارایی انرژی ساختمان‌های صنعتی و اداری.",
        en: "Global engineering authority for HVAC, refrigeration, psychrometrics, ductwork design, thermal comfort, and energy performance of industrial and commercial buildings.",
      },
      howToRead: {
        fa: "اسناد شامل چهار جلد هندبوک مرجع (Fundamentals، Refrigeration، Applications، Systems) و استانداردهای شماره‌دار (مثل Standard 62.1 برای تهویه) هستند.",
        en: "Organized into four core Handbooks (Fundamentals, Refrigeration, HVAC Systems, Applications) plus numbered Standards and Guidelines.",
      },
      examples: [
        {
          code: "ASHRAE Fundamentals",
          meaning: {
            fa: "مرجع خواص هوای مرطوب (چارت سایکرومتریک)، انتقال حرارت و طراحی کانال",
            en: "Reference for psychrometrics, heat-transfer data, and duct friction design",
          },
        },
        {
          code: "ASHRAE Std 62.1",
          meaning: {
            fa: "حداقل نرخ تهویه هوای تازه برای کیفیت هوای داخل ساختمان‌های غیرمسکونی",
            en: "Ventilation requirements for acceptable indoor air quality in facilities",
          },
        },
      ],
      disciplines: ["mechanical", "plant-equipment"],
      standardRef: STANDARD_REF,
    },
    {
      id: "hi",
      acronym: "HI",
      publisherMatch: ["HI"],
      fullName: {
        fa: "مؤسسه هیدرولیک آمریکا (تخصصی پمپ‌ها)",
        en: "Hydraulic Institute",
      },
      region: { fa: "ایالات متحده / بین‌المللی", en: "United States / International" },
      summary: {
        fa: "مرجع تخصصی طراحی، تست کارایی، محاسبات NPSH، لوله‌کشی مکش و قوانین تشابه (Affinity Laws) برای پمپ‌های گریز از مرکز و جابه‌جایی مثبت در کنار API 610.",
        en: "Authoritative industry body publishing pump performance testing, NPSH margins, suction piping, and rotodynamic/positive-displacement pump standards alongside API 610.",
      },
      howToRead: {
        fa: "پیشوند ANSI/HI و عدد نوع پمپ (مثل 9.6.1 برای حاشیه NPSH و 14.6 برای تست کارایی پمپ) بخش فنی استاندارد را مشخص می‌کند.",
        en: "ANSI/HI numbers classify pump families and topics (e.g. 9.6.1 for NPSH margin guidelines, 14.6 for rotodynamic pump hydraulic performance acceptance tests).",
      },
      examples: [
        {
          code: "ANSI/HI 9.6.1",
          meaning: {
            fa: "راهنمای تعیین حاشیه ایمنی NPSHa نسبت به NPSHr برای جلوگیری از کاویتاسیون پمپ",
            en: "Guidelines for NPSH margin to prevent cavitation damage in rotodynamic pumps",
          },
        },
        {
          code: "ANSI/HI 14.6",
          meaning: {
            fa: "استاندارد آزمون کارایی هیدرولیکی (هد، دبی، توان و راندمان) پمپ‌های صنعتی",
            en: "Rotodynamic pumps hydraulic performance acceptance tests",
          },
        },
      ],
      disciplines: ["plant-equipment", "mechanical"],
      standardRef: STANDARD_REF,
    },
    {
      id: "namur",
      acronym: "NAMUR",
      publisherMatch: ["NAMUR"],
      standardPatterns: ["NAMUR"],
      fullName: {
        fa: "انجمن کاربران فناوری اتوماسیون در صنایع فرآیندی (NAMUR)",
        en: "User Association of Automation Technology in Process Industries (NAMUR)",
      },
      region: { fa: "آلمان / اروپا / بین‌المللی", en: "Germany / Europe / International" },
      summary: {
        fa: "انجمن صنعتی آلمانی-اروپایی که توصیه‌نامه‌های کاربردی (NE) برای تشخیص خطا در حلقه‌های ۴ تا ۲۰ میلی‌آمپر، عیب‌یابی تجهیزات میدانی و استانداردهای ابزار دقیق فرآیندی منتشر می‌کند.",
        en: "European process-industry user association publishing practical recommendations (NE) for 4–20 mA fault signaling, field-device diagnostics, and instrumentation engineering.",
      },
      howToRead: {
        fa: "توصیه‌نامه‌ها با پیشوند NAMUR NE و یک شماره مشخص می‌شوند؛ مثلاً NE 43 سطوح هشدار و خطای سیگنال آنالوگ 4–20 mA را تعریف می‌کند.",
        en: "Documents carry the prefix NAMUR NE followed by a number; for example, NE 43 defines standard failure/diagnostic current bands for 4–20 mA transmitters.",
      },
      examples: [
        {
          code: "NAMUR NE 43",
          meaning: {
            fa: "تعریف بازه نرمال (3.8–20.5 mA) و سیگنال خطای پایین (≤ 3.6 mA) و بالا (≥ 21.0 mA) در حلقه‌های 4–20 mA",
            en: "Standardizes 4–20 mA normal range (3.8–20.5 mA) and failure signals (≤ 3.6 mA / ≥ 21.0 mA)",
          },
        },
        {
          code: "NAMUR NE 107",
          meaning: {
            fa: "دسته‌بندی وضعیت خودتشخیصی تجهیزات ابزار دقیق (خطا، نیاز به سرویس، خارج از مشخصات)",
            en: "Self-monitoring and diagnostic status classification for field instruments",
          },
        },
      ],
      disciplines: ["instrumentation"],
      standardRef: STANDARD_REF,
    },
    {
      id: "eia",
      acronym: "EIA",
      publisherMatch: ["EIA"],
      standardPatterns: ["EIA-96", "EIA"],
      fullName: {
        fa: "اتحادیه صنایع الکترونیک (EIA)",
        en: "Electronic Industries Alliance (EIA)",
      },
      region: { fa: "ایالات متحده / بین‌المللی", en: "United States / International" },
      summary: {
        fa: "سازمان مرجع استانداردسازی سری‌های ترجیحی قطعات الکترونیک (مانند E24، E96) و سامانه کدگذاری سه کاراکتری EIA-96 برای مقاومت‌های دقیق SMD با تلرانس ۱٪.",
        en: "Standards body behind preferred electronic component value series (E24, E96) and the compact EIA-96 three-character marking code for 1% precision SMD resistors.",
      },
      howToRead: {
        fa: "در کد EIA-96 دو رقم اول (01 تا 96) نماینده مقدار پایه سه‌رقمی سری E96 و حرف انتهایی (مانند Z، Y/R، X/S، A تا F) نماینده ضریب ضرب است.",
        en: "In EIA-96 markings, the first two digits (01–96) index a 3-digit E96 base value, and the trailing letter (Z, Y/R, X/S, A–F) specifies the decade multiplier.",
      },
      examples: [
        {
          code: "01C",
          meaning: {
            fa: "کد 01 برابر 100 و حرف C برابر ×100 است ← مقاومت 10 kΩ با تلرانس ±1%",
            en: "Code 01 (100) × C (100 Ω) = 10 kΩ precision SMD resistor (±1%)",
          },
        },
        {
          code: "68X",
          meaning: {
            fa: "کد 68 برابر 499 و حرف X برابر ×0.1 است ← مقاومت 49.9 Ω با تلرانس ±1%",
            en: "Code 68 (499) × X (0.1 Ω) = 49.9 Ω precision SMD resistor (±1%)",
          },
        },
      ],
      disciplines: ["electrical"],
      standardRef: STANDARD_REF,
    },
  ],
});

export const STANDARDS_GUIDE_ENTRIES: readonly StandardGuideEntry[] = standardsGuideDataset.records;

const GUIDES_BY_ID = new Map<string, StandardGuideEntry>(
  STANDARDS_GUIDE_ENTRIES.map((entry) => [entry.id, entry]),
);

export function getStandardGuideById(id: string): StandardGuideEntry | undefined {
  return GUIDES_BY_ID.get(id);
}

const STANDARD_REGEX_MATCHERS: Readonly<Record<string, readonly RegExp[]>> = {
  "ip-iec-60529": [/\bIEC\s*60529\b/i, /\bIP[0-6X][0-9XK]K?\b/i, /\bIP\s+Rating\b/i],
  "ik-iec-62262": [/\bIEC\s*62262\b/i, /\bIK(?:0[0-9]|10)\b/i],
};

export function findStandardGuide(
  ref: Pick<AnyStandardReference, "standard" | "publisher">,
): StandardGuideEntry | undefined {
  const stdRaw = ref.standard;
  const stdUpper = stdRaw.toUpperCase();

  for (const entry of STANDARDS_GUIDE_ENTRIES) {
    const regexes = STANDARD_REGEX_MATCHERS[entry.id];
    if (regexes) {
      if (regexes.some((re) => re.test(stdRaw))) {
        return entry;
      }
      continue;
    }
    if (!entry.standardPatterns || entry.standardPatterns.length === 0) {
      continue;
    }
    if (entry.standardPatterns.some((pattern) => stdUpper.includes(pattern.toUpperCase()))) {
      return entry;
    }
  }

  for (const entry of STANDARDS_GUIDE_ENTRIES) {
    if (entry.publisherMatch.includes(ref.publisher)) {
      return entry;
    }
  }

  return undefined;
}
