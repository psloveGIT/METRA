import type { MetraModuleManifest } from "@core/registry/types";
import {
  defineStandardRef,
  type Locale,
  type SearchEntry,
  toLatinDigits,
} from "@metra/engineering-core";
import { Factory } from "lucide-react";
import { lazy } from "react";

const STANDARDS = [
  defineStandardRef({
    standard: "TEMA Standards",
    edition: "10th Ed. (2019)",
    publisher: "TEMA",
    clause: "Section 1 (Nomenclature) & RGP-T-2.4 (Fouling)",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "API 610",
    edition: "12th Ed. (2021)",
    publisher: "API",
    clause: "Table 1 (OH/BB/VS) & Pump Hydraulics / NPSHa",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "API 520 / API 526",
    edition: "10th / 7th Ed.",
    publisher: "API",
    clause: "Gas/Liquid Sizing & Orifices D–T",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "API 650 / ASME BPVC VIII Div. 1",
    edition: "13th Ed. / 2023",
    publisher: "ASME",
    clause: "1-Foot Tank Method & UG-27 / UG-32",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ISO 20816-3 / ISO 15 / ASME B30.9",
    edition: "2022 / 2017 / 2021",
    publisher: "ISO",
    clause: "Vibration Zones, Bearing Bore & Sling Angle",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "IAPWS-IF97",
    edition: "R7-97 (2012)",
    publisher: "IAPWS",
    clause: "Region 4 Saturated Steam Cross-Reference",
    verifiedByTest: true,
  }),
] as const;

