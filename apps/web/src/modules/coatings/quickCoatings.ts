import { type Locale, type SearchEntry, toLatinDigits } from "@metra/engineering-core";
import { COATINGS_CALC_REF } from "@metra/engineering-core/coatings";
import {
  ASME_PIPE_REF,
  CORROSION_REF,
  DIN_PIPE_REF,
  findRalColor,
  GALVANIC_REF,
  PRESERVATION_REF,
  RAL_REF,
  SURFACE_PREP_REF,
  VALIDATED_CORROSIVITY,
  VALIDATED_SURFACE_PREP,
} from "@metra/standards-data/coatings";

export function resolveQuickCoatingsCommand(
  rawQuery: string,
  _locale: Locale,
): readonly SearchEntry[] {
  const query = toLatinDigits(rawQuery).trim();
  const results: SearchEntry[] = [];

  // 1. RAL shade lookup (e.g. "RAL 7035")
  const ralMatch = /\bral\s*(\d{4})\b/i.exec(query);
  if (ralMatch?.[1]) {
    const shade = findRalColor(ralMatch[1]);
    if (shade) {
      results.push({
        id: `quick-ral-${shade.id}`,
        kind: "standard",
        moduleId: "coatings",
        route: `/coatings?tab=ral&q=${encodeURIComponent(shade.code)}`,
        code: shade.code,
        order: 5,
        title: {
          fa: `${shade.code} — ${shade.name.fa} (${shade.name.en}) · ${shade.hex}`,
          en: `${shade.code} — ${shade.name.en} · ${shade.hex} (RGB ${shade.rgb})`,
        },
        subtitle: { fa: shade.usage.fa, en: shade.usage.en },
        keywords: [shade.code, shade.hex, shade.name.en, shade.name.fa],
        standardRef: RAL_REF,
      });
      return results;
    }
  }

  // 2. Surface Prep grade (e.g. "Sa 2.5", "Sa 2½", "SSPC-SP 10", "NACE No. 2", "St 3")
  const prepMatch =
    /\b(sa\s*[123](?:[.,]5|½)?|st\s*[23]|sspc[-\s]*sp\s*\d+|nace\s*no\.?\s*[1-4])(?![a-z0-9½])/i.exec(
      query,
    );
  if (prepMatch?.[1]) {
    const normToken = prepMatch[1]
      .toLowerCase()
      .replace(/,/g, ".")
      .replace(/2\.5/g, "2½")
      .replace(/\s+/g, "");
    const grade = VALIDATED_SURFACE_PREP.find((g) => {
      const isoNorm = g.iso8501.toLowerCase().replace(/\s+/g, "");
      const sspcNorm = g.sspc.toLowerCase().replace(/[-\s]+/g, "");
      const naceNorm = g.nace.toLowerCase().replace(/[\s.]+/g, "");
      const qStripped = normToken.replace(/[-\s.]+/g, "");
      return (
        isoNorm === normToken ||
        sspcNorm === qStripped ||
        (naceNorm !== "—" && naceNorm === qStripped)
      );
    });
    if (grade) {
      const isoFa = grade.iso8501Label?.fa ?? grade.iso8501;
      const isoEn = grade.iso8501Label?.en ?? grade.iso8501;
      const rzFa = grade.profileRzLabel?.fa ?? grade.profileRzUm;
      const rzEn = grade.profileRzLabel?.en ?? grade.profileRzUm;
      results.push({
        id: `quick-prep-${grade.id}`,
        kind: "standard",
        moduleId: "coatings",
        route: `/coatings?tab=prep&q=${encodeURIComponent(grade.iso8501)}`,
        code: grade.iso8501,
        order: 6,
        title: {
          fa: `${isoFa} ↔ ${grade.sspc}${grade.nace !== "—" ? ` / ${grade.nace}` : ""} — ${grade.title.fa}`,
          en: `${isoEn} ↔ ${grade.sspc}${grade.nace !== "—" ? ` / ${grade.nace}` : ""} — ${grade.title.en}`,
        },
        subtitle: {
          fa: `پروفیل زبری R_z: ${rzFa}`,
          en: `Surface profile R_z: ${rzEn}`,
        },
        keywords: [grade.iso8501, grade.sspc, grade.nace],
        standardRef: SURFACE_PREP_REF,
      });
      return results;
    }
  }

  // 2b. Persian sandblast shortcut ("سندبلاست")
  if (/سندبلاست/i.test(query)) {
    const featured = VALIDATED_SURFACE_PREP.filter(
      (g) => g.iso8501 === "Sa 2½" || g.iso8501 === "Sa 3",
    );
    for (const grade of featured) {
      results.push({
        id: `quick-prep-fa-${grade.id}`,
        kind: "standard",
        moduleId: "coatings",
        route: `/coatings?tab=prep&q=${encodeURIComponent(grade.iso8501)}`,
        code: grade.iso8501,
        order: 6,
        title: {
          fa: `${grade.iso8501} ↔ ${grade.sspc}${grade.nace !== "—" ? ` / ${grade.nace}` : ""} — ${grade.title.fa}`,
          en: `${grade.iso8501} ↔ ${grade.sspc}${grade.nace !== "—" ? ` / ${grade.nace}` : ""} — ${grade.title.en}`,
        },
        subtitle: {
          fa: `پروفیل زبری R_z: ${grade.profileRzUm}`,
          en: `Surface profile R_z: ${grade.profileRzUm}`,
        },
        keywords: ["سندبلاست", grade.iso8501, grade.sspc],
        standardRef: SURFACE_PREP_REF,
      });
    }
    if (results.length > 0) return results;
  }

  // 3. ISO 12944 corrosivity (e.g. "C5", "ISO 12944 C4", "Im2")
  const corrMatch = /(?:iso\s*12944\s*)?(c[1-5]|cx|im[1-4])\b/i.exec(query);
  if (corrMatch?.[1] && (/^iso\s*12944/i.test(query) || /^(?:c[1-5]|cx|im[1-4])$/i.test(query))) {
    const codeUpper = corrMatch[1].toUpperCase();
    const cat = VALIDATED_CORROSIVITY.find((c) => c.code.toUpperCase() === codeUpper);
    if (cat) {
      results.push({
        id: `quick-corr-${cat.id}`,
        kind: "standard",
        moduleId: "coatings",
        route: `/coatings?tab=prep&corr=${encodeURIComponent(cat.code)}`,
        code: `ISO 12944 ${cat.code}`,
        order: 6,
        title: {
          fa: `خوردگی ${cat.code} (${cat.level.fa}) — خوردگی فولاد: ${cat.steelLossUmYr} µm/yr`,
          en: `ISO 12944 ${cat.code} (${cat.level.en}) — Steel loss: ${cat.steelLossUmYr} µm/yr`,
        },
        subtitle: { fa: cat.environments.fa, en: cat.environments.en },
        keywords: [cat.code, "ISO 12944"],
        standardRef: CORROSION_REF,
      });
      return results;
    }
  }

  // 4. Pipe marking
  if (/\basme\s*a13\.1\b/i.test(query)) {
    results.push({
      id: "quick-asme-a131",
      kind: "tool",
      moduleId: "coatings",
      route: "/coatings?tab=piping&std=asme",
      code: "A13.1",
      order: 6,
      title: {
        fa: "کد رنگ لوله‌کشی ASME A13.1-2020",
        en: "ASME A13.1-2020 Pipe Identification Colors",
      },
      subtitle: {
        fa: "جدول رنگ سیالات و ابعاد برچسب بر اساس قطر خارجی لوله",
        en: "Fluid color schemes & OD-based label sizing Table 3",
      },
      keywords: ["ASME A13.1", "pipe marking"],
      standardRef: ASME_PIPE_REF,
    });
    return results;
  }
  if (/\bdin\s*2403\b/i.test(query)) {
    results.push({
      id: "quick-din-2403",
      kind: "tool",
      moduleId: "coatings",
      route: "/coatings?tab=piping&std=din",
      code: "DIN 2403",
      order: 6,
      title: {
        fa: "کد رنگ لوله‌کشی DIN 2403:2018 (مبتنی بر RAL)",
        en: "DIN 2403:2018 Pipe Color Coding (RAL-Based)",
      },
      subtitle: {
        fa: "پیش‌نمایش زنده نوار لوله SVG برای گروه‌های سیالات",
        en: "Live SVG pipe-band preview for industrial fluid groups",
      },
      keywords: ["DIN 2403", "pipe marking"],
      standardRef: DIN_PIPE_REF,
    });
    return results;
  }

  // 5. Galvanic / Preservation / DFT-Dew point
  if (/\bgalvanic\b|گالوانیک/i.test(query)) {
    results.push({
      id: "quick-galvanic",
      kind: "tool",
      moduleId: "coatings",
      route: "/coatings?tab=prep",
      code: "ASTM G82",
      order: 7,
      title: {
        fa: "ماتریس سازگاری خوردگی گالوانیک (ASTM G82)",
        en: "ASTM G82 Galvanic Series Compatibility Checker",
      },
      subtitle: {
        fa: "محاسبه اختلاف پتانسیل ΔE (V vs SCE)",
        en: "Compute ΔE (V vs SCE) coupling risk",
      },
      keywords: ["galvanic", "ASTM G82"],
      standardRef: GALVANIC_REF,
    });
    return results;
  }
  if (
    /\b(?:ips[-\s]*g[-\s]*gn(?:[-\s]*200)?|astm\s*d3951|preservation)\b|انبارداری|حفظ\s*و\s*نگهداری/i.test(
      query,
    )
  ) {
    results.push({
      id: "quick-ips-gn",
      kind: "tool",
      moduleId: "coatings",
      route: "/coatings?tab=preservation",
      code: "IPS-G-GN-200",
      order: 7,
      title: {
        fa: "کلاس‌های انبارداری و نگهداری تجهیزات (A–D) — IPS-G-GN-200",
        en: "Equipment Storage & Preservation Classes (A–D) — IPS-G-GN-200",
      },
      subtitle: {
        fa: "الزامات VCI، سیلیکاژل، نیتروژن خشک و چرخش شفت (IPS-G-GN-200 / ASTM D3951)",
        en: "VCI, desiccant, N₂ purge & shaft-rotation guidelines (IPS-G-GN-200 / ASTM D3951)",
      },
      keywords: ["IPS-G-GN-200", "ASTM D3951", "preservation", "انبارداری"],
      standardRef: PRESERVATION_REF,
    });
    return results;
  }
  if (/\bips[-\s]*m[-\s]*tp(?:[-\s]*100)?\b/i.test(query)) {
    results.push({
      id: "quick-ips-m-tp",
      kind: "standard",
      moduleId: "coatings",
      route: "/coatings?tab=prep",
      code: "IPS-M-TP-100",
      order: 7,
      title: {
        fa: "استاندارد مواد رنگ و پوشش‌های صنعتی (IPS-M-TP-100)",
        en: "Paint & Protective Coating Material Standard (IPS-M-TP-100)",
      },
      subtitle: {
        fa: "برای انبارداری و نگهداری تجهیزات از IPS-G-GN-200 استفاده کنید",
        en: "For equipment storage & preservation, see IPS-G-GN-200",
      },
      keywords: ["IPS-M-TP-100", "coating", "paint"],
      standardRef: CORROSION_REF,
    });
    return results;
  }
  if (/\b(?:dft|wft|dew\s*point)\b|نقطه\s*شبنم/i.test(query)) {
    results.push({
      id: "quick-dft-dew",
      kind: "tool",
      moduleId: "coatings",
      route: "/coatings?tab=dft",
      code: "ISO 2808",
      order: 7,
      title: {
        fa: "محاسبه‌گر DFT/WFT و نقطه شبنم ISO 8502-4",
        en: "DFT/WFT, Coverage & ISO 8502-4 Dew Point Calculator",
      },
      subtitle: {
        fa: "کنترل ΔT ≥ 3 °C و مصرف عملی رنگ",
        en: "Steel margin ΔT ≥ 3 °C & practical paint volume",
      },
      keywords: ["DFT", "WFT", "dew point"],
      standardRef: COATINGS_CALC_REF,
    });
    return results;
  }

  return results;
}
