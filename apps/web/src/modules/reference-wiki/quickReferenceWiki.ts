import { type Locale, type SearchEntry, toLatinDigits } from "@metra/engineering-core";
import { decodeAwsElectrode } from "@metra/engineering-core/reference-wiki";
import {
  DRILL_REF,
  GDT_REF,
  GLOSSARY_REF,
  NDT_REF,
  VALIDATED_GDT_CHARACTERISTICS,
  VALIDATED_GLOSSARY,
  VALIDATED_METRIC_DRILLS,
  VALIDATED_NDT_METHODS,
  WELDING_REF,
} from "@metra/standards-data/reference-wiki";
import { STANDARDS_GUIDE_ENTRIES } from "@metra/standards-data/standards-guide";

export function resolveQuickReferenceWikiCommand(
  rawQuery: string,
  _locale: Locale,
): readonly SearchEntry[] {
  const query = toLatinDigits(rawQuery).trim();
  const results: SearchEntry[] = [];

  // 1. AWS SMAW Electrode decoder ("E7018-1", "E7018H4R", "E9018-B91", "E6010")
  const elecMatch =
    /\b(e(?:60|70|80|90|100|110|120)[124][0-8](?:(?:-[a-z0-9]+)|h(?:4|8|16)r?|[rm])*)\b/i.exec(
      query,
    );
  if (elecMatch?.[1]) {
    const dec = decodeAwsElectrode(elecMatch[1]);
    if (dec.ok) {
      results.push({
        id: `quick-elec-${dec.normalizedCode}`,
        kind: "tool",
        moduleId: "reference-wiki",
        route: `/reference-wiki?tab=welding&electrode=${encodeURIComponent(dec.normalizedCode)}`,
        code: dec.normalizedCode,
        order: 5,
        title: {
          fa: `الکترود ${dec.normalizedCode} — استحکام ${dec.tensileKsi} ksi (${dec.tensileMpaFormatted} MPa) · ${dec.currentPolarity}`,
          en: `Electrode ${dec.normalizedCode} — ${dec.tensileKsi} ksi (${dec.tensileMpaFormatted} MPa) · ${dec.currentPolarity}`,
        },
        subtitle: {
          fa: `${dec.coating.fa} • ${dec.position.fa}`,
          en: `${dec.coating.en} • ${dec.position.en}`,
        },
        keywords: [dec.normalizedCode, "AWS", "electrode", "SMAW"],
        standardRef: WELDING_REF,
      });
      return results;
    }
  }

  // 2. Tap drill lookup ("M10 tap", "M12 drill", "قلاویز M10", "M10 قلاویز", "قلاویز")
  const tapMatch = /\b(m\d+)\s*(?:(?:tap|drill)\b|قلاویز)|قلاویز\s*(m\d+)\b/i.exec(query);
  const tapMetricSize = tapMatch?.[1] ?? tapMatch?.[2];
  if (tapMetricSize) {
    const prefix = `${tapMetricSize.toUpperCase()} `;
    const row = VALIDATED_METRIC_DRILLS.find((r) => r.designation.toUpperCase().startsWith(prefix));
    if (row) {
      results.push({
        id: `quick-tap-${row.id}`,
        kind: "standard",
        moduleId: "reference-wiki",
        route: `/reference-wiki?tab=workshop&q=${encodeURIComponent(tapMetricSize.toUpperCase())}`,
        code: row.designation,
        order: 5,
        title: {
          fa: `مته قلاویز ${row.designation} ← ${row.tapDrillMm} mm (سوراخ آزاد متوسط: ${row.clearanceMediumMm} mm)`,
          en: `Tap Drill ${row.designation} → ${row.tapDrillMm} mm (Med. clearance: ${row.clearanceMediumMm} mm)`,
        },
        subtitle: {
          fa: "ISO 261 / ISO 273",
          en: "ISO 261 / ISO 273",
        },
        keywords: [row.designation, "tap drill", "clearance", "قلاویز"],
        standardRef: DRILL_REF,
      });
      return results;
    }
  }
  if (/قلاویز/i.test(query)) {
    results.push({
      id: "quick-tap-generic",
      kind: "tool",
      moduleId: "reference-wiki",
      route: "/reference-wiki?tab=workshop",
      code: "TAP",
      order: 6,
      title: {
        fa: "جدول و محاسبه‌گر مته قلاویز و سوراخ آزاد (ISO 261 / ISO 273)",
        en: "Tap Drill & Clearance Hole Reference (ISO 261 / ISO 273)",
      },
      subtitle: {
        fa: 'متریک M3–M36 و اینچی UNC (#6–1") + محاسبه‌گر درصد رزوه',
        en: 'Metric M3–M36 & UNC (#6–1") + custom thread-% solver',
      },
      keywords: ["قلاویز", "tap drill", "clearance"],
      standardRef: DRILL_REF,
    });
    return results;
  }

  // 3. Standards Encyclopedia ("what is TEMA", "استاندارد ISIRI")
  const stdQueryMatch = /^(?:what\s+is|استاندارد)\s+(.+)$/i.exec(query);
  if (stdQueryMatch?.[1]) {
    const term = stdQueryMatch[1].trim().toLowerCase();
    const matches = STANDARDS_GUIDE_ENTRIES.filter(
      (g) =>
        g.acronym.toLowerCase().includes(term) ||
        g.id.toLowerCase().includes(term) ||
        g.fullName.en.toLowerCase().includes(term) ||
        g.fullName.fa.toLowerCase().includes(term),
    ).slice(0, 3);
    for (const g of matches) {
      results.push({
        id: `quick-std-${g.id}`,
        kind: "standard",
        moduleId: "reference-wiki",
        route: `/reference-wiki?tab=encyclopedia&sub=standards&q=${encodeURIComponent(g.acronym)}`,
        code: g.acronym,
        order: 6,
        title: {
          fa: `${g.acronym} — ${g.fullName.fa}`,
          en: `${g.acronym} — ${g.fullName.en}`,
        },
        subtitle: { fa: g.region.fa, en: g.region.en },
        keywords: [g.acronym, g.fullName.en, g.fullName.fa],
        standardRef: g.standardRef,
      });
    }
    if (results.length > 0) return results;
  }

  // 4. Glossary lookup ("glossary PWHT", "واژه‌نامه PWHT")
  const glMatch = /^(?:glossary|واژه‌نامه)\s+(.+)$/i.exec(query);
  if (glMatch?.[1]) {
    const term = glMatch[1].trim().toLowerCase();
    const matches = VALIDATED_GLOSSARY.filter(
      (e) =>
        e.term.toLowerCase().includes(term) ||
        e.fullForm.en.toLowerCase().includes(term) ||
        e.fullForm.fa.toLowerCase().includes(term),
    ).slice(0, 3);
    for (const e of matches) {
      results.push({
        id: `quick-gl-${e.id}`,
        kind: "standard",
        moduleId: "reference-wiki",
        route: `/reference-wiki?tab=encyclopedia&sub=glossary&q=${encodeURIComponent(e.term)}`,
        code: e.term,
        order: 6,
        title: {
          fa: `${e.term} — ${e.fullForm.fa}`,
          en: `${e.term} — ${e.fullForm.en}`,
        },
        subtitle: { fa: e.definition.fa, en: e.definition.en },
        keywords: [e.term, "glossary"],
        standardRef: GLOSSARY_REF,
      });
    }
    if (results.length > 0) return results;
  }

  // 5. GD&T characteristic lookup
  const gdtMatch =
    /\b(straightness|flatness|circularity|cylindricity|perpendicularity|parallelism|angularity|concentricity|symmetry|runout|gd&t)\b/i.exec(
      query,
    );
  if (gdtMatch?.[1]) {
    const tok = gdtMatch[1].toLowerCase();
    const hit =
      tok === "gd&t"
        ? VALIDATED_GDT_CHARACTERISTICS[1]
        : VALIDATED_GDT_CHARACTERISTICS.find((c) => c.name.en.toLowerCase().includes(tok));
    if (hit) {
      results.push({
        id: `quick-gdt-${hit.id}`,
        kind: "standard",
        moduleId: "reference-wiki",
        route: `/reference-wiki?tab=gdt&cat=${encodeURIComponent(hit.category)}`,
        code: "GD&T",
        order: 6,
        title: {
          fa: `${hit.name.fa} (${hit.name.en}) — ${hit.category.toUpperCase()}`,
          en: `${hit.name.en} — ${hit.category.toUpperCase()} (Datum: ${hit.datumRequirement})`,
        },
        subtitle: { fa: hit.toleranceZone.fa, en: hit.toleranceZone.en },
        keywords: [hit.name.en, "GD&T", "ASME Y14.5"],
        standardRef: GDT_REF,
      });
      return results;
    }
  }

  // 6. NDT method lookup (match explicit 2-letter codes & full names before generic fallback)
  const ndtQuery = query.toLowerCase();
  const ndtHit =
    /\but\b/i.test(query) ||
    ndtQuery.includes("ultrasonic") ||
    ndtQuery.includes("paut") ||
    ndtQuery.includes("tofd")
      ? VALIDATED_NDT_METHODS.find((m) => m.code === "UT")
      : /\brt\b/i.test(query) || ndtQuery.includes("radiograph")
        ? VALIDATED_NDT_METHODS.find((m) => m.code === "RT")
        : /\bpt\b/i.test(query) || ndtQuery.includes("penetrant")
          ? VALIDATED_NDT_METHODS.find((m) => m.code === "PT")
          : /\bmt\b/i.test(query) || ndtQuery.includes("magnetic")
            ? VALIDATED_NDT_METHODS.find((m) => m.code === "MT")
            : /\bet\b/i.test(query) || ndtQuery.includes("eddy")
              ? VALIDATED_NDT_METHODS.find((m) => m.code === "ET")
              : /\bvt\b/i.test(query) || ndtQuery.includes("visual")
                ? VALIDATED_NDT_METHODS.find((m) => m.code === "VT")
                : /\bndt\b|\biso\s*9712\b/i.test(query)
                  ? VALIDATED_NDT_METHODS[0]
                  : undefined;
  if (ndtHit) {
    results.push({
      id: `quick-ndt-${ndtHit.id}`,
      kind: "standard",
      moduleId: "reference-wiki",
      route: `/reference-wiki?tab=ndt&q=${encodeURIComponent(ndtHit.code)}`,
      code: `NDT ${ndtHit.code}`,
      order: 6,
      title: {
        fa: `${ndtHit.code} — ${ndtHit.name.fa}`,
        en: `${ndtHit.code} — ${ndtHit.name.en}`,
      },
      subtitle: { fa: ndtHit.detectionScope.fa, en: ndtHit.detectionScope.en },
      keywords: [ndtHit.code, "NDT", "ISO 9712"],
      standardRef: NDT_REF,
    });
  }

  return results;
}