const SEARCH_ENTRIES: readonly SearchEntry[] = [
  {
    id: "mod-plant-equipment",
    kind: "module",
    moduleId: "plant-equipment",
    route: "/plant-equipment",
    code: "MOD-09",
    order: 75,
    title: {
      fa: "تجهیزات فرآیندی و نیروگاهی",
      en: "Plant & Power Equipment",
    },
    subtitle: {
      fa: "فاز ۵.۵ • TEMA / API 610 / API 520 / API 650 / ISO 20816",
      en: "Phase 5.5 • TEMA / API 610 / API 520 / API 650 / ISO 20816",
    },
    keywords: [
      "tema",
      "heat exchanger",
      "lmtd",
      "psv",
      "api 520",
      "api 526",
      "api 610",
      "pump",
      "npsh",
      "api 650",
      "tank",
      "bpvc",
      "pressure vessel",
      "vibration",
      "iso 20816",
      "bearing",
      "iso 15",
      "iapws",
      "rigging",
      "sling",
      "asme b30.9",
      "مبدل حرارتی",
      "پمپ",
      "شیر اطمینان",
      "مخزن",
      "ارتعاش",
      "بلبرینگ",
      "اسلینگ",
      "باربرداری",
      "نیروگاه",
    ],
    standardRef: STANDARDS[0],
  },
  {
    id: "tool-plant-tema",
    kind: "tool",
    moduleId: "plant-equipment",
    route: "/plant-equipment?tab=tema",
    code: "TEMA",
    order: 76,
    title: { fa: "مبدل حرارتی TEMA و LMTD", en: "TEMA Exchangers & LMTD" },
    subtitle: {
      fa: "کد ۳حرفی، دیاگرام زنده، ضرایب رسوب RGP-T-2.4",
      en: "3-letter code decoder, live SVG, RGP-T-2.4 fouling factors",
    },
    keywords: ["TEMA AES", "BEM", "BEU", "AKT", "fouling", "مبدل حرارتی"],
    standardRef: STANDARDS[0],
  },
  {
    id: "tool-plant-psv",
    kind: "tool",
    moduleId: "plant-equipment",
    route: "/plant-equipment?tab=psv",
    code: "API 520",
    order: 77,
    title: { fa: "سایزینگ PSV و اوریفیس API 526", en: "PSV Sizing & API 526 Orifices" },
    subtitle: {
      fa: "سایزینگ گاز/بخار و مایع با انتخاب خودکار اوریفیس D–T",
      en: "Gas/vapor & liquid relief sizing with auto orifice D–T",
    },
    keywords: ["PSV", "PRV", "API 526", "orifice", "شیر اطمینان"],
    standardRef: STANDARDS[2],
  },
  {
    id: "tool-plant-pumps",
    kind: "tool",
    moduleId: "plant-equipment",
    route: "/plant-equipment?tab=pumps",
    code: "API 610",
    order: 78,
    title: { fa: "پمپ‌های API 610، قوانین تشابه و NPSHa", en: "API 610 Pumps, Affinity & NPSHa" },
    subtitle: {
      fa: "۱۸ تیپ OH/BB/VS، توان شفت، تشابه و حاشیه کاویتاسیون",
      en: "18 OH/BB/VS types, shaft power, affinity laws & cavitation check",
    },
    keywords: ["OH2", "BB5", "VS6", "NPSHa", "affinity", "کاویتاسیون"],
    standardRef: STANDARDS[1],
  },
  {
    id: "tool-plant-vessels",
    kind: "tool",
    moduleId: "plant-equipment",
    route: "/plant-equipment?tab=vessels",
    code: "VIII / 650",
    order: 79,
    title: { fa: "مخازن تحت فشار ASME VIII و API 650", en: "ASME VIII Vessels & API 650 Tanks" },
    subtitle: {
      fa: "ضخامت پوسته و عدسی UG-27/32 و روش ۱ فوت مخزن اتمسفریک",
      en: "UG-27/32 shell/head thickness, MAWP & 1-Foot storage tanks",
    },
    keywords: ["UG-27", "MAWP", "API 650", "1-foot", "مخزن ذخیره"],
    standardRef: STANDARDS[3],
  },
  {
    id: "tool-plant-vibration",
    kind: "tool",
    moduleId: "plant-equipment",
    route: "/plant-equipment?tab=vibration",
    code: "ISO 20816",
    order: 80,
    title: {
      fa: "ارتعاشات ISO 20816-3 و رمزگشای بلبرینگ",
      en: "ISO 20816-3 Vibration & ISO 15 Bearings",
    },
    subtitle: {
      fa: "زون‌های A–D ماشین‌آلات صنعتی و رمزگشایی قطر شفت و پسوند",
      en: "Zones A–D severity evaluator & rolling bearing code decoder",
    },
    keywords: ["vibration", "6205-2RS", "NU205", "22210", "بلبرینگ", "ارتعاش"],
    standardRef: STANDARDS[4],
  },
  {
    id: "tool-plant-rigging",
    kind: "tool",
    moduleId: "plant-equipment",
    route: "/plant-equipment?tab=rigging",
    code: "B30.9",
    order: 81,
    title: { fa: "باربرداری و زاویه اسلینگ ASME B30.9", en: "ASME B30.9 Sling Rigging Calculator" },
    subtitle: {
      fa: "کشش رشته، دیاگرام زنده، قانون بار صلب و هشدار زیر ۳۰°",
      en: "Leg tension, live SVG angle diagram, rigid-load rule & < 30° guard",
    },
    keywords: ["rigging", "sling", "WLL", "اسلینگ", "باربرداری", "جرثقیل"],
    standardRef: STANDARDS[4],
  },
];

const WIKI_DEFINITION_PREFIX_RE = /^\s*(?:what\s+is|define|explain|استاندارد)(?:\s|$)/i;
const ALUMINUM_TEMPER_RE = /\b(?:5083|6061|6063|7075|2024|3003|5052)[-\s]?(?:t\d+|h\d+|o)\b/i;
const UNS_NICKEL_CODE_RE = /\bn\d{5}\b/i;
const FOREIGN_STD_PREFIX_RE = /^\s*(?:ral|uns|iec|din|en|astm|isiri|ips|sspc|nace|aws)(?:[-\s]|$)/i;
const FOREIGN_ISO_PREFIX_RE = /^\s*iso[-\s]+(?!20816\b|15\b)/i;
const FOREIGN_ASME_PREFIX_RE = /^\s*asme[-\s]+(?!viii\b|b30\.9\b)/i;

