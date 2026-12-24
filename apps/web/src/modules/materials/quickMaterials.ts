import { dec, type Locale, type SearchEntry } from "@metra/engineering-core";
import {
  ASTM_E140_STANDARD_REF,
  convertHardness,
  type HardnessScale,
  type HardnessTableId,
  parseHardnessQuery,
} from "@metra/engineering-core/materials";
import { searchMaterials } from "@metra/standards-data/materials";

function selectOfficialTableForQuery(fromScale: HardnessScale, rawValue: string): HardnessTableId {
  if (fromScale === "HRB") return "non-austenitic-hrb";
  if (fromScale === "HRC") return "non-austenitic-hrc";
  const num = dec(rawValue);
  if (fromScale === "HBW") {
    return num.lt(226) ? "non-austenitic-hrb" : "non-austenitic-hrc";
  }
  return num.lt(238) ? "non-austenitic-hrb" : "non-austenitic-hrc";
}

function tableLabel(tableId: HardnessTableId): { readonly fa: string; readonly en: string } {
  if (tableId === "non-austenitic-hrb") {
    return { fa: "جدول ۱B", en: "Table 1B" };
  }
  if (tableId === "austenitic-stainless") {
    return { fa: "جداول ۲ و ۳", en: "Tables 2 & 3" };
  }
  return { fa: "جدول ۱", en: "Table 1" };
}

export function resolveQuickMaterialsCommand(
  query: string,
  _locale: Locale,
): readonly SearchEntry[] {
  const parsedHardness = parseHardnessQuery(query);
  if (parsedHardness) {
    const tableId = selectOfficialTableForQuery(
      parsedHardness.fromScale,
      parsedHardness.normalizedValue,
    );
    const tbl = tableLabel(tableId);
    const res = convertHardness(parsedHardness.normalizedValue, parsedHardness.fromScale, tableId);
    const params = new URLSearchParams({
      tab: "hardness",
      table: tableId,
      scale: parsedHardness.fromScale,
      v: parsedHardness.normalizedValue,
    });

    if (!res.ok) {
      if (res.domain) {
        const domainStr = `${res.domain.min}–${res.domain.max} ${parsedHardness.fromScale}`;
        return [
          {
            id: `quick-hardness-oor-${parsedHardness.fromScale}-${parsedHardness.normalizedValue}`,
            kind: "tool",
            moduleId: "materials",
            route: `/materials?${params.toString()}`,
            code: "E140",
            order: -95,
            title: {
              fa: `خارج از محدوده مجاز ASTM E140 (${domainStr})`,
              en: `Outside ASTM E140 valid range (${domainStr})`,
            },
            subtitle: {
              fa: `${parsedHardness.normalizedValue} ${parsedHardness.fromScale} در ${tbl.fa} مجاز نیست • برون‌یابی انجام نمی‌شود`,
              en: `${parsedHardness.normalizedValue} ${parsedHardness.fromScale} is outside ${tbl.en} • No extrapolation performed`,
            },
            standardRef: ASTM_E140_STANDARD_REF,
          },
        ];
      }
      return [];
    }

    const targetScale = parsedHardness.toScale ?? "HBW";
    let summary: string;

    if (targetScale === "UTS") {
      summary =
        res.utsMpa && res.utsKsi
          ? `${parsedHardness.normalizedValue} ${parsedHardness.fromScale} ≈ ${res.utsMpa.formatted} MPa / ${res.utsKsi.formatted} ksi (HV ${res.hv.formatted})`
          : `${parsedHardness.normalizedValue} ${parsedHardness.fromScale} ≈ UTS N/A (> 55 HRC, HV ${res.hv.formatted})`;
    } else if (targetScale === "MPa") {
      summary = res.utsMpa
        ? `${parsedHardness.normalizedValue} ${parsedHardness.fromScale} ≈ ${res.utsMpa.formatted} MPa (HV ${res.hv.formatted})`
        : `${parsedHardness.normalizedValue} ${parsedHardness.fromScale} ≈ UTS N/A (> 55 HRC, HV ${res.hv.formatted})`;
    } else if (targetScale === "ksi") {
      summary = res.utsKsi
        ? `${parsedHardness.normalizedValue} ${parsedHardness.fromScale} ≈ ${res.utsKsi.formatted} ksi (HV ${res.hv.formatted})`
        : `${parsedHardness.normalizedValue} ${parsedHardness.fromScale} ≈ UTS N/A (> 55 HRC, HV ${res.hv.formatted})`;
    } else {
      const targetVal =
        targetScale === "HRC"
          ? res.hrc?.formatted
          : targetScale === "HRB"
            ? res.hrb?.formatted
            : targetScale === "HBW"
              ? res.hbw?.formatted
              : res.hv.formatted;
      summary = targetVal
        ? `${parsedHardness.normalizedValue} ${parsedHardness.fromScale} ≈ ${targetVal} ${targetScale} (HV ${res.hv.formatted})`
        : `${parsedHardness.normalizedValue} ${parsedHardness.fromScale} ≈ ${res.hv.formatted} HV (${targetScale} N/A)`;
    }

    return [
      {
        id: `quick-hardness-${tableId}-${parsedHardness.fromScale}-${parsedHardness.normalizedValue}`,
        kind: "tool",
        moduleId: "materials",
        route: `/materials?${params.toString()}`,
        code: "E140",
        order: -95,
        title: { fa: summary, en: summary },
        titleIsLtr: true,
        subtitle: {
          fa: `تبدیل سختی ASTM E140 (${tbl.fa}) • Enter برای مشاهده تمام مقیاس‌ها`,
          en: `ASTM E140 ${tbl.en} Hardness • Enter to open full converter`,
        },
        standardRef: ASTM_E140_STANDARD_REF,
      },
    ];
  }

  const matches = searchMaterials(query);
  if (matches.length === 0) {
    return [];
  }

  return matches.slice(0, 3).map((grade, idx) => ({
    id: `quick-mat-${grade.id}`,
    kind: "dataset",
    moduleId: "materials",
    route: `/materials?grade=${encodeURIComponent(grade.id)}`,
    code: grade.code,
    order: -50 + idx,
    title: grade.name,
    subtitle: {
      fa: `${grade.specification}${grade.equivalents.enNumber ? ` • EN ${grade.equivalents.enNumber}` : ""}${grade.equivalents.uns ? ` • ${grade.equivalents.uns}` : ""}`,
      en: `${grade.specification}${grade.equivalents.enNumber ? ` • EN ${grade.equivalents.enNumber}` : ""}${grade.equivalents.uns ? ` • ${grade.equivalents.uns}` : ""}`,
    },
    subtitleIsLtr: true,
    standardRef: grade.standardRef,
  }));
}
