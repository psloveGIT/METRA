import { defineStandardRef } from "@metra/engineering-core";
import {
  type B313MaterialEntry,
  B313MaterialEntrySchema,
  B313QualityFactorPresetSchema,
  B313YCoefficientRowSchema,
  type InsulationMaterialEntry,
  InsulationMaterialEntrySchema,
  JacketingEmissivityEntrySchema,
} from "@metra/engineering-core/process-piping";
import { z } from "zod";
import {
  B313_MATERIALS,
  B313_MATERIALS_REF,
  B313_QUALITY_FACTORS,
  B313_Y_COEFFICIENTS,
} from "./b313-materials.js";
import {
  INSULATION_MATERIALS,
  INSULATION_MATERIALS_REF,
  JACKETING_EMISSIVITIES,
} from "./insulation-materials.js";

export const STANDARD_REF = defineStandardRef({
  standard: "ASME B31.3 / ASTM C680 / ASTM C1055",
  edition: "2022 / 2019 / 2020",
  publisher: "ASME",
  clause: "MOD-10 Lazy Process Piping & Insulation Catalog",
  notes:
    "Aggregated Zod-validated lazy-loaded ASME B31.3 material stress curves, quality factors, Y coefficients, ASTM insulation k-curves, and jacketing emissivities.",
  verifiedByTest: true,
});

export const VALIDATED_B313_MATERIALS = z.array(B313MaterialEntrySchema).parse(B313_MATERIALS);
export const VALIDATED_B313_QUALITY_FACTORS = z
  .array(B313QualityFactorPresetSchema)
  .parse(B313_QUALITY_FACTORS);
export const VALIDATED_B313_Y_COEFFICIENTS = z
  .array(B313YCoefficientRowSchema)
  .parse(B313_Y_COEFFICIENTS);
export const VALIDATED_INSULATION_MATERIALS = z
  .array(InsulationMaterialEntrySchema)
  .parse(INSULATION_MATERIALS);
export const VALIDATED_JACKETING_EMISSIVITIES = z
  .array(JacketingEmissivityEntrySchema)
  .parse(JACKETING_EMISSIVITIES);

export function findB313MaterialById(id: string): B313MaterialEntry | undefined {
  return VALIDATED_B313_MATERIALS.find((m) => m.id === id);
}

export function findInsulationMaterialById(id: string): InsulationMaterialEntry | undefined {
  return VALIDATED_INSULATION_MATERIALS.find((m) => m.id === id);
}

export { B313_MATERIALS_REF, INSULATION_MATERIALS_REF };
