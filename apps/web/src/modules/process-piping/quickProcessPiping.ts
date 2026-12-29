import { defineStandardRef, type Locale, type SearchEntry } from "@metra/engineering-core";

const B313_REF = defineStandardRef({
  standard: "ASME B31.3",
  edition: "2022",
  publisher: "ASME",
  clause: "Section 304.1.2 & Section 345",
  verifiedByTest: true,
});

const C680_REF = defineStandardRef({
  standard: "ASTM C680 / C1055",
  edition: "2019 / 2020",
  publisher: "ASTM",
  clause: "Pipe Insulation Heat Loss & 60 °C Surface Limit",
  verifiedByTest: true,
});

export function resolveQuickProcessPiping(rawQuery: string, _locale: Locale): SearchEntry[] {
  const q = rawQuery.trim().toLowerCase();

  if (
    q.includes("hydrotest") ||
    q.includes("hydrostatic") ||
    q.includes("هیدروتست") ||
    q.includes("تست هیدرواستاتیک")
  ) {
    return [
      {
        id: "quick-b313-hydrotest",
        kind: "tool",
        moduleId: "process-piping",
        route: "/process-piping?tab=hydrotest",
        code: "B31.3 §345",
        order: -8,
        title: {
          fa: "محاسبه‌گر تست هیدرواستاتیک و پنوماتیک (ASME B31.3 §345)",
          en: "ASME B31.3 §345 Hydrostatic & Pneumatic Test Calculator",
        },
        subtitle: {
          fa: "فشار تست 1.5×P×(Sₜ/S)، هد استاتیک و کنترل تنش تسلیم 90% SMYS",
          en: "1.5×P×(Sₜ/S) pressure, static head & 90% SMYS yield check",
        },
        keywords: ["hydrotest", "b31.3", "هیدروتست"],
        standardRef: B313_REF,
      },
    ];
  }

  if (/c\s*680|c\s*1055/i.test(q) || q.includes("insulation") || q.includes("عایق حرارتی")) {
    return [
      {
        id: "quick-astm-c680",
        kind: "tool",
        moduleId: "process-piping",
        route: "/process-piping?tab=insulation",
        code: "ASTM C680",
        order: -8,
        title: {
          fa: "محاسبه‌گر عایق حرارتی و دمای سطح (ASTM C680 / C1055)",
          en: "ASTM C680 / C1055 Thermal Insulation & Burn Guard",
        },
        subtitle: {
          fa: "تلفات حرارتی استوانه‌ای، هشدار سوختگی 60 °C و کنترل میعان",
          en: "Cylindrical heat loss, 60 °C burn check & dew-point guard",
        },
        keywords: ["astm c680", "c1055", "insulation", "عایق حرارتی"],
        standardRef: C680_REF,
      },
    ];
  }

  if (q.includes("b31.3") || q.includes("b313") || q.includes("mawp") || q.includes("ضخامت لوله")) {
    return [
      {
        id: "quick-b313-thickness",
        kind: "tool",
        moduleId: "process-piping",
        route: "/process-piping?tab=thickness",
        code: "ASME B31.3",
        order: -8,
        title: {
          fa: "ضخامت جداره لوله و MAWP (ASME B31.3 §304.1.2)",
          en: "ASME B31.3 §304.1.2 Wall Thickness & MAWP",
        },
        subtitle: {
          fa: "۱۲ گرید جدول A-1، انتخاب خودکار اسکژول و انتقال به MOD-03",
          en: "12 Table A-1 grades, schedule auto-select & MOD-03 pipeline",
        },
        keywords: ["b31.3", "mawp", "ضخامت لوله"],
        standardRef: B313_REF,
      },
    ];
  }

  return [];
}
