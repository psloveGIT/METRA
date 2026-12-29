import type { AnyStandardReference, SearchEntry } from "@metra/engineering-core";

export function buildSearchEntries(
  standards: readonly AnyStandardReference[],
): readonly SearchEntry[] {
  return [
    {
      id: "mod-process-piping",
      kind: "module",
      moduleId: "process-piping",
      route: "/process-piping",
      code: "MOD-10",
      order: 85,
      title: { fa: "لوله‌کشی فرآیندی و عایق", en: "Process Piping & Insulation" },
      subtitle: { fa: "B31.3 / C680 / C1055", en: "B31.3 / C680 / C1055" },
      keywords: ["process piping", "wall thickness", "burn hazard", "لوله‌کشی فرآیندی"],
      standardRef: standards[0],
    },
    {
      id: "tool-b313-thickness",
      kind: "tool",
      moduleId: "process-piping",
      route: "/process-piping?tab=thickness",
      code: "B31.3",
      order: 86,
      title: { fa: "ضخامت لوله و MAWP (B31.3)", en: "B31.3 Wall Thickness & MAWP" },
      subtitle: { fa: "رابطه 3a و ۱۲ گرید جدول A-1", en: "Eq. 3a & 12 Table A-1 grades" },
      keywords: ["b31.3", "mawp", "ضخامت لوله"],
      standardRef: standards[0],
    },
    {
      id: "tool-b313-hydrotest",
      kind: "tool",
      moduleId: "process-piping",
      route: "/process-piping?tab=hydrotest",
      code: "§345",
      order: 87,
      title: { fa: "هیدروتست و پنوماتیک (§345)", en: "Hydro & Pneumatic Test (§345)" },
      subtitle: { fa: "1.5×P، 1.1×P و 90% SMYS", en: "1.5×P, 1.1×P & 90% SMYS" },
      keywords: ["hydrotest", "pneumatic", "هیدروتست", "تست هیدرواستاتیک"],
      standardRef: standards[0],
    },
    {
      id: "tool-astm-c680",
      kind: "tool",
      moduleId: "process-piping",
      route: "/process-piping?tab=insulation",
      code: "C680",
      order: 88,
      title: { fa: "عایق حرارتی (ASTM C680)", en: "Thermal Insulation (C680)" },
      subtitle: { fa: "سوختگی 60 °C و کنترل میعان", en: "60 °C burn & dew-point guard" },
      keywords: ["astm c680", "c1055", "insulation", "عایق حرارتی"],
      standardRef: standards[1],
    },
  ];
}