const PLANT_QUICK_TRIGGER_RE =
  /(?:\b(?:tema\s+[a-z]{3}|psv|prv|api\s*52[06]|api\s*610|api\s*650|asme\s*(?:viii|b30\.9)|npsh[ar]?|iso\s*20816(?:-3)?|vibration|vib|oh[1-6]|bb[1-5]|vs[1-7]|lmtd|ug-?27|ug-?32|fouling|sling|rigging|bearing)\b|\b(?:nup|nu|nj|nf|n)\s*(?:10|22|23|2|3|4)\d{2}(?:[a-z0-9/\s-]*)?\b|\b(?:6[0234]|7[23]|12|22|23)\/\d+(?:\.\d+)?\b|\b\d{3,5}(?:\/\d+)?-(?:2rs\d?|2rsh|2rsl|2rz|2z|zz|rs|z|c[2-5]|p[4-6]|ec[pm]?|w33|k30|k|e|nr|ma|mb)\b|\b(?:6[0234]|7[23]|12|2[23][23]|3[023][023]|511|512)\d{2}(?:[a-z]{1,6})?\b|(?:بلبرینگ|اسلینگ|باربرداری|مبدل\s*حرارتی|شیر\s*اطمینان|مخزن\s*ذخیره|ارتعاش(?:ات)?))/i;

function isBearingLike(raw: string): boolean {
  const m = raw.match(/\b(?:nup|nu|nj|nf|n)?\s*(\d{2,5})(?:\/\d+(?:\.\d+)?)?(?:-\w+)?\b/i);
  if (!m) return false;
  const digits = m[1] ?? "";
  // Avoid hijacking plain unit-converter numbers or ISO/IEC numbers like "316", "100", "2022"
  const prefix = raw.match(/\b(?:nup|nu|nj|nf|n)\s*(?:10|22|23|2|3|4)\d{2}/i);
  if (prefix) return true;
  if (/(?:-2rs|-2rz|-2z|zz|c3|w33)/i.test(raw)) {
    return true;
  }
  return /^(?:6[0234]|7[23]|12|2[23][23]|3[023][023]|511|512)\d{2}$/.test(digits);
}

export const plantEquipmentModule: MetraModuleManifest = {
  id: "plant-equipment",
  code: "MOD-09",
  title: {
    fa: "تجهیزات فرآیندی و نیروگاهی",
    en: "Plant & Power Equipment",
  },
  subtitle: {
    fa: "مبدل TEMA، PSV، پمپ API 610، مخازن، ارتعاش، بلبرینگ و باربرداری",
    en: "TEMA exchangers, PSV, API 610 pumps, vessels, vibration, bearings & rigging",
  },
  category: "discipline",
  status: "active",
  phase: 5.5,
  icon: Factory,
  route: "/plant-equipment",
  standards: STANDARDS,
  getSearchEntries: () => SEARCH_ENTRIES,
  component: lazy(() => import("./View")),
  resolveCommand: async (rawQuery: string, locale: Locale) => {
    const q = toLatinDigits(rawQuery).trim();
    if (
      !q ||
      WIKI_DEFINITION_PREFIX_RE.test(q) ||
      ALUMINUM_TEMPER_RE.test(q) ||
      UNS_NICKEL_CODE_RE.test(q) ||
      FOREIGN_STD_PREFIX_RE.test(q) ||
      FOREIGN_ISO_PREFIX_RE.test(q) ||
      FOREIGN_ASME_PREFIX_RE.test(q)
    ) {
      return null;
    }
    if (/\b(?:to|in)\b|به\s/i.test(q)) return null;
    if (!PLANT_QUICK_TRIGGER_RE.test(q)) return null;
    // Exclude bare 3-5 digit numbers unless they look like real bearings or have plant keywords
    if (/^\s*\d{3,5}\s*$/.test(q) && !isBearingLike(q)) return null;
    const mod = await import("./quickPlantEquipment");
    return mod.resolveQuickPlantEquipment(q, locale);
  },
};
