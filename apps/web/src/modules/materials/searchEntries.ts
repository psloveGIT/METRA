import type { AnyStandardReference, SearchEntry } from "@metra/engineering-core";

export function buildSearchEntries(
  standards: readonly AnyStandardReference[],
): readonly SearchEntry[] {
  return [
    {
      id: "mod-materials",
      kind: "module",
      moduleId: "materials",
      route: "/materials",
      code: "MOD-02",
      order: 20,
      title: { fa: "مواد، متالورژی و پلیمرها", en: "Materials, Metallurgy & Polymers" },
      subtitle: {
        fa: "ASTM / UNS / EN / DIN / JIS / ISIRI",
        en: "ASTM / UNS / EN / DIN / JIS / ISIRI",
      },
      keywords: [
        "materials",
        "steel",
        "316L",
        "2205",
        "2507",
        "P91",
        "A106",
        "X65",
        "hardness",
        "polymer",
        "متالورژی",
        "فولاد",
        "استیل",
        "سختی",
        "پلیمر",
      ],
      standardRef: standards[0],
    },
    {
      id: "tool-materials-hardness",
      kind: "tool",
      moduleId: "materials",
      route: "/materials?tab=hardness",
      code: "E140",
      order: 21,
      title: { fa: "تبدیل سختی ASTM E140", en: "ASTM E140 Hardness Converter" },
      subtitle: {
        fa: "HRC / HRB / HBW / HV / UTS (جداول ۱، ۱B، ۲ و ۳)",
        en: "HRC / HRB / HBW / HV / UTS (Tables 1, 1B, 2 & 3)",
      },
      keywords: ["hardness", "HRC", "HRB", "HBW", "HV", "Brinell", "Vickers", "Rockwell", "سختی"],
      standardRef: standards[1],
    },
    {
      id: "tool-materials-pren",
      kind: "tool",
      moduleId: "materials",
      route: "/materials?tab=calculators",
      code: "PREN",
      order: 22,
      title: { fa: "محاسبه‌گر PREN و معادل کربن", en: "PREN & Carbon Equivalent Calculators" },
      subtitle: {
        fa: "PREN / PREN_W و CE_IIW / Pcm برای جوش‌پذیری و خوردگی",
        en: "PREN / PREN_W & CE_IIW / Pcm weldability calculators",
      },
      keywords: ["PREN", "CE_IIW", "Pcm", "weldability", "pitting", "جوش‌پذیری", "خوردگی"],
      standardRef: standards[3],
    },
  ];
}
