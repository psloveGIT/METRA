import { compactForSearch, defineStandardRef, normalizeForSearch } from "@metra/engineering-core";
import {
  type MaterialFamily,
  type MaterialGrade,
  MaterialGradeSchema,
} from "@metra/engineering-core/materials";
import { defineDataset } from "../../registry.js";
import { CARBON_ALLOY_STEELS } from "./carbon-alloy-steels.js";
import { NON_FERROUS_ALLOYS } from "./non-ferrous.js";
import { POLYMERS_ELASTOMERS } from "./polymers-elastomers.js";
import { STAINLESS_NICKEL_ALLOYS } from "./stainless-nickel.js";

const MATERIALS_REF = defineStandardRef({
  standard: "ASTM A240 / A312 / A106 / API 5L / EN 10088",
  edition: "2023",
  publisher: "ASTM",
  clause: "Consolidated Materials Catalog",
  notes:
    "43 verified metallic alloys, engineering thermoplastics, and industrial sealing elastomers with cross-standard equivalence designations.",
  verifiedByTest: true,
});

export const MATERIAL_FAMILY_ORDER: readonly MaterialFamily[] = Object.freeze([
  "carbon-alloy",
  "stainless-nickel",
  "non-ferrous",
  "polymers-elastomers",
]);

export const materialsDataset = defineDataset({
  id: "materials-catalog",
  title: {
    fa: "بانک اطلاعاتی مواد، متالورژی، پلیمرها و الاستومرها",
    en: "Materials, Metallurgy, Polymers & Elastomers Catalog",
  },
  description: {
    fa: "۴۳ گرید استاندارد شامل فولادهای کربنی و آلیاژی، API 5L، زنگ‌نزن و داپلکس، سوپرآلیاژهای نیکل، غیرآهنی، ترموپلاستیک‌ها و الاستومرها",
    en: "43 verified grades covering carbon/alloy steels, API 5L, stainless/duplex, nickel superalloys, non-ferrous metals, thermoplastics, and elastomers.",
  },
  moduleId: "materials",
  standardRef: MATERIALS_REF,
  schemaVersion: "1.0.0",
  itemSchema: MaterialGradeSchema,
  records: [
    ...CARBON_ALLOY_STEELS,
    ...STAINLESS_NICKEL_ALLOYS,
    ...NON_FERROUS_ALLOYS,
    ...POLYMERS_ELASTOMERS,
  ],
});

export const MATERIALS_CATALOG: readonly MaterialGrade[] = materialsDataset.records;

const MATERIALS_BY_ID = new Map<string, MaterialGrade>(
  MATERIALS_CATALOG.map((grade) => [grade.id, grade]),
);

export function getMaterialById(id: string): MaterialGrade | undefined {
  return MATERIALS_BY_ID.get(id);
}

export function getMaterialSearchText(grade: MaterialGrade): string {
  const eqValues = Object.values(grade.equivalents).filter(Boolean).join(" ");
  return [
    grade.id,
    grade.code,
    grade.specification,
    grade.name.fa,
    grade.name.en,
    grade.subfamily.fa,
    grade.subfamily.en,
    grade.aliases.join(" "),
    eqValues,
  ].join(" ");
}

export function searchMaterials(
  query: string,
  family?: MaterialFamily | "all",
): readonly MaterialGrade[] {
  const pool =
    family && family !== "all"
      ? MATERIALS_CATALOG.filter((g) => g.family === family)
      : MATERIALS_CATALOG;
  const norm = normalizeForSearch(query);
  if (!norm) {
    return pool;
  }
  const compact = compactForSearch(query);

  return pool.filter((grade) => {
    const raw = getMaterialSearchText(grade);
    return (
      normalizeForSearch(raw).includes(norm) ||
      (compact.length >= 2 && compactForSearch(raw).includes(compact))
    );
  });
}

export { CARBON_ALLOY_STEELS, NON_FERROUS_ALLOYS, POLYMERS_ELASTOMERS, STAINLESS_NICKEL_ALLOYS };
